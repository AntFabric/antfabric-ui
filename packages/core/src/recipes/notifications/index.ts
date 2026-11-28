// Recipes for the notifications components: one file per component, listed here.
import { inAppBanner } from "./in-app-banner";
import { notificationItem } from "./notification-item";
import { osNotification } from "./os-notification";
import { trayMenu } from "./tray-menu";

export const notifications = { "in-app-banner": inAppBanner, "notification-item": notificationItem, "os-notification": osNotification, "tray-menu": trayMenu } as const;
