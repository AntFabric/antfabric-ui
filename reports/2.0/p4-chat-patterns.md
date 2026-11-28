# 2.0, P4: ThreadSummary, TypingIndicator, AttachmentCard, SwipeRow

27 November 2026 · for MIGRATION-2.0 · the parity reasons in `reports/parity.json` point here.

All four are patterns on their own specs (`packages/core/src/variants/messaging/`), read by both kits (SwipeRow by the phone), and their look equals 1.2's
(`pnpm check --capture-look` before, `~look` after). ThreadSummary and TypingIndicator ship from each kit's `./chat` entry; AttachmentCard and SwipeRow stay in the root.

| 1.2 | 2.0 |
|---|---|
| `styles` (per part, by recipe part) | `classNames` by `data-slot` (`thread-summary-replies`, `attachment-card-image`, …); `className` is the root |
| ThreadSummary `onPress` (web and desktop) | `onClick` (the phone keeps `onPress`) |
| ThreadSummary `onFollowingChange` | removed (never called since 1.1; `vocabulary-2.0.md`) |
| recipes `thread-summary`, `typing-indicator`, `attachment-card`, `swipe-row` | `threadSummarySpec` (+ `threadSummaryPhone`), `typingIndicatorSpec`, `attachmentCardSpec` (+ `attachmentCardPhone`), `swipeRowSpec` |
| AttachmentCard's image fixed at 360 by 225 | the picture is the `attachment-card-image` part: `classNames={{ "attachment-card-image": "h-25" }}` and `className="w-40"` on the card |

## Every 1.2 behaviour, and where it is

- **ThreadSummary:** up to three Avatars (xs, hidden from assistive tech, agent and photo kept), the unread dot and count in the info ink, the reply count in the link ink (locale digits), the last-reply time (truncates first), the Following bell and word (fades in); 0 replies draws nothing; the button's name is the whole sentence (`open`, with unread, last and following parts); hover edge, press wash, focus ring on the web, the phone's dim, wrap, 44pt target and `hitSlop`.
- **TypingIndicator:** one, two or "Several people"; the dots' bounce (`animate-typing`, 1.2s, 160ms apart, resting at .35 / .65 / 1 under reduced motion; the phone's `Animated` loop follows Reduce Motion live); the sentence announced from a hidden span (a labelled View on the phone), the dots and ellipsis hidden; never a live region; nothing drawn for no names.
- **AttachmentCard:** file, image, link, voice and compact chip; upload progress (the bar and a hidden progressbar), paused and failed (reason, Retry that spins until the app answers, `usePending`), the announcements for a stall or failure, a broken thumbnail falling back to the file card with its extension, the middle-truncated name (head truncates, tail survives; the phone ellipsizes in the middle), type and size meta, download, cancel, remove-preview, the open press (a link follows its href and reports `onOpen`; the phone opens only http, https and mailto), play and pause through `useControllable`, the waveform with the played bars, the image focus ring and hover, and the phone's glyph badge.
- **SwipeRow:** the PanResponder (horizontal only, a closed row ignores rightward drags, Android's edge strip, friction 2, a 40 threshold with a flick bonus), the tray (96 per button shown and 12, `unreadOnly`, one button fewer once read), `open` through `useControllable` (a row with no actions never opens), the snap on the out curve (Reduce Motion sets it), the full tray kept for a danger action, each action also an accessibility action (and "Show actions" / "Hide actions" when a tap opens the notification), the row's name, `expanded`, right-to-left, the tinted row, the `dense` history row.

## Gap rows (`MISSING_COMPONENTS.md`)

- **233** (the image fixed at 360 by 225): closed. The picture is its own part, sized by a class on it.
- **206** (no image thumbnail): already covered; `src` draws the thumbnail, and a thumbnail that fails falls back to the file card.
- **122** (inline video, audio and PDF players): deferred. It is a feature (new kinds, players, transport controls), not a conversion; media opens through `onOpen` and the app's MediaViewer.

## New structural utilities

`animate-typing` (the dot's bounce, over a `--typing-delay`), `transition-edge-wash` (ThreadSummary's fill and edge over `duration-fast`), `transition-meter` (the upload bar growing). `opacity-35`, `opacity-65` and `hover:opacity-94` are written as percentages by Tailwind, which the cascade and the look read as 1.2's decimals (`css-cascade.ts`, `look.ts`).

## Proof

ThreadSummary's web and desktop look, TypingIndicator's, AttachmentCard's phone look and SwipeRow's equal 1.2's exactly. The declarations that move are in `parity.json`: ThreadSummary's phone following mark (the part is the fading row, its Text is `-following-text`); AttachmentCard's web link card (`border-solid` writes the style on four sides, three of them zero wide).
