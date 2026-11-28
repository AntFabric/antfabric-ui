# 2.0, P4 wave 3: the API changes (Fab, AvatarStack, NavRail, ThinkingIndicator, AgentSteps) and the utility renames

28 November 2026 · for MIGRATION-2.0 · the parity reasons in `reports/parity.json` point here.

## Component API

| Component | 1.2 | 2.0 |
|---|---|---|
| `Fab` (web and desktop) | `onPress()` | `onClick(event)`. The phone's stays `onPress()`. |
| `AvatarStack` | not pressable | `onClick(event)` on the web and desktop, `onPress()` on the phone: the stack is one button named by the count (a 44pt target on the phone, dimmed while pressed). Left out, it is a plain group, as before. |
| `NavRail` | no handler for the rail's own chevron | `onExpandedChange(expanded)` (declared `changes: "expanded"`): the rail draws a chevron (under the logo collapsed, beside the wordmark expanded) only while it is passed. |
| `NavRail` | the logo always sat on the brand tile | `bareLogo`: the mark alone, with the tile's size and none of its fill. |
| `ThinkingIndicator` | no finished state | `state="done"` (default `"thinking"`) rests the lattice, says "Used N tools" for the word, announces nothing and folds the steps; `elapsed` (ms, read only when done) holds how long the turn took. `expanded`, left out, follows `state`. |
| `AgentSteps` | no finished state | `summary` folds the list behind one line, "Used N tools", that opens to the steps; `expanded` / `onExpandedChange` drive it (read only with `summary`). |

Behaviour kept from 1.2 is listed in `p4-agent-system-patterns.md` (agent) and `p4-chat-patterns.md`; the rest of the shell and notification changes (`os` props, `classNames`, `RootProps` gone) are in the kits' CHANGELOGs.

## Utility renames (core, hash-neutral)

| Old | New |
|---|---|
| `text-size-cap-xs`, `text-size-cap-sm` | `text-size-step-2.25`, `text-size-step-2.5` |
| `rounded-badge` | `rounded-step-1.5` |
| `rounded-half` | `rounded-circle` |
| `rounded-bl-elbow` | `rounded-bl-step-1.5` (`rounded-bl-step-<n>` is new, functional) |
| `backdrop-blur-bar`, `backdrop-blur-menu` | `backdrop-blur-step-7.5`, `backdrop-blur-step-10` |
| `ps-stack-<size>`, `ms-stack-<size>` | the same names, now two functional utilities over `--spacing-avatar-*` |
| `grid-cols-title-bar` | `grid-cols-flanked` |
| `animate-pulse` | `animate-breathe` (Tailwind's stock `animate-pulse` is a different animation) |
| the `web:` variant | removed: nothing read it |

`w-full-minus-<n>` sits in `@supports selector(div > div)` (Uniwind skips it: "Invalid calc" was a percentage less a length on a phone) and is in tailwind-merge's width group.
