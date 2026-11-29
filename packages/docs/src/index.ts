/**
 * The catalogue's data: every component's docs, the categories, the screens and the platform
 * tables. Plain TypeScript, so the Astro site, the checks and any script read it the same way.
 */

import type { Category, ComponentDocs, DataGroup, LevelDoc, PartDocs, Platform, PropDoc } from "./types";
import { docs } from "./components";

export * from "./types";
// AntFabric's copy (`ANTFABRIC_STRINGS`, the catalogue's root `strings`) and the sample data its docs, screens and RailWindow share.
export * from "./samples";
export { screens } from "./screens";
// The Field compositions the docs draw a text field with, for the catalogue's own pages.
export { formFieldProps, inputGroupScenes, textField, textFieldAtRest, textFieldProps, TEXT_FIELD_REST, type FormFieldScene, type TextFieldScene } from "./field-scenes";
export { features } from "./platforms/features";
export { notifications } from "./platforms/notifications";

export const components: ComponentDocs[] = [...docs].sort((a, b) => a.name.localeCompare(b.name));

export const registry: Record<string, ComponentDocs> = Object.fromEntries(components.map((c) => [c.id, c]));

export const categories: Category[] = [
  { id: "actions", name: "Actions", description: "Things you press." },
  { id: "inputs", name: "Inputs", description: "Things you type into, pick from or switch." },
  { id: "display", name: "Display", description: "People, counts, labels and containers." },
  { id: "layout", name: "Layout", description: "Boxes that lay things out: stacks, rows, grids and surfaces. They draw nothing of their own." },
  { id: "feedback", name: "Feedback", description: "Progress, loading and the app talking back." },
  { id: "overlays", name: "Overlays", description: "Anything that floats above the page." },
  { id: "navigation", name: "Navigation", description: "Moving between places inside a screen." },
  { id: "shell", name: "App shell", description: "The frame each platform draws around the product: title bars, menus, rails, tab bars." },
  { id: "messaging", name: "Messaging", description: "The conversation surface: messages, threads, the composer." },
  { id: "notifications", name: "Notifications", description: "How the product reaches someone who isn't looking — on every surface each platform offers." },
  { id: "system", name: "System states", description: "Offline, updating, signed out, permission denied: the app's own condition." },
  { id: "agent", name: "Human in the loop", description: "An agent working on someone's behalf and stopping to ask: its questions, the approvals it waits for, and what it is doing." },
  { id: "data", name: "Data", description: "Numbers and the charts and tables that show them: a value and its change, a trend, a chart, a table." },
];

/** The three sizes, smallest first: the order the catalogue lists components in. */
export const levels: LevelDoc[] = [
  { id: "atom", name: "Atoms", description: "One control or mark that does not break down further: a button, a badge, a checkbox." },
  { id: "molecule", name: "Molecules", description: "A few atoms doing one job together: a search field, a list item, a menu." },
  { id: "organism", name: "Organisms", description: "A whole region of a screen, built from molecules and atoms: a dialog, the composer, the nav rail." },
];

/** The Data section's subgroups, in the order the catalogue lists them: a component's `group` picks its place. */
export const dataGroups: { id: DataGroup; name: string; description: string }[] = [
  { id: "kpi", name: "KPIs", description: "A number, how it changed and the trend behind it: the pieces a dashboard opens with." },
  { id: "chart", name: "Charts", description: "Rows drawn as lines, bars, rings and radars, with a tooltip, a legend and a table to read them as." },
  { id: "panel", name: "Panels", description: "A KPI beside the chart that explains it." },
  { id: "table", name: "Tables", description: "Rows and columns, with sorting, selection and paging." },
];

/** What the catalogue draws a prop with when nothing else sets it: its `sample` (AntFabric's showcase), else its `default`. */
export const shownValue = (d: PropDoc): unknown => (d.sample !== undefined ? d.sample : d.default);

/**
 * The props the component itself takes: its `props`, or in docs schema v2 (`parts`) its root part's, which is what an example, a matrix row
 * and a bare `use: "<id>"` scene pass to it.
 */
export function ownProps(doc: ComponentDocs): Record<string, PropDoc> {
  return doc.parts ? (doc.parts.root?.props ?? {}) : doc.props;
}

const cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);

/**
 * The name a part is exported under: the component's PascalCase name and the part's, `dialog` + `content` -> `DialogContent`; the `root` part is
 * the component's own name. The same rule the catalogue's `kitPart` and the kits' index files follow.
 */
export function partExport(doc: Pick<ComponentDocs, "id">, part: string): string {
  const base = doc.id.split("-").map(cap).join("");
  return part === "root" ? base : base + cap(part);
}

/** A v2 component's parts the kit draws on a platform, `root` first, then in the order the docs list them, each with its export name. */
export function partsFor(doc: ComponentDocs, platform: Platform): { name: string; part: PartDocs; export: string }[] {
  const all = Object.entries(doc.parts ?? {}).filter(([, p]) => !p.platforms || p.platforms.includes(platform));
  all.sort(([a], [b]) => (a === "root" ? -1 : b === "root" ? 1 : 0));
  return all.map(([name, part]) => ({ name, part, export: partExport(doc, name) }));
}

/** A component's props with their documented samples, else defaults, filled in, then `props` over them. Events never are. */
export function withDefaults(doc: ComponentDocs, props: Record<string, unknown> = {}): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, d] of Object.entries(ownProps(doc))) {
    const v = shownValue(d);
    if (v !== undefined && d.type !== "event") out[k] = v;
  }
  return { ...out, ...props };
}
