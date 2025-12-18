import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";

export type ChartSeries = {
  key: string;
  label?: string;
  type?: "bar" | "line";
  /** When bar: whether to stack; use same stackId to stack multiple bars */
  stackId?: string;
  stroke?: string;
  strokeWidth?: number; 
};

export type InventoryChartProps = {
  /** Data array, e.g. [{label: 'Jan', value: 20}] */
  data: Record<string, any>[];
  /** Key for the x-axis (e.g., 'month', 'label') */
  xKey?: string;
  /** One or more series to draw (not required for pie) */
  series?: ChartSeries[];
  /** Chart height (px) */
  height?: number;
  /** Optional y-axis label (shown below the chart) */
  yAxisLabel?: string;
  /** Show grid (for bar/line) */
  grid?: boolean;
  /** Show legend */
  legend?: boolean;
  /** Prefer line chart */
  preferLine?: boolean;
  /** Domain config for Y-Axis */
  yDomain?: [number | "auto" | "dataMin", number | "auto" | "dataMax"];
  /** Custom margin */
  margin?: { top?: number; right?: number; bottom?: number; left?: number };
  /** Chart type override — bar, line, or pie */
  type?: "bar" | "line" | "pie";
};

const InventoryChart: React.FC<InventoryChartProps> = ({
  data,
  xKey = "name",
  series = [{ key: "value", label: "Value" }],
  height = 260,
  yAxisLabel,
  grid = true,
  legend = false,
  preferLine = false,
  yDomain = ["auto", "auto"],
  margin = { top: 10, right: 10, bottom: 0, left: 0 },
  type,
}) => {
  const allLine = series.every((s) => (s.type ?? "bar") === "line");
  const useLineChart = preferLine || allLine || type === "line";
  const usePieChart = type === "pie";

  const colors = [
    "#0f766e", // dark teal
    "#6fb24c", // light green
    "#3b82f6", // blue
    "#f59e0b", // amber
    "#ef4444", // red
    "#a855f7", // purple
  ];

  const labelFor = (s: ChartSeries, i: number) => s.label ?? series[i].key;

  return (
    <div className="w-full" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {usePieChart ? (
          <PieChart>
            <Tooltip />
            {legend && <Legend />}
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius="100%"
              innerRadius="65%"
              paddingAngle={2}
              stroke="#fff"
              strokeWidth={2}
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={colors[index % colors.length]}
                />
              ))}
            </Pie>
          </PieChart>
        ) : useLineChart ? (
          <LineChart data={data} margin={margin}>
            {grid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis dataKey={xKey} />
            <YAxis domain={yDomain} />
            <Tooltip />
            {legend && <Legend />}
            {series.map((s, i) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={labelFor(s, i)}
                stroke={colors[i % colors.length]}
                dot={false}
              />
            ))}
          </LineChart>
        ) : (
          <BarChart data={data} margin={margin} barGap={0} barCategoryGap="15%">
            {grid && <CartesianGrid strokeDasharray="3 3" />}
            <XAxis dataKey={xKey} />
            <YAxis domain={yDomain} />
            <Tooltip />
            {legend && <Legend />}
            {series.map((s, i) =>
              s.type === "line" ? (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={labelFor(s, i)}
                  stroke={colors[i % colors.length]}
                  dot={false}
                  yAxisId={0}
                />
              ) : (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={labelFor(s, i)}
                  fill={colors[i % colors.length]}
                  stackId={s.stackId}
                />
              )
            )}
          </BarChart>
        )}
      </ResponsiveContainer>

      {yAxisLabel ? (
        <div className="mt-1 text-xs text-gray-500 text-center">
          {yAxisLabel}
        </div>
      ) : null}
    </div>
  );
};

export default InventoryChart;









// import React from "react";
// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   Tooltip,
//   Legend,
//   CartesianGrid,
// } from "recharts";

// export type ChartSeries = {
//   key: string;
//   label?: string;
//   type?: "bar" | "line";
//   /** When bar: whether to stack; use same stackId to stack multiple bars */
//   stackId?: string;
//   stroke?: string;
// };

// export type InventoryChartProps = {
//   /** Data array, e.g. [{label: 'Jan', value: 20}] */
//   data: Record<string, any>[];
//   /** Key for the x-axis (e.g., 'month', 'label') */
//   xKey: string;
//   /** One or more series to draw */
//   series: ChartSeries[];
//   /** Chart height (px) */
//   height?: number;
//   /** Optional y-axis label (shown on hover/tooltip only visually; axis label not drawn) */
//   yAxisLabel?: string;
//   /** Show grid */
//   grid?: boolean;
//   /** Show legend */
//   legend?: boolean;
//   /** If true, uses a LineChart when all series are line; else defaults to BarChart mixed */
//   preferLine?: boolean;
//   /** Domain config for Y-Axis */
//   yDomain?: [number | "auto" | "dataMin", number | "auto" | "dataMax"];
//   /** Custom margin */
//   margin?: { top?: number; right?: number; bottom?: number; left?: number };
// };

// const InventoryChart: React.FC<InventoryChartProps> = ({
//   data,
//   xKey,
//   series,
//   height = 260,
//   yAxisLabel,
//   grid = true,
//   legend = false,
//   preferLine = false,
//   yDomain = ["auto", "auto"],
//   margin = { top: 10, right: 10, bottom: 0, left: 0 },
// }) => {
//   const allLine = series.every((s) => (s.type ?? "bar") === "line");
//   const useLineChart = preferLine || allLine;

//   const colors = [
//     "#0f766e", 
//     "#6fb24c", 
//     "#3b82f6", 
//     "#f59e0b", 
//     "#ef4444", 
//     "#a855f7", 
//   ];

//   const labelFor = (s: ChartSeries, i: number) => s.label ?? series[i].key;

//   return (
//     <div className="w-full" style={{ height }}>
//       <ResponsiveContainer width="100%" height="100%">
//         {useLineChart ? (
//           <LineChart data={data} margin={margin}>
//             {grid && <CartesianGrid strokeDasharray="3 3" />}
//             <XAxis dataKey={xKey} />
//             <YAxis domain={yDomain} />
//             <Tooltip />
//             {legend && <Legend />}
//             {series.map((s, i) => (
//               <Line
//                 key={s.key}
//                 type="monotone"
//                 dataKey={s.key}
//                 name={labelFor(s, i)}
//                 stroke={colors[i % colors.length]}
//                 dot={false}
//               />
//             ))}
//           </LineChart>
//         ) : (
//           <BarChart data={data} margin={margin} barGap={0} barCategoryGap="15%">
//             {grid && <CartesianGrid strokeDasharray="3 3" />}
//             <XAxis dataKey={xKey} />
//             <YAxis domain={yDomain} />
//             <Tooltip />
//             {legend && <Legend />}
//             {series.map((s, i) =>
//               s.type === "line" ? (
//                 <Line
//                   key={s.key}
//                   type="monotone"
//                   dataKey={s.key}
//                   name={labelFor(s, i)}
//                   stroke={colors[i % colors.length]}
//                   dot={false}
//                   yAxisId={0}
//                 />
//               ) : (
//                 <Bar
//                   key={s.key}
//                   dataKey={s.key}
//                   name={labelFor(s, i)}
//                   fill={colors[i % colors.length]}
//                   stackId={s.stackId}
//                 />
//               )
//             )}
//           </BarChart>
//         )}
//       </ResponsiveContainer>
//       {yAxisLabel ? (
//         <div className="mt-1 text-xs text-gray-500">{yAxisLabel}</div>
//       ) : null}
//     </div>
//   );
// };

// export default InventoryChart;
