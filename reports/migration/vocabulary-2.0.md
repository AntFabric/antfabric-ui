# Planned renames for 2.0 (vocabulary)

The renames `reports/api/conventions.md` §8 decides, waiting for the next major. None of them is made in 1.x. Before → after.

| Component | Before (1.x) | After (2.0) |
|---|---|---|
| SearchField | `busy` | `loading` |
| ApprovalItem | `deciding` | `loading` |
| QuestionPanel | `sending` | `loading` |
| Composer | `uploading` | named by what it is: `attachmentsLoading` |
| Toast | `tone: "error"` | `tone: "danger"` |
| ProgressRing, Sparkline, SparkBars | `tone: "negative"` | `tone: "danger"` |
| TrayMenu | `tone` (idle, live, paused, busy) | `status` |
| IconButton | `tone: "danger"` | `variant: "danger"` |
| Badge | `tone: "brand" \| "neutral" \| "inverse"` | `variant` (a fill, not a status colour); `asChild` added |
| Kbd | `tone: "default" \| "inverse" \| "bare"`, `keys` required | `variant`; `keys` optional (children draw one key); `KbdGroup` draws one cap per key |
| Card | `onPress` (web and desktop) | `onClick(event)`; parts `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` added |
| TextField | `size: "sm" \| "lg"`, default `lg` | `size: "sm" \| "md" \| "lg"`, default `md` |
| BottomSheet | `closed` | `open` (inverted) / `onOpenChange` |
| Menu, HoverCard | `placement: "below" \| "above"` / `"down" \| "up"` | `side: "bottom" \| "top"` |
| Tooltip | `side` | `side` (kept) with `align` |
| InlineBanner, UpdateBanner, ConnectionBanner, Toast | `onDismiss()` | `onDismiss(reason?)` |
| ThreadSummary | `onFollowingChange` (deprecated in 1.1, never called) | removed: opening a thread is not following it |
