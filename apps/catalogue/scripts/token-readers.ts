/**
 * Which theme keys something reads: `tokenReaders()` finds, for every leaf of `tokens.ts`, who reads it, so `pnpm check readers` can hold
 * `packages/core/src/deprecated-keys.ts` to exactly the keys nothing reads. A leaf path is read when:
 *
 *   A  utility  it is the source of a utility in the 2.0 vocabulary (`semanticEntries()`): `bg-primary` reads `color.background.brand.default`;
 *   B  css      a generated stylesheet references its variable, `var(--af-x)` or `(--af-x)` (not a declaration, not a primitive's `--af-p-…`):
 *               `themeCssText()`, `nativeCssText()` and `kitCss`, built in memory, not read from disk;
 *   C  string   a string literal or a template's fixed pieces in `packages/{core,react,react-native}/src` (read through the TypeScript parser,
 *               so a comment never counts) holds its variable, builds variables that match it (`` `--af-chart-series-${n}-color` ``), or
 *               equals its path (`"chart.gridColor"`);
 *   D  typed    code reads it through the type checker: one program per package from its own tsconfig, where a token is a property declared
 *               inside `tokenSource` in `tokens.ts`. A property access, an element access (a literal key names its leaf, a union of literals
 *               each of them, a `string` every leaf under the group) and a destructuring each read what they name. A group whose value
 *               escapes (an argument, a spread, `as` / `satisfies`, an array or object literal, a return, a JSX attribute, a template) reads
 *               every leaf under it, unless the place it goes is typed by the tokens themselves (`weights(f: NativeTokens["font"])`), where
 *               the callee's own reads are found the same way, or by a type of its own (`seriesColors({ chart }: { chart: Record<…> })`),
 *               which reads the leaves that type names. Assigning one to a variable is not escaping, a hook's dependency list and a Map's or
 *               a WeakMap's key are held by identity and read nothing, and a write never counts. What the scan cannot follow (the whole tree passed to a parameter typed by nothing it can walk,
 *               `cssVarName(x)` or `kebab(x)` with an `x` that is not a literal) is an error unless `UNFOLLOWED` lists it, with why;
 *   E  alias    an alias of it is read (`chart.gridColor` is `{color.border.subtle}`): if X is read and X is `{Y}`, Y is read, never the
 *               other way.
 *
 * The files that are the token machinery (they walk every leaf to write the sheet, the JSON or a theme) are not readers: `MACHINERY`. A leaf
 * defined per scheme, profile or OS is one path: a read of any copy reads the path. Where the scan is unsure, the key counts as read.
 *
 * Pure (no console, no argv). Not in `src/lib/scan.ts`, which the Architecture page imports into the site build.
 */

import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { cssVarName, kebab, kitCss, semantic, semanticEntries, tokenSource } from "@antfabric/ui-core";
import { nativeCssText, themeCssText } from "@antfabric/ui-core/dtcg";
import { aliasTable } from "../../../packages/core/src/alias";
import { repoRoot, scan } from "../src/lib/scan";

export type ReaderChannel = "utility" | "css" | "string" | "typed" | "alias" | "unfollowed";
/** One read of a leaf: how (`channel`) and where (`file:line`, a generated file, or the utility that reads it). */
export interface Reader {
  channel: ReaderChannel;
  at: string;
}

/**
 * Reads the scan cannot follow, each with why it reads no key the scan would otherwise call unread. An entry names its file and the code as
 * written; one that matches nothing fails `pnpm check readers`, so the table only lists what is there. `reads` marks token paths (or every
 * leaf under a group) read for the entry, where the code can reach them.
 */
export const UNFOLLOWED: readonly { file: string; code: string; why: string; reads?: readonly string[] }[] = [
  {
    file: "packages/react-native/src/components/layout/grid.tsx",
    code: "roleWidth(t, minColumn)",
    why: "`roleWidth` walks the resolved tokens to `semantic.width[role]`, the token of a width utility (`w-pane-list`), which the utility already reads (A)",
    reads: Object.values(semantic.width),
  },
  {
    file: "packages/react-native/src/lib/type.ts",
    code: "cssVarName(role.source)",
    why: "`fontVars` writes `undefined` over the weight variable of each role it is given (the 2.0 weight roles, `semanticEntries()`'s font weights), so a device leaves the weight to the font file: a write, not a read, and every source it names is a utility's (A)",
    reads: ["font.weight"],
  },
];

