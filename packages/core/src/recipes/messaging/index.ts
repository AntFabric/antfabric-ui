// Recipes for the messaging components: one file per component, listed here.
import { composer } from "./composer";
import { message } from "./message";
import { messageActions } from "./message-actions";
import { messageDivider } from "./message-divider";
import { reactionPill } from "./reaction-pill";

export const messaging = { composer, message, "message-actions": messageActions, "message-divider": messageDivider, "reaction-pill": reactionPill } as const;
