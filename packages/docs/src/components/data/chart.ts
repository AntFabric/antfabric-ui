import type { ComponentDocs } from "../../types";
import { chartHeightProp } from "./chart-samples";

/** The series of the samples: Fabric's and people's resolved tickets, named and coloured by the palette at their place. */
const config = { fabric: { label: "Fabric" }, people: { label: "People" } };

/**
 * The plot the catalogue draws inside the container: what a product composes, here as plain views so it draws the same with either kit
 * (a real product hands the measured size to recharts or gifted-charts). Fabric's and people's resolved tickets by team, in the series
 * colours `config` gives them, at the 240px plot's scale (Support's 182 is 180px).
 */
const TEAMS: [string, number, number][] = [["Support", 182, 141], ["Engineering", 126, 98], ["Sales", 94, 77], ["Finance", 61, 52]];
const bar = (value: number, color: string) => ({ el: "view" as const, style: { width: 18, height: Math.round((value / 182) * 180), bg: color, radius: 4 } });
const plotScene = [
  {
    el: "view" as const,
    style: { direction: "row", align: "flex-end", justify: "space-around", grow: 1, paddingX: "$space.md", paddingY: "$space.sm" },
    children: TEAMS.map(([team, fabric, people]) => ({
      el: "view" as const,
      style: { align: "center", gap: 6 },
      children: [
        { el: "view" as const, style: { direction: "row", align: "flex-end", gap: 4 }, children: [bar(fabric, "$chart.series1Color"), bar(people, "$chart.series2Color")] },
        { el: "text" as const, text: team, style: { fontSize: "$font.size.caption", color: "$color.text.muted" } },
      ],
    })),
  },
];

/** One tooltip card, as a chart works it out from a row (`tipRows`): Billing's two numbers in October. */
const billing = {
  title: "Billing",
  rows: [
    { key: "fabric", label: "Fabric", value: "96", color: "#0177ff" },
    { key: "people", label: "People", value: "58", color: "#7c5cff" },
  ],
  total: null,
};

