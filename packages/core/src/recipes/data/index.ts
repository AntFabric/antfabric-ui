// Recipes for the data components: one file per component, listed here.
import { goalRings } from "./goal-rings";
import { metricTabs } from "./metric-tabs";
import { periodCompare } from "./period-compare";

export const data = { "goal-rings": goalRings, "metric-tabs": metricTabs, "period-compare": periodCompare } as const;
