// Recipes for the data components: one file per component, listed here.
import { delta } from "./delta";
import { gaugeChart } from "./gauge-chart";
import { goalRings } from "./goal-rings";
import { kpiCard } from "./kpi-card";
import { meter } from "./meter";
import { metricTabs } from "./metric-tabs";
import { metricValue } from "./metric-value";
import { periodCompare } from "./period-compare";
import { progressRing } from "./progress-ring";
import { sparkBars } from "./spark-bars";
import { sparkline } from "./sparkline";
import { statTile } from "./stat-tile";

export const data = { delta, "gauge-chart": gaugeChart, "goal-rings": goalRings, "kpi-card": kpiCard, meter, "metric-tabs": metricTabs, "metric-value": metricValue, "period-compare": periodCompare, "progress-ring": progressRing, "spark-bars": sparkBars, sparkline, "stat-tile": statTile } as const;