const docs: ComponentDocs = {
  id: "chart",
  name: "Chart",
  category: "data",
  level: "molecule",
  group: "chart",
  status: "draft",
  description:
    "The vocabulary every chart is drawn in, after shadcn's chart API: a container that measures the plot, names the figure, holds the series' config and stands in for the plot while it loads, when it is empty and when its data failed; the tooltip's card and the series key in the chart colours. The ready-made charts (BarChart, LineChart) are built from it, and a product composes its own recharts chart in it.",
  kind: "primitive",
  props: {},
  parts: {
    root: {
      slot: "chart",
      element: "div",
      required: true,
      description:
        "Chart (also exported as ChartContainer, shadcn's name): the figure. It measures its width (a fixed width on the server and before it has laid out, so the first render is the same everywhere) and hands the plot its width and its height on the scale. `config` names and colours each series key: on the web the colours are `--color-<key>` on the figure for the product's own SVG or HTML, and on both kits the plain colour is what a library is handed (`useChart().colors`). The body (`chart-body`) holds the plot; the state box (`chart-state`) holds the empty and the error state.",
      props: {
        config: {
          type: "object",
          default: {},
          sample: config,
          description: "Each series key's name, icon and colour: { fabric: { label: \"Fabric\" }, people: { label: \"People\", color: \"#…\" } }. A key with no colour takes the palette's (`chart.series1Color` …) at its place, so a config of labels alone draws the kit's series colours. A colour is a plain colour, never a variable: a chart library takes values. `theme: { light, dark }` (shadcn's) gives a key a colour per scheme.",
        },
        height: chartHeightProp,
        grow: { type: "boolean", default: false, description: "The plot grows with its content (a ring over its key), and `height` is the least it has: the body takes `min-h-<step>` instead of `h-<step>`. The loading, empty and error states keep `height`." },
        label: {
          type: "string",
          required: true,
          sample: "Resolved this month by team: Fabric highest in Support (182), People highest in Support (141).",
          description: "What the chart is, for a screen reader: the figure's name (the phone: the plot's, as one image). A sentence that says what the data shows reads best; the ready-made charts pass the one core's `summarize` writes.",
        },
        loading: { type: "boolean", default: false, description: "Grey bars of uneven heights in place of the plot, from the kit's Skeleton, the first one named; the figure is aria-busy." },
        empty: { type: "boolean", default: false, description: "Nothing to draw: an Empty in place of the plot, with a chart icon, `emptyTitle` and `emptyLine`." },
        error: {
          type: "string",
          description: "The data failed: an Empty in place of the plot with an alert icon, this title and `errorLine`. `true` says the kit's words, \"This chart could not load\". It wins over `empty`, and `loading` wins over both.",
        },
        emptyTitle: { type: "string", description: "The empty state's title. Left out, \"No data for this period\"." },
        emptyLine: { type: "string", description: "The line under it. Left out, \"Try a longer period.\"" },
        errorLine: { type: "string", description: "The line under the error state's title. Left out, \"Try again in a moment.\"" },
        interactive: {
          type: "boolean",
          default: false,
          platforms: ["mobile"],
          description: "The plot holds its own controls (rows to press), so it is not one image: the plot is not labelled, and the chart labels the part that is an image itself.",
        },
        children: {
          type: "node",
          sample: plotScene,
          description: "The plot. A function of the size the container measured (`({ width, height }) => <BarChart width={width} height={height} …>`: recharts and gifted-charts take numbers), or anything to draw as it is.",
        },
        className: { type: "string", description: "Classes over the figure, merged over its own. On the phone, through Uniwind." },
      },
    },
    tooltip: {
      slot: "chart-tooltip",
      element: "Fragment",
      primitive: "recharts#Tooltip",
      platforms: ["web", "desktop"],
      description: "recharts' Tooltip with the kit's look: the glide from one point to the next (none under reduced motion), the dashed crosshair and the card. Put it inside a recharts chart; a prop recharts' Tooltip takes overrides the kit's.",
      props: {
        content: { type: "node", description: "The card for the point under the pointer. Left out, a ChartTooltipContent that reads recharts' payload through the config." },
        cursor: { type: "object", description: "What marks the point under the pointer: the dashed crosshair (the default), or a wash behind a bar (`rechartsTheme(…).cursor.bar`)." },
      },
    },
    tooltipContent: {
      slot: "chart-tooltip-content",
      element: "div",
      description:
        "The tooltip's card: the category in semibold, then a row per series (its swatch, its name in the muted ink and its value in tabular figures) and a stack's total under a rule. Drawn in the chart's tooltip colours (`chart.tooltipColor`, `tooltipRuleColor`, `tooltipTextColor`, `tooltipMutedColor`), which have no utility, from the resolved tokens. On the phone it is the card gifted-charts shows over a pressed bar or point.",
      props: {
        tip: { type: "object", sample: billing, description: "The card's rows, worked out by the chart (core's `tipRows`): { title, rows: [{ key, label, value, color }], total }. Left out, they come from `payload` and `label` through the config." },
        totalLabel: { type: "string", description: "The name of the total's row, for a tip that has one (a stack): \"Total\"." },
        active: { type: "boolean", default: true, description: "Whether the card is showing, as recharts hands it to its content. A tip given as `tip` always shows." },
        payload: { type: "array", description: "What recharts hands its content: the series at the point, [{ dataKey, name, value, color }]. Each row is named and coloured by the config when it has the key." },
        label: { type: "string", description: "The category recharts hands its content: the card's title." },
        nameKey: { type: "string", description: "The row's field that names each item's config key (shadcn's `nameKey`): a pie's segment name, since recharts' `dataKey` for a pie is its value field. Left out, the item's `dataKey` when the config has it, else its name." },
        labelKey: { type: "string", description: "The config key (or the row's field) whose label is the card's title instead of the category (shadcn's `labelKey`)." },
        formatter: { type: "event", args: "value: unknown, name: string, item: ChartPayloadItem, index: number, payload: ChartPayloadItem[]", description: "Prints a row's value and RETURNS the text (shadcn's signature). Left out, the value as it is." },
        className: { type: "string", description: "Classes over the card, merged over its own (`chart-tooltip-content`). On the phone, through Uniwind." },
      },
    },
    legend: {
      slot: "chart-legend",
      element: "Fragment",
      primitive: "recharts#Legend",
      platforms: ["web", "desktop"],
      description: "recharts' Legend, for a product that wants the key inside the plot: give it `content` (a ChartLegendContent). The ready-made charts draw ChartLegendContent in their header instead.",
      props: {
        content: { type: "node", description: "What the key draws: a ChartLegendContent given the chart's series." },
      },
    },
    legendContent: {
      slot: "chart-legend-content",
      element: "div",
      description:
        "The series key, and the way to turn a series off: a toggle per series (web: a button, aria-pressed; phone: a Pressable, selected while on) with the series' swatch, its dash and marker (`marks`) or its texture (`marks=\"texture\"`), struck through and dimmed while it is off. A row that wraps, with a 2px row gap and a 6px column gap (2pt each way on the phone). One series needs no key, so it draws nothing; the last series showing cannot be turned off.",
      props: {
        series: { type: "object", description: "The chart's series (core's `useSeries`), which the keys toggle. Left out, the keys are the config's, and their state is `hidden`." },
        hidden: { type: "array", description: "The keys turned off, when there is no `series`. Left out, the key keeps its own, starting with every key on." },
        onHiddenChange: { type: "event", args: "hidden: string[]", changes: "hidden", description: "A key was pressed, when there is no `series`. Called with every key that is off now. The last one showing cannot be turned off, so that press calls nothing." },
        labels: { type: "object", description: "Each key's name. Left out, the config's labels, else the key." },
        label: { type: "string", required: true, sample: "Series", description: "What a screen reader calls the group of toggles: \"Series\"." },
        marks: { type: "boolean", default: false, description: "Each key draws its series' dash and marker beside its colour, as a line chart's plot does; \"texture\" draws its swatch in the series' texture, as a bar chart's bars are filled." },
        className: { type: "string", description: "Classes over the row, merged over its own." },
      },
    },
  },
  platforms: {
    web: {
      status: "ready",
      base: "A <div role=\"figure\"> named by `label` (the ChartFrame every ready-made chart sits in), measured with a ResizeObserver; recharts' Tooltip and Legend with the kit's props; the tooltip card and the legend's toggle buttons",
      import: "import { Chart, ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, useChart } from \"@antfabric/ui-react/data\"",
      notes: [
        "Shipped from the data subpath: recharts is reached only from there. A chart is handed an explicit width and height, never a responsive container, so the server's render is the browser's first.",
        "The config's colours are `--color-<key>` on the figure. A chart library writes SVG attributes, where a variable is not reliable: hand it `useChart().colors[key]`, a plain colour, as the ready-made charts do.",
        "`rechartsTheme(useChartTokens(), useReducedMotion())` is the rest of the look as recharts' own props: the dashed grid, the quiet axes, the bars' and lines' geometry, the draw-in.",
      ],
      keyboard: [{ keys: "Enter", action: "On a key of ChartLegendContent: turns its series off or back on" }],
    },
    desktop: {
      status: "ready",
      base: "The same figure, tooltip and key as web, at desktop density",
      import: "import { Chart, ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent, useChart } from \"@antfabric/ui-react/data\"",
      keyboard: [{ keys: "Enter", action: "On a key of ChartLegendContent: turns its series off or back on" }],
    },
    mobile: {
      status: "ready",
      base: "A View (one image, named by `label`) measured with onLayout; the tooltip card in Views and Texts, each Text carrying its own colour, size and font file; the legend's Pressable toggles",
      import: "import { Chart, ChartContainer, ChartTooltipContent, ChartLegendContent, useChart } from \"@antfabric/ui-react-native/data\"",
      notes: [
        "gifted-charts has no tooltip or legend component to put inside a chart: hand ChartTooltipContent to its `renderTooltip` or `pointerLabelComponent`, and draw ChartLegendContent above the plot. ChartTooltip and ChartLegend are the web's.",
        "gifted-charts takes plain colours: `useChart().colors[key]`.",
      ],
      gestures: [{ gesture: "Tap a key of ChartLegendContent", action: "Turns its series off or back on" }],
    },
  },
  a11y: {
    role: "figure (web), one image (phone)",
    label: "The `label` prop: the sentence that says what the chart shows",
    notes: [
      "A chart is heard, not walked: the figure is named by its sentence, and the numbers are in the tooltip and in a table (the ready-made charts' \"View as table\").",
      "Loading is aria-busy and heard once, \"Loading chart\": only the first grey bar is named.",
      "The empty and the error states are an Empty, read as their title and line; the error state is not a live region, so a chart that fails while the page is read says nothing until it is reached.",
      "The key's toggles say what they toggle: pressed while the series is on, and a series that is off is struck through, not only dimmer.",
    ],
  },
  examples: [
    { name: "Loading", description: "Grey bars of uneven heights in place of the plot; the figure is busy.", props: { label: "Resolved this month by team", loading: true }, width: 480 },
    { name: "Empty", description: "Nothing to draw: the empty state says why and what to do.", props: { label: "Resolved in #billing", empty: true, emptyTitle: "Nothing resolved in this period", emptyLine: "Try a longer period." }, width: 480 },
    { name: "Error", description: "The data failed: the error state, its title the app's.", props: { label: "Resolved this month by team", error: "The October numbers could not load" }, width: 480 },
    {
      name: "Series key",
      description: "ChartLegendContent inside a Chart reads the config: a toggle per series, in the palette's colours.",
      props: { label: "Resolved this month by team", config, height: "40", children: [{ el: "component", use: "chart.legendContent", props: { label: "Series" } }] },
      width: 480,
    },
    {
      name: "Tooltip card",
      description: "ChartTooltipContent, as a chart shows it for Billing: the category, then each series' swatch, name and value.",
      props: { label: "Resolved this month by team", config, height: "40", children: [{ el: "component", use: "chart.tooltipContent", props: { tip: billing } }] },
      width: 480,
    },
  ],
  related: ["bar-chart", "line-chart", "card", "empty", "skeleton"],
};

export default docs;
