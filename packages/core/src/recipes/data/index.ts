// Recipes for the data components: one file per component, listed here.
import { breakdown } from "./breakdown";
import { comboChart } from "./combo-chart";
import { gaugeChart } from "./gauge-chart";
import { goalRings } from "./goal-rings";
import { kpiCard } from "./kpi-card";
import { metricTabs } from "./metric-tabs";
import { pagination } from "./pagination";
import { periodCompare } from "./period-compare";
import { radarChart } from "./radar-chart";
import { statTile } from "./stat-tile";

export const data = { breakdown, "combo-chart": comboChart, "gauge-chart": gaugeChart, "goal-rings": goalRings, "kpi-card": kpiCard, "metric-tabs": metricTabs, pagination, "period-compare": periodCompare, "radar-chart": radarChart, "stat-tile": statTile } as const;
