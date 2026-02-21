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
  stackId?: string;
  stroke?: string;
  strokeWidth?: number; 
};

export type InventoryChartProps = {
  data: Record<string, any>[];
  xKey?: string;
  series?: ChartSeries[];
  height?: number;
  yAxisLabel?: string;
  grid?: boolean;
  legend?: boolean;
  preferLine?: boolean;
  yDomain?: [number | "auto" | "dataMin", number | "auto" | "dataMax"];
  margin?: { top?: number; right?: number; bottom?: number; left?: number };
  type?: "bar" | "line" | "pie";
};

export const colors = [
    "#0f766e", 
    "#6fb24c",
    "#3b82f6",
    "#f59e0b", 
    "#ef4444", 
    "#a855f7", 
  ];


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


  const labelFor = (s: ChartSeries, i: number) => s.label ?? series[i].key;

  return (
    <div className="w-full relative" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {usePieChart ? (
          <PieChart>
            {/* <Tooltip /> */}
            <Tooltip
              formatter={(value: any, _name: any, props: any) => {
                const users = props?.payload?.user;
                return [`${value}% (${users} users)`, "Distribution"];
              }}
            />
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
      
      { yAxisLabel ? (
        <div 
        className="absolute left-10 top-1/2 transform -translate-y-1/2 -translate-x-8"
        style={{ writingMode: 'vertical-rl', transformOrigin: 'center' }}
      >
        <div className="text-xs text-gray-500 font-medium rotate-180">
            {yAxisLabel}
        </div>
      </div>
      ) : null}
      

    </div>
  );
};

export default InventoryChart;