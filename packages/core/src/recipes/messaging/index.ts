// Recipes for the messaging components: one file per component, listed here.
import { attachmentCard } from "./attachment-card";
import { composer } from "./composer";
import { swipeRow } from "./swipe-row";
import { threadSummary } from "./thread-summary";
import { typingIndicator } from "./typing-indicator";

export const messaging = { "attachment-card": attachmentCard, composer, "swipe-row": swipeRow, "thread-summary": threadSummary, "typing-indicator": typingIndicator } as const;
