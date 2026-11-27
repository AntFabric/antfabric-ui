// Recipes for the display components: one file per component, listed here.
import { avatar } from "./avatar";
import { avatarStack } from "./avatar-stack";
import { listItem } from "./list-item";
import { tag } from "./tag";

export const display = { avatar, "avatar-stack": avatarStack, "list-item": listItem, tag } as const;
