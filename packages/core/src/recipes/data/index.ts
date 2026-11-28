// Recipes for the data components: one file per component, listed here.
import { metricTabs } from "./metric-tabs";
import { periodCompare } from "./period-compare";

export const data = { "metric-tabs": metricTabs, "period-compare": periodCompare } as const;
