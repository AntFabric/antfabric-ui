# Token inventory (1.2 names)

Source: packages/core/tokens.json, reads from pnpm report --json. 1259 leaves, of which 159 are primitives. CSV: reports/2.0/token-inventory.csv.

## By tier

| Tier | Leaves |
|---|---:|
| component | 626 |
| semantic | 474 |
| primitive | 159 |

## By group (top 30)

| Group | Leaves |
|---|---:|
| primitives | 159 |
| chart | 129 |
| color | 100 |
| font | 63 |
| osBadge | 44 |
| osNotification | 43 |
| size | 38 |
| table | 37 |
| kpi | 33 |
| osTray | 23 |
| text | 20 |
| select | 18 |
| space | 18 |
| os | 17 |
| osMenu | 17 |
| navRail | 15 |
| questionPanel | 15 |
| surface | 14 |
| switch | 13 |
| updateBanner | 13 |
| button | 12 |
| data | 12 |
| elevation | 12 |
| radius | 12 |
| shadow | 12 |
| tag | 12 |
| border | 11 |
| dialog | 11 |
| hoverCard | 11 |
| sheet | 11 |

## By visibility

A leaf without a visibility field is counted as public.

| Visibility | Leaves |
|---|---:|
| public | 962 |
| internal | 297 |

## Modes

| Measure | Leaves |
|---|---:|
| With platform modes (web, desktop or mobile) | 189 |
| With scheme modes (light or dark) | 253 |
| With other modes | 13 |

Mode keys present:

| Mode key | Leaves |
|---|---:|
| dark | 253 |
| light | 253 |
| desktop | 189 |
| mobile | 189 |
| web | 189 |
| android | 13 |

## Reads

| Measure | Leaves |
|---|---:|
| Read by at least one component file | 150 |
| Unread (pnpm report tokens.unread) | 21 |
| Deprecated 1.2 alias names (in the tree, $deprecated) | 430 |