/** The token machinery: files that walk every leaf to write a sheet, a JSON file, a theme or a check, so they read nothing for a component. */
const MACHINERY = new Set(["tokens", "refs", "alias", "css", "native", "theme", "theme-built", "dtcg", "descriptions", "token-registry", "naming", "semantic", "semantic-build", "vars", "primitives", "deprecated", "deprecated.gen", "deprecated-keys", "brand", "tw-merge-config"].map((f) => `packages/core/src/${f}.ts`));
const isMachinery = (file: string) => MACHINERY.has(file) || file.startsWith("packages/core/src/themes/");
const PACKAGES = ["core", "react", "react-native"] as const;

export interface TokenReaders {
  /** Every leaf path, sorted. */
  leaves: string[];
  /** Leaf path → who reads it (a leaf with no entry is read by nothing). */
  readers: Map<string, Reader[]>;
  /** The leaves nothing reads, sorted. */
  unread: string[];
  /** Reads the scan could not follow and `UNFOLLOWED` does not list: `file:line: why`. */
  errors: string[];
  /** `UNFOLLOWED` entries that matched nothing. */
  stale: string[];
  /** Leaves this scan calls unread that `scan.ts`'s `t.…` count finds a read of: `path: file:line`. */
  disagreements: string[];
}

type Tree = { readonly [k: string]: string | number | Tree };
/** Every leaf of a set, its path inside the set. */
function leavesOf(tree: Tree, prefix = "", out: string[] = []): string[] {
  for (const [k, v] of Object.entries(tree)) {
    if (k.startsWith("$")) continue;
    const p = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "object") leavesOf(v, p, out);
    else out.push(p);
  }
  return out;
}
const SETS = (): Tree[] => [tokenSource.shared, ...Object.values(tokenSource.themes), ...Object.values(tokenSource.profiles), ...Object.values(tokenSource.os)] as unknown as Tree[];

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.tsx?$/.test(f) && !f.endsWith(".d.ts") ? [p] : [];
  });

/** The stripped path of a node inside `tokenSource` (`themes.light.chart.gridColor` → `chart.gridColor`), `""` for a set, or `undefined` outside it. */
function tokenPathOf(decl: ts.Node): string | undefined {
  if (!decl.getSourceFile().fileName.replace(/\\/g, "/").endsWith("packages/core/src/tokens.ts")) return undefined;
  const names: string[] = [];
  let at: ts.Node = decl;
  for (;;) {
    if (!ts.isPropertyAssignment(at)) return undefined;
    const name = at.name;
    names.unshift(ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name) ? name.text : name.getText());
    const object = at.parent;
    if (!ts.isObjectLiteralExpression(object)) return undefined;
    const up = object.parent;
    if (ts.isPropertyAssignment(up)) {
      at = up;
      continue;
    }
    // The root: `export const tokenSource = { … } as const`.
    let v: ts.Node = up;
    while (ts.isAsExpression(v) || ts.isSatisfiesExpression(v) || ts.isParenthesizedExpression(v)) v = v.parent;
    if (!(ts.isVariableDeclaration(v) && ts.isIdentifier(v.name) && v.name.text === "tokenSource")) return undefined;
    break;
  }
  const [set] = names;
  const rest = set === "shared" ? names.slice(1) : names.slice(2);
  return rest.join(".");
}

