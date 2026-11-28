// Recipes for the data components: one file per component, listed here.
import { gaugeChart } from "./gauge-chart";
import { goalRings } from "./goal-rings";
import { kpiCard } from "./kpi-card";
import { metricTabs } from "./metric-tabs";
import { periodCompare } from "./period-compare";
import { statTile } from "./stat-tile";

export const data = { "gauge-chart": gaugeChart, "goal-rings": goalRings, "kpi-card": kpiCard, "metric-tabs": metricTabs, "period-compare": periodCompare, "stat-tile": statTile } as const;
