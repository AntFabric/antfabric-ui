/**
 * The call site for the playground's current props: what an app writes to get this preview. The
 * props API is the same on every platform; only the import differs. A component with parts
 * (docs schema v2) is written composed: its root around the parts a composition needs.
 */

import type { Platform } from "@antfabric/ui-core";
import { ownProps, partsFor, type ComponentDocs, type PartDocs, type PropDoc } from "@antfabric/ui-docs";

/** The entry each kit exports a component from (`@antfabric/ui-react/chat`), found by the page from the public API lock. */
export type UsageEntry = Record<"react" | "native", string>;
export type UsageDoc = ComponentDocs & { entry?: UsageEntry };

/** `item: MenuItem, opts: { a: string }` → `["item", "opts"]`: the names, split at top-level commas. */
function paramNames(args: string): string[] {
  const names: string[] = [];
  let depth = 0;
  let buf = "";
  for (const c of `${args},`) {
    if ("{[(<".includes(c)) depth++;
    else if ("}])>".includes(c)) depth--;
    if (c === "," && depth === 0) {
      const name = buf.split(/[?:]/)[0]!.trim();
      if (name) names.push(name);
      buf = "";
    } else buf += c;
  }
  return names;
}

const jsx = (v: unknown) => (typeof v === "string" ? JSON.stringify(v) : `{${JSON.stringify(v)}}`);
const here = (d: PropDoc, platform: Platform) => !d.platforms || d.platforms.includes(platform);

/** The kit's package name for a platform, and the entry its docs category ships from when the page did not say. */
function fromOf(doc: UsageDoc, platform: Platform): string {
  const kit = platform === "mobile" ? "@antfabric/ui-react-native" : "@antfabric/ui-react";
  const entry = doc.entry?.[platform === "mobile" ? "native" : "react"];
  // The data components ship from the kit's `/data` subpath, not its root.
  return entry ?? `${kit}${doc.category === "data" ? "/data" : ""}`;
}

/** A part's JSX attributes: for the root, every prop with a sample or given value (and the events); for another part, only the props it requires. */
function attributes(props: Record<string, PropDoc>, given: Record<string, unknown>, platform: Platform, root: boolean): string[] {
  const attrs: string[] = [];
  // The preview draws every prop's `sample` (AntFabric's showcase) under the props given, so the call site writes them too: an app gets
  // the component's `default`, which is what a value is left out for.
  const samples = Object.fromEntries(Object.entries(props).filter(([, d]) => d.sample !== undefined).map(([k, d]) => [k, d.sample]));
  const wanted = root ? { ...samples, ...given } : Object.fromEntries(Object.entries(props).filter(([, d]) => d.required).map(([k, d]) => [k, given[k] ?? d.sample ?? d.default ?? (d.type === "enum" ? d.options?.[0] : d.type === "string" ? "a" : d.type === "number" ? 0 : undefined)]));
  for (const [k, v] of Object.entries(wanted)) {
    const def = props[k];
    if (!def || def.type === "event" || def.type === "node" || !here(def, platform)) continue;
    if (v === def.default && !def.required) continue;
    if (v === "" || v === undefined || v === null) continue;
    if (v === true) attrs.push(k);
    else if (v === false) attrs.push(`${k}={false}`);
    // A list as long as the full emoji set is the app's data, not something to copy from the call site.
    else if (Array.isArray(v) && v.length > 100) attrs.push(`${k}={[/* ${v.length} items */]}`);
    else attrs.push(`${k}=${jsx(v)}`);
  }
  if (root) {
    for (const [k, d] of Object.entries(props)) if (d.type === "event" && here(d, platform)) attrs.push(`${k}={(${paramNames(d.args ?? "").join(", ")}) => {}}`);
  }
  return attrs;
}

/** An opening tag, on one line when it is short. */
function open(name: string, attrs: string[], indent: string, selfClose: boolean): string {
  const end = selfClose ? " />" : ">";
  if (attrs.length <= 2) return `${indent}<${name}${attrs.length ? ` ${attrs.join(" ")}` : ""}${end}`;
  return `${indent}<${name}\n${attrs.map((a) => `${indent}  ${a}`).join("\n")}\n${indent}${selfClose ? "/>" : ">"}`;
}

/** Parts that hold other parts: a required part listed after one of these goes inside the latest of them. */
const CONTAINERS = ["content", "list"];
const TEXT_ELEMENTS = /^(button|span|p|label|a|h[1-6]|caption|th|td)$/;