export function tokenReaders(root: string = repoRoot()): TokenReaders {
  const leafList = [...new Set(SETS().flatMap((s) => leavesOf(s)))].sort();
  const leafSet = new Set(leafList);
  const under = (group: string) => (group ? leafList.filter((p) => p === group || p.startsWith(`${group}.`)) : leafList);
  const isGroup = (p: string) => !leafSet.has(p) && (p === "" || leafList.some((l) => l.startsWith(`${p}.`)));
  const byVar = new Map(leafList.map((p) => [cssVarName(p), p] as const));
  const readers = new Map<string, Reader[]>();
  const errors = new Set<string>();
  const used = new Set<number>();
  const mark = (path: string, channel: ReaderChannel, at: string) => {
    if (!leafSet.has(path)) return;
    const list = readers.get(path) ?? [];
    if (!list.some((r) => r.channel === channel && r.at === at)) list.push({ channel, at });
    readers.set(path, list);
  };
  const markAll = (group: string, channel: ReaderChannel, at: string) => {
    for (const p of under(group)) mark(p, channel, at);
  };

  // A: the utilities.
  for (const e of semanticEntries()) mark(e.source, "utility", `semanticEntries(): ${e.utility} (${e.cssVar})`);

  // B: the generated stylesheets' references.
  const references = (text: string, at: string) => {
    for (const m of text.matchAll(/\(\s*(--af-[a-z0-9-]+)/g)) {
      const name = m[1]!;
      if (name.startsWith("--af-p-")) continue;
      const path = byVar.get(name);
      if (path) mark(path, "css", at);
    }
  };
  references(themeCssText(), "packages/core/theme.css (themeCssText)");
  references(nativeCssText(), "packages/core/native.css (nativeCssText)");
  references(kitCss, "packages/core/src/css.ts (kitCss)");

  // C and D: each package's sources, through the parser and the type checker.
  const unfollowed = (file: string, node: ts.Node, why: string) => {
    const code = node.getText();
    const i = UNFOLLOWED.findIndex((u) => u.file === file && u.code === code);
    const line = node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line + 1;
    if (i < 0) {
      errors.add(`${file}:${line}: \`${code.length > 80 ? `${code.slice(0, 80)}…` : code}\` ${why}: list it in UNFOLLOWED (apps/catalogue/scripts/token-readers.ts) with why it reads no unread key, or make it a read the scan can follow`);
      return;
    }
    used.add(i);
    for (const r of UNFOLLOWED[i]!.reads ?? []) markAll(r, "unfollowed", `${file}:${line}`);
  };

  for (const pkg of PACKAGES) {
    const dir = join(root, "packages", pkg);
    const configPath = join(dir, "tsconfig.json");
    const parsed = ts.getParsedCommandLineOfConfigFile(configPath, {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic: (d) => { throw new Error(ts.flattenDiagnosticMessageText(d.messageText, "\n")); } });
    if (!parsed) throw new Error(`readers: cannot read ${configPath}`);
    const own = files(join(dir, "src")).map((f) => relative(root, f).split("\\").join("/")).filter((f) => !isMachinery(f));
    const program = ts.createProgram({ rootNames: parsed.fileNames, options: { ...parsed.options, noEmit: true } });
    const checker = program.getTypeChecker();

    /** The stripped token paths a symbol is declared at (an intersection's or a union's property has each constituent's). */
    const symbolPaths = (symbol: ts.Symbol | undefined): string[] | undefined => {
      if (!symbol) return undefined;
      const seen = new Set<ts.Symbol>();
      const out = new Set<string>();
      const visit = (s: ts.Symbol) => {
        if (seen.has(s)) return;
        seen.add(s);
        for (const d of s.declarations ?? []) {
          const p = tokenPathOf(d);
          if (p !== undefined) out.add(p);
        }
        const origin = (s as { links?: { syntheticOrigin?: ts.Symbol } }).links?.syntheticOrigin;
        if (origin) visit(origin);
        if (s.flags & ts.SymbolFlags.Alias) visit(checker.getAliasedSymbol(s));
      };
      visit(symbol);
      return out.size ? [...out] : undefined;
    };
    /** What a value of this type is in the token tree: the paths of the groups (or `""`, the root) whose keys it has, or `undefined`. */
    const typePaths = (type: ts.Type): string[] | undefined => {
      const out = new Set<string>();
      for (const t of type.isUnion() ? type.types : [type]) {
        if (t.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) continue;
        for (const prop of checker.getPropertiesOfType(checker.getApparentType(t))) {
          const ps = symbolPaths(prop);
          if (!ps) continue;
          for (const p of ps) out.add(p.includes(".") ? p.slice(0, p.lastIndexOf(".")) : p === "" ? "*" : "");
        }
      }
      return out.size ? [...out] : undefined;
    };
    /** Whether the type is the tokens' own shape (a group, the root or a set), so whatever reads it goes through token symbols the scan sees. */
    const tokenTyped = (type: ts.Type) => !!typePaths(type);
    const isRootish = (paths: string[]) => paths.some((p) => p === "" || p === "*");

    /**
     * A type of its own that a token value goes into (`{ chart: Record<"series1Color" | …, string> }`): the leaves it names under `at`, or
     * `false` when it names something the scan cannot walk (`any`, `unknown`, a type parameter, an index signature).
     */
    const walkType = (type: ts.Type, at: string, depth = 0): string[] | false => {
      if (depth > 8) return false;
      if (type.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.TypeParameter | ts.TypeFlags.NonPrimitive)) return false;
      const out: string[] = [];
      for (const t of type.isUnion() ? type.types : [type]) {
        if (t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)) continue;
        if (t.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown | ts.TypeFlags.TypeParameter | ts.TypeFlags.NonPrimitive)) return false;
        const apparent = checker.getApparentType(t);
        if (checker.getIndexInfosOfType(apparent).length) return false;
        for (const prop of checker.getPropertiesOfType(apparent)) {
          const child = at ? `${at}.${prop.getName()}` : prop.getName();
          if (leafSet.has(child)) out.push(child);
          else if (isGroup(child)) {
            const inner = walkType(checker.getTypeOfSymbol(prop), child, depth + 1);
            if (inner === false || !inner.length) out.push(...under(child));
            else out.push(...inner);
          }
        }
      }
      return out;
    };

    for (const file of own) {
      const sf = program.getSourceFile(join(root, file));
      if (!sf) continue;
      const lineOf = (n: ts.Node) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
      const here = (n: ts.Node) => `${file}:${lineOf(n)}`;

      // C: a variable name, a template that builds variable names, or a path, in a string's own text.
      const strings = (text: string, n: ts.Node) => {
        for (const m of text.matchAll(/--af-(?!p-)[a-z0-9]+(?:-[a-z0-9]+)*/g)) {
          const path = byVar.get(m[0]);
          if (path) mark(path, "string", here(n));
        }
        if (leafSet.has(text)) mark(text, "string", here(n));
      };
      // A template: what its fixed pieces spell, each interpolation any run of name characters. A variable it builds is every variable
      // that fits (`--af-chart-series-${n}-color`); one whose name is nothing but interpolations (`--af-${x}`) is not followed.
      const template = (pieces: string[], n: ts.Node) => {
        const HOLE = "\u0000";
        const text = pieces.join(HOLE);
        const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        for (const m of text.matchAll(/--af-(?:[a-z0-9-]|\u0000)*/g)) {
          if (m[0].startsWith("--af-p-")) continue;
          if (!m[0].includes(HOLE)) continue; // a whole name: `strings` below reads it
          const fixed = m[0].slice(5).split(HOLE).join("").replace(/-/g, "");
          if (!fixed) {
            unfollowed(file, n, "builds a variable name from interpolations alone");
            continue;
          }
          const re = new RegExp(`^${m[0].split(HOLE).map(esc).join("[a-z0-9-]*?")}$`);
          for (const [name, path] of byVar) if (re.test(name)) mark(path, "string", here(n));
        }
        // A path: a group's name and a dot, then pieces of keys (`chart.series${i}Color`).
        const group = /^([a-z][A-Za-z0-9]*)\./.exec(pieces[0]!)?.[1];
        if (group && pieces.length > 1 && isGroup(group)) {
          const re = new RegExp(`^${pieces.map(esc).join("[A-Za-z0-9.]*?")}$`);
          for (const p of under(group)) if (re.test(p)) mark(p, "string", here(n));
        }
        for (const p of pieces) strings(p, n);
      };

      /** Where a token value ends up, from the node that holds it: a read of what it names, or nothing (a variable, a dependency list). */
      const goes = (node: ts.Expression, paths: string[]) => {
        let e: ts.Node = node;
        // Through what passes a value on unchanged.
        const passOn = (x: ts.Node): boolean => {
          const q = x.parent;
          if (ts.isParenthesizedExpression(q) || ts.isNonNullExpression(q)) return true;
          if (ts.isConditionalExpression(q)) return q.condition !== x;
          if (ts.isBinaryExpression(q)) {
            const op = q.operatorToken.kind;
            if (op === ts.SyntaxKind.QuestionQuestionToken || op === ts.SyntaxKind.BarBarToken) return true;
            if (op === ts.SyntaxKind.AmpersandAmpersandToken) return q.right === x;
          }
          return false;
        };
        while (passOn(e)) e = e.parent;
        const p = e.parent;
        const at = here(node);
        /**
         * Into a place of a type: the tokens' own (followed: what reads it there is found there, when the place is trusted to keep it), a
         * type of its own (the leaves it names), or anything else (a group reads every leaf; the tree is not followed).
         */
        const into = (type: ts.Type | undefined, why: string, trusted = true, site: ts.Node = node) => {
          if (type && tokenTyped(type)) {
            if (trusted) return;
          } else if (type && !paths.includes("*")) {
            const named = walkType(type, isRootish(paths) ? "" : paths[0]!);
            if (named !== false && paths.length === 1) {
              for (const l of named) mark(l, "typed", at);
              return;
            }
          }
          if (isRootish(paths)) return unfollowed(file, site, `passes the token tree ${why}, typed by nothing the scan can walk`);
          for (const g of paths) markAll(g, "typed", at);
        };
        // A truth test, a comparison or a statement of its own reads no leaf.
        if (ts.isExpressionStatement(p) || ts.isIfStatement(p) || ts.isPrefixUnaryExpression(p) || ts.isTypeOfExpression(p) || ts.isVoidExpression(p) || ts.isDeleteExpression(p)) return;
        if (ts.isBinaryExpression(p) && [ts.SyntaxKind.EqualsEqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsEqualsToken, ts.SyntaxKind.EqualsEqualsToken, ts.SyntaxKind.ExclamationEqualsToken, ts.SyntaxKind.InKeyword, ts.SyntaxKind.InstanceOfKeyword].includes(p.operatorToken.kind)) return;
        if (ts.isConditionalExpression(p) && p.condition === e) return;
        if (ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken && p.left === e) return;
        // Held, not read: a variable (unless it is declared as a type of its own), or the left of an assignment (a write).
        if (ts.isVariableDeclaration(p) && p.initializer === e) return p.type ? into(checker.getTypeFromTypeNode(p.type), "into a variable") : undefined;
        if (ts.isBinaryExpression(p) && p.operatorToken.kind === ts.SyntaxKind.EqualsToken) return p.left === e ? undefined : into(checker.getTypeAtLocation(p.left), "into an assignment");
        if (ts.isParameter(p) && p.initializer === e) return;
        // Read through: an access handles itself.
        if ((ts.isPropertyAccessExpression(p) || ts.isElementAccessExpression(p)) && p.expression === e) return;
        if (ts.isArrayLiteralExpression(p) && ts.isCallExpression(p.parent) && p.parent.arguments[p.parent.arguments.length - 1] === p) {
          // A hook's dependency list compares by identity.
          const callee = p.parent.expression;
          const name = ts.isIdentifier(callee) ? callee.text : ts.isPropertyAccessExpression(callee) ? callee.name.text : "";
          if (/^use[A-Z]/.test(name)) return;
        }
        if (ts.isCallExpression(p) || ts.isNewExpression(p)) {
          if (p.expression === e) return;
          // A key of a Map, WeakMap, Set or WeakSet is held by its identity (`cache.get(t)`): nothing is read from it.
          if (ts.isCallExpression(p) && ts.isPropertyAccessExpression(p.expression) && p.arguments[0] === e && ["get", "set", "has", "delete", "add"].includes(p.expression.name.text)) {
            const holder = checker.getApparentType(checker.getTypeAtLocation(p.expression.expression)).getSymbol()?.getName();
            if (holder && ["Map", "WeakMap", "Set", "WeakSet", "ReadonlyMap", "ReadonlySet"].includes(holder)) return;
          }
          const decl = checker.getResolvedSignature(p)?.getDeclaration();
          const args: readonly ts.Expression[] = p.arguments ?? [];
          const i = args.indexOf(e as ts.Expression);
          const param = decl && ts.isFunctionLike(decl) && decl.parameters.length ? decl.parameters[Math.min(i, decl.parameters.length - 1)] : undefined;
          const ours = !!decl && /\/packages\/(core|react|react-native)\/src\//.test(decl.getSourceFile().fileName.replace(/\\/g, "/"));
          // A parameter declared as a bare type parameter (`Object.freeze<T>(o: T)`) takes whatever comes: only the kit's own is trusted.
          const bare = !!param?.type && !!(checker.getTypeFromTypeNode(param.type).flags & ts.TypeFlags.TypeParameter);
          return into(checker.getContextualType(e as ts.Expression), "as an argument", ours || !bare, p);
        }
        if (ts.isJsxExpression(p) && ts.isJsxAttribute(p.parent)) return into(checker.getContextualType(e as ts.Expression), "as a JSX attribute");
        if (ts.isReturnStatement(p) || (ts.isArrowFunction(p) && p.body === e)) {
          const fn = ts.isReturnStatement(p) ? ts.findAncestor(p, ts.isFunctionLike) : p;
          const sig = fn && checker.getSignatureFromDeclaration(fn as ts.SignatureDeclaration);
          return into(sig ? checker.getReturnTypeOfSignature(sig) : undefined, "as a return value");
        }
        if (ts.isPropertyAssignment(p) && p.initializer === e) return into(checker.getContextualType(e as ts.Expression), "into an object literal");
        if (ts.isShorthandPropertyAssignment(p)) return into(checker.getContextualType(p.name), "into an object literal");
        if (ts.isArrayLiteralExpression(p)) return into(checker.getContextualType(e as ts.Expression), "into an array literal");
        if (ts.isAsExpression(p) || ts.isSatisfiesExpression(p) || ts.isTypeAssertionExpression(p)) {
          if (isRootish(paths)) return into(checker.getTypeFromTypeNode(p.type), "through a type assertion");
          for (const g of paths) markAll(g, "typed", at);
          return;
        }
        if (ts.isPropertyDeclaration(p) && p.initializer === e) return into(p.type ? checker.getTypeFromTypeNode(p.type) : undefined, "into a property");
        // Anything else (a spread, a template, an operator) reads it all.
        if (isRootish(paths)) return unfollowed(file, node, `reads the token tree as a whole (${ts.SyntaxKind[p.kind]})`);
        for (const g of paths) markAll(g, "typed", at);
      };

      /** The token paths an access names (a set's own name is the set's tree: `""`, or `"*"` for a set of sets), or `undefined` for one that is not a token's. */
      const accessPaths = (n: ts.PropertyAccessExpression | ts.ElementAccessExpression): string[] | undefined => {
        const own = (ps: string[] | undefined) => (ps?.includes("") ? [...new Set([...ps.filter((p) => p !== ""), ...(typePaths(checker.getTypeAtLocation(n)) ?? [""])])] : ps);
        if (ts.isPropertyAccessExpression(n)) return own(symbolPaths(checker.getSymbolAtLocation(n.name)));
        const arg = n.argumentExpression;
        if (ts.isStringLiteralLike(arg) || ts.isNumericLiteral(arg))
          return own(symbolPaths(checker.getSymbolAtLocation(arg)) ?? symbolPaths(checker.getPropertyOfType(checker.getApparentType(checker.getTypeAtLocation(n.expression)), arg.text)));
        // A computed key: the object's place in the tree, then the key's literal values (or every key).
        const object = objectPaths(n.expression);
        if (!object) return undefined;
        const key = checker.getTypeAtLocation(arg);
        const literals = (key.isUnion() ? key.types : [key]).map((t) => (t.isStringLiteral() || t.isNumberLiteral() ? String(t.value) : null));
        if (isRootish(object)) {
          if (literals.every((l) => l !== null) && !object.includes("*")) return literals.map((l) => l!);
          unfollowed(file, n, "reads the token tree by a key the scan cannot name");
          return undefined;
        }
        if (literals.every((l) => l !== null)) return object.flatMap((o) => literals.map((l) => `${o}.${l}`));
        for (const o of object) markAll(o, "typed", here(n));
        return undefined;
      };
      /** Where an expression stands in the tree: by its access's symbol, else by its type. */
      const objectPaths = (e: ts.Expression): string[] | undefined => {
        let x = e;
        while (ts.isParenthesizedExpression(x) || ts.isNonNullExpression(x)) x = x.expression;
        if (ts.isPropertyAccessExpression(x) || ts.isElementAccessExpression(x)) {
          const ps = accessPaths(x);
          if (ps) return ps;
        }
        return typePaths(checker.getTypeAtLocation(x));
      };

      /** Reads through a destructuring of a token value of type `type` standing at `from`. */
      const destructure = (pattern: ts.BindingName, type: ts.Type, from: string[]) => {
        if (ts.isIdentifier(pattern)) return;
        if (ts.isArrayBindingPattern(pattern)) return;
        for (const el of pattern.elements) {
          if (el.dotDotDotToken) {
            if (isRootish(from)) unfollowed(file, el, "takes the rest of the token tree");
            else for (const g of from) markAll(g, "typed", here(el));
            continue;
          }
          const key = el.propertyName ?? (ts.isIdentifier(el.name) ? el.name : undefined);
          const name = key && (ts.isIdentifier(key) || ts.isStringLiteral(key)) ? key.text : undefined;
          if (!name) continue;
          const prop = checker.getPropertyOfType(checker.getApparentType(type), name);
          const ps = symbolPaths(prop);
          if (!ps || !prop) continue;
          for (const p of ps) if (leafSet.has(p)) mark(p, "typed", here(el));
          const groups = ps.filter((p) => !leafSet.has(p));
          if (groups.length && !ts.isIdentifier(el.name)) destructure(el.name, checker.getTypeOfSymbol(prop), groups);
        }
      };

      /** An identifier, a call or an access that is a value here (not a name, a callee, a type or the object of an access). */
      const isValue = (n: ts.Node): n is ts.Expression => {
        const q = n.parent;
        if (!q || !ts.isExpression(n)) return false;
        if ((ts.isPropertyAccessExpression(q) || ts.isElementAccessExpression(q)) && q.expression === n) return false;
        if (ts.isPropertyAccessExpression(q) && q.name === n) return false;
        if ((ts.isCallExpression(q) || ts.isNewExpression(q) || ts.isTaggedTemplateExpression(q) || ts.isDecorator(q)) && (q as { expression?: ts.Node }).expression === n) return false;
        // A name, not a value: a declaration's (`const t`, `{ t: … }`), unless it is a shorthand property, whose name is its value too.
        if (!ts.isShorthandPropertyAssignment(q) && (q as { name?: ts.Node }).name === n) return false;
        if (ts.isBindingElement(q) && q.propertyName === n) return false;
        if (ts.isTypeNode(q) || ts.isQualifiedName(q) || ts.isExpressionWithTypeArguments(q) || ts.isHeritageClause(q)) return false;
        if (ts.isImportSpecifier(q) || ts.isImportClause(q) || ts.isNamespaceImport(q) || ts.isExportSpecifier(q) || ts.isExportAssignment(q)) return false;
        if (ts.isJsxOpeningElement(q) || ts.isJsxSelfClosingElement(q) || ts.isJsxClosingElement(q) || ts.isJsxAttribute(q) || ts.isJsxNamespacedName(q)) return false;
        if (ts.isLabeledStatement(q) || ts.isBreakOrContinueStatement(q) || ts.isMetaProperty(q)) return false;
        return true;
      };
      const typeCache = new Map<ts.Type, string[] | undefined>();
      const valuePaths = (n: ts.Expression) => {
        const type = checker.getTypeAtLocation(n);
        if (!typeCache.has(type)) typeCache.set(type, typePaths(type));
        return typeCache.get(type);
      };
      const held = (n: ts.Expression, paths: string[]) => {
        const q = n.parent;
        if (ts.isVariableDeclaration(q) && q.initializer === n && !ts.isIdentifier(q.name)) destructure(q.name, checker.getTypeAtLocation(n), paths);
        else goes(n, paths);
      };
      const isWrite = (n: ts.Node) => {
        const q = n.parent;
        if (ts.isBinaryExpression(q) && q.left === n && q.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && q.operatorToken.kind <= ts.SyntaxKind.LastAssignment) return true;
        if (ts.isDeleteExpression(q)) return true;
        return (ts.isPrefixUnaryExpression(q) || ts.isPostfixUnaryExpression(q)) && (q.operator === ts.SyntaxKind.PlusPlusToken || q.operator === ts.SyntaxKind.MinusMinusToken);
      };

      const visit = (n: ts.Node) => {
        // C
        if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
          const q = n.parent;
          if (!ts.isImportDeclaration(q) && !ts.isExportDeclaration(q) && !ts.isExternalModuleReference(q) && !ts.isLiteralTypeNode(q) && !(ts.isCallExpression(q) && ts.isIdentifier(q.expression) && q.expression.text === "require")) strings(n.text, n);
        } else if (ts.isTemplateExpression(n)) template([n.head.text, ...n.templateSpans.map((s) => s.literal.text)], n);

        // `cssVarName(x)` / `kebab(x)` with a computed `x`: a variable the scan cannot name.
        if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && (n.expression.text === "cssVarName" || n.expression.text === "kebab")) {
          const arg = n.arguments[0];
          if (arg && ts.isStringLiteralLike(arg)) {
            const path = byVar.get(n.expression.text === "cssVarName" ? cssVarName(arg.text) : `--af-${kebab(arg.text)}`);
            if (path) mark(path, "string", here(n));
          } else unfollowed(file, n, `names a variable from \`${arg?.getText() ?? ""}\`, which is not a literal`);
        }

        // D
        if (ts.isPropertyAccessExpression(n) || ts.isElementAccessExpression(n)) {
          const ps = accessPaths(n);
          if (ps) {
            if (!isWrite(n)) {
              for (const p of ps) if (leafSet.has(p)) mark(p, "typed", here(n));
              const groups = ps.filter((p) => !leafSet.has(p));
              if (groups.length && isValue(n)) held(n, groups);
            }
          } else if (isValue(n)) {
            const vs = valuePaths(n);
            if (vs) held(n, vs);
          }
        } else if ((ts.isIdentifier(n) || ts.isCallExpression(n)) && isValue(n)) {
          const vs = valuePaths(n);
          if (vs) held(n, vs);
        }
        // A parameter that destructures a token value: `({ chart }: NativeTokens) => …`.
        if (ts.isParameter(n) && !ts.isIdentifier(n.name)) {
          const type = checker.getTypeAtLocation(n);
          const ps = typePaths(type);
          if (ps) destructure(n.name, type, ps);
        }
        ts.forEachChild(n, visit);
      };
      visit(sf);
    }
  }

  // E: an alias of a read token reads its target, to the end of the chain.
  const table = aliasTable(tokenSource as never);
  const edges = new Map<string, Set<string>>();
  for (const set of [table.shared, ...Object.values(table.schemes), ...Object.values(table.profiles), ...Object.values(table.os)])
    for (const [path, to] of set) if (to) (edges.get(path) ?? edges.set(path, new Set()).get(path)!).add(to);
  const queue = [...readers.keys()];
  while (queue.length) {
    const from = queue.pop()!;
    for (const to of edges.get(from) ?? []) {
      const had = readers.has(to);
      mark(to, "alias", `alias of ${from}`);
      if (!had) queue.push(to);
    }
  }

  const unread = leafList.filter((p) => !readers.has(p));

  // The cross-check: `scan.ts`'s `t.…` count, which the Architecture page draws, must not find a read of a key called unread here.
  const disagreements: string[] = [];
  const t = scan(root);
  const unreadThere = new Set(t.tokens.unread);
  for (const p of unread) {
    if (unreadThere.has(p)) continue;
    const where = t.kits.flatMap((k) => [...k.files, ...k.support]).flatMap((f) => [
      ...(f.tokenPaths[p] ?? []).map((l) => `${f.file}:${l}`),
      ...Object.entries(f.dynamic).filter(([d]) => p.startsWith(`${d.split("…")[0]}.`)).flatMap(([, ls]) => ls.map((l) => `${f.file}:${l} (computed)`)),
    ]);
    disagreements.push(`${p}: ${where.length ? where.join(", ") : "scan.ts counts it read"}`);
  }

  return {
    leaves: leafList,
    readers,
    unread,
    errors: [...errors],
    stale: UNFOLLOWED.filter((_, i) => !used.has(i)).map((u) => `${u.file}: \`${u.code}\``),
    disagreements,
  };
}
