# Planned renames for 2.0 (vocabulary)

The renames `reports/api/conventions.md` §8 decides, waiting for the next major. None of them is made in 1.x. Before → after.

| Component | Before (1.x) | After (2.0) |
|---|---|---|
| SearchField | `busy`, `onPress` (launcher), `styles` | `loading`, `onClick`, `classNames` (done in P4) |
| ApprovalItem | `deciding` | `loading` (done in 2.0) |
| QuestionPanel | `sending` | `loading` (done in 2.0) |
| Composer | `uploading` | named by what it is: `attachmentsLoading` (done in 2.0) |
| Toast | `tone: "error"` | `tone: "danger"` (done in 2.0) |
| ProgressRing, Sparkline, SparkBars | `tone: "negative"` | `tone: "danger"` (done in 2.0) |
| TrayMenu | `tone` (idle, live, paused, busy) | `status` (done in 2.0) |
| IconButton | `IconButton`, `tone: "danger"` | removed: `<Button size="icon" aria-label>` (the red tone is `className`; `reports/2.0/p4-icon-button.md`) |
| Button, AlertDialogAction | `variant: "danger"` | `variant: "destructive"` (the standard name; the look and the `bg-destructive` role are unchanged) |
| Badge | `tone: "brand" \| "neutral" \| "inverse"` | `variant` (a fill, not a status colour); `asChild` added |
| Kbd | `tone: "default" \| "inverse" \| "bare"`, `keys` required | `variant`; `keys` optional (children draw one key); `KbdGroup` draws one cap per key |
| Card | `onPress` (web and desktop) | `onClick(event)`; parts `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` added |
| InlineBanner | `InlineBanner` with `tone`, `title`, `message`, `actionLabel`, `actionVariant`, `onAction` | `Alert` with `variant` and the parts `AlertTitle`, `AlertDescription`, `AlertAction` (`onClick` on the web, `onPress` on the phone); `icon`, `dismissible`, `dismissed`, `onDismiss` stay on the root |
| ProgressBar | `ProgressBar` (`styles`, recipe `progress-bar`) | `Progress` (Radix Progress on the web; the same props); every kit takes `value` 0 to 100 |
| TextField | `size: "sm" \| "lg"`, default `lg` | `size: "sm" \| "md" \| "lg"`, default `md` |
| BottomSheet | `closed` | `open` (inverted) / `onOpenChange` |
| Menu, HoverCard | `placement: "below" \| "above"` / `"down" \| "up"` | `side: "bottom" \| "top"` |
| Tooltip | `side` | `side` (kept) with `align` |
| InlineBanner, UpdateBanner, ConnectionBanner, Toast | `onDismiss()` | `onDismiss(reason?)` |
| ThreadSummary | `onFollowingChange` (deprecated in 1.1, never called) | removed: opening a thread is not following it |
| EmptyState | `art`, `icon`, `title`, `line`, `actionLabel`, `actionIcon`, `compact`, `headingLevel`, `onAction` | `Empty` (`compact`) with the parts `EmptyHeader`, `EmptyMedia` (`art`, or `variant="icon"` over an `<Icon>`; open to any children), `EmptyTitle` (`headingLevel`), `EmptyDescription`, `EmptyContent` (a `<Button>`: the action is the app's) |
| (new) | none | `Collapsible` (`expanded` / `onExpandedChange`: a disclosure is `expanded`, `open` is for overlays), `CollapsibleTrigger`, `CollapsibleContent`; `Accordion` (`type`, `value` / `onValueChange`, `collapsible`), `AccordionItem`, `AccordionTrigger`, `AccordionContent`; `AspectRatio` (`ratio`) |
| ChartFrame, Legend, ChartTooltip (the card), from `./data` | `ChartFrame` (`height` px), `Legend` (`series`), `ChartTooltip` (`tip`) | the chart vocabulary: `Chart` / `ChartContainer` (`config`, `height` a step of the 4px scale, `loading`, `empty`, `error`), `ChartLegendContent` (`series`, or the config), `ChartTooltipContent` (`tip`, or recharts' `payload`); `ChartTooltip` is now recharts' Tooltip with the kit's look, and `ChartLegend` its Legend; `useChart()` |
| BarChart, LineChart, DonutChart | `height` (px), DonutChart `size` (px), `styles` | `height` a step of the 4px scale (`"60"` is 240); `classNames` (by slot) and `className`; `bare` and `error` added |
| `@antfabric/ui-core` root | `descriptions`, `naming`, `namingJson`, `glossaryMd`, `semanticNameProblems`, `tokenNameProblems` (values) | import `descriptions` from `@antfabric/ui-core/descriptions` and the naming functions from `@antfabric/ui-core/naming`. The types `TokenNote` and `TokenPath` stay in the root. A kit root no longer carries the 80 KB of token prose (about 22 KB gzip off each whole kit root). |