/** The parts a minimal composition draws, root first: the required ones, and an overlay's trigger. */
function composed(doc: ComponentDocs, platform: Platform) {
  return partsFor(doc, platform).filter((p) => !p.part.internal).filter((p) => p.name === "root" || p.part.required || (p.name === "trigger" && doc.category === "overlays"));
}

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
/** The string a JSX attribute `name="a"` carries in a list of written attributes. */
const attrValue = (attrs: string[], name: string) => attrs.find((a) => a.startsWith(`${name}="`))?.slice(name.length + 2, -1);

const asChildOf = (p: PartDocs, platform: Platform) => p.props.asChild && here(p.props.asChild, platform);

export function usage(doc: UsageDoc, props: Record<string, unknown>, platform: Platform): string {
  const p = doc.platforms[platform];
  if (p.status === "not-applicable") return `// ${doc.name} is not part of the ${platform} kit.\n// Instead: ${p.alternative}`;
  const from = fromOf(doc, platform);
  const all = composed(doc, platform);
  const root = all[0] ?? { name: "root", part: undefined, export: "" };
  const rootName = root.export || doc.name.replace(/\W/g, "");
  // A composition says where its parts go; whether it starts open is the app's call (`open` is what the preview draws).
  const rootAttrs = attributes(ownProps(doc), props, platform, true).filter((a) => all.length <= 1 || a !== "open");
  const children = ownProps(doc).children;
  const names = new Set<string>([rootName]);

  // One part, or a component that has not been split: `<Name … />`, or around its words when it draws text.
  if (all.length <= 1) {
    const text = children && children.type === "node" && root.part && TEXT_ELEMENTS.test(root.part.element);
    const body = children && children.type === "node" ? (text ? doc.name : children.required ? "{/* … */}" : null) : null;
    const tag = body === null ? open(rootName, rootAttrs, "", true) : text ? `${open(rootName, rootAttrs, "", false)}${body}</${rootName}>` : `${open(rootName, rootAttrs, "", false)}\n  ${body}\n</${rootName}>`;
    return `import { ${rootName} } from "${from}";\n\n${tag}`;
  }

  const lines: string[] = [open(rootName, rootAttrs, "", false)];
  let container: string | null = null;
  let button = false;
  let empty = false;
  const closeContainer = () => {
    if (container && empty) lines.push(`    {/* … */}`);
    if (container) lines.push(`  </${container}>`);
    container = null;
  };
  for (const { name, part, export: ex } of all.slice(1)) {
    names.add(ex);
    // A required part after a content or list part sits inside it; a trigger and the containers themselves sit in the root.
    const inside = container !== null && part.required && !CONTAINERS.includes(name);
    const indent = "  ".repeat(inside ? 2 : 1);
    const attrs = attributes(part.props, {}, platform, false);
    const leaf = !CONTAINERS.includes(name);
    if (!inside) closeContainer();
    if (!leaf) {
      lines.push(open(ex, attrs, indent, false));
      container = ex;
      empty = true;
      continue;
    }
    if (inside) empty = false;
    if (name === "trigger" && asChildOf(part, platform)) {
      button = true;
      lines.push(`${indent}<${ex} asChild>`, `${indent}  <Button>Open</Button>`, `${indent}</${ex}>`);
    } else if (part.props.children?.type === "node") {
      lines.push(`${open(ex, attrs, indent, false)}${attrValue(attrs, "value") !== undefined ? cap(attrValue(attrs, "value")!) : cap(name)}</${ex}>`);
    } else lines.push(open(ex, attrs, indent, true));
  }
  closeContainer();
  lines.push(`</${rootName}>`);
  // Button is the kit root's; from the root entry it joins the one import.
  const kitRoot = platform === "mobile" ? "@antfabric/ui-react-native" : "@antfabric/ui-react";
  if (button && from === kitRoot) names.add("Button");
  const imports = [...names].sort();
  const split = imports.length > 4;
  const line = split ? `import {\n${imports.map((n) => `  ${n},`).join("\n")}\n} from "${from}";` : `import { ${imports.join(", ")} } from "${from}";`;
  const buttonLine = button && from !== kitRoot ? `\nimport { Button } from "${kitRoot}";` : "";
  return `${line}${buttonLine}\n\n${lines.join("\n")}`;
}
