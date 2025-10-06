import React, { useState } from "react";
import { ChevronDown, Calendar } from "lucide-react";
import { TabButton } from "../components/TabButton";
import { StatCard } from "../components/StatCard";
import { ProgressRow } from "../components/ProgessRow";
import InventoryChart, { type ChartSeries } from "../Charts/InventoryChart";
import PageLayout from "../layout/PageLayout";


const months = [
  "Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec",
];

const populationDynamics = months.map((m, i) => ({
  month: m,
  births: [40, 15, 10, 45, 20, 5, 10, 40, 18, 8, 25, 12][i],
  acquisitions: [12, 6, 4, 10, 8, 3, 5, 9, 7, 5, 10, 6][i],
  sales: [6, 4, 8, 12, 6, 4, 3, 5, 6, 4, 5, 3][i],
  deaths: [2, 1, 2, 3, 2, 1, 1, 2, 2, 1, 2, 1][i],
}));

const healthIndicator = months.map((m, i) => ({
  month: m,
  score: [18, 30, 10, 45, 22, 28, 8, 40, 36, 14, 12, 10][i],
}));

type TabKey = "Executive" | "Trends" | "Contributing" | "Rural";


const Report: React.FC = () => {
//   const [tab, setTab] = useState<TabKey>("Executive");
  const [activeTab, setActiveTab] =useState<TabKey>("Executive");
  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeLabel, setRangeLabel] = useState("12 months");

  return (
    <PageLayout>
        <div className="min-h-screen bg-[#F6FBF5] px-6 py-6">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
            <div>
            <h1 className="text-2xl font-semibold text-[#111827]">
                Farm performance
            </h1>
            <p className="text-gray-600">
                Integrated performance overview and key strategic insights for your
                farm.
            </p>
            </div>

            {/* Range selector */}
            <div className="relative">
            <button
                onClick={() => setRangeOpen((v) => !v)}
                className="flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm"
            >
                <Calendar size={16} className="text-gray-600" />
                {rangeLabel}
                <ChevronDown size={16} className="text-gray-600" />
            </button>
            {rangeOpen && (
                <div className="absolute right-0 mt-2 w-40 rounded-md border border-gray-200 bg-white shadow">
                {["3 months", "6 months", "12 months"].map((opt) => (
                    <button
                    key={opt}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50"
                    onClick={() => {
                        setRangeLabel(opt);
                        setRangeOpen(false);
                    }}
                    >
                    {opt}
                    </button>
                ))}
                </div>
            )}
            </div>
        </div>

        {/* Tabs */}
            <div className="mt-5 mb-6 flex gap-8 border-b border-[#E6E6E6] overflow-x-auto whitespace-nowrap content-wrapper">
                {(["Executive", "Trends", "Contributing", "Rural"] as TabKey[]).map((index) => (
                <button
                    key={index}
                    onClick={() => setActiveTab(index)}
                    className={`relative -mb-px pb-3 text-sm ${
                    activeTab === index
                        ? "text-[#0f3b37] font-medium after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-[#0f3b37]"
                        : "text-gray-600 hover:text-gray-800"
                    }`}
                >
                    {index === "Executive" && "Executive summary"}
                    {index === "Trends" && "Performance trends"}
                    {index === "Contributing" && "Top contributing factor"}
                    {index === "Rural" && "Rural management summary"}
                </button>
                ))}
            </div>

        {/* Executive summary */}
        {activeTab === "Executive" && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <StatCard
                title="Overall farm profitability"
                value="NGN 850,000"
                caption="Net profit for the period."
            />
            <StatCard
                title="Total livestock population"
                value="245"
                caption="40 animal added at end of period"
            />
            <StatCard
                title="Overall health index"
                value="85%"
                caption="Health score for the period."
            />
            <StatCard
                title="Total production output"
                value="500kg"
                caption="Combined yield for the period."
            />
            </div>
        )}

        {/* Performance trends */}
        {activeTab === "Trends" && (
            <div className="space-y-6">
            {/* Chart 1: Livestock population dynamics (stacked bars) */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-3 text-sm font-medium text-gray-800">
                Livestock population dynamics
                </div>
                <InventoryChart
                    data={populationDynamics}
                    xKey="month"
                    series={
                        [
                        { key: "births", label: "New births" },
                        { key: "acquisitions", label: "Acquisitions" },
                        { key: "sales", label: "Sales"},
                        { key: "deaths", label: "Deaths"},
                        ] as ChartSeries[]
                    }
                    height={280}
                    legend
                    grid
                    yAxisLabel="Number of animals"
                />
                <div className="mt-2 text-center text-xs text-gray-500">
                Time (months)
                </div>
            </div>

            {/* Chart 2: Key health indicator (line or bar) */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-3 text-sm font-medium text-gray-800">
                Key health indicator
                </div>
                <InventoryChart
                    data={healthIndicator}
                    xKey="month"
                    series={[{ key: "score", label: "Percentage", type: "bar", stackId: "b" }]}
                    height={260}
                    grid
                    legend={false}
                />
                <div className="mt-2 text-center text-xs text-gray-500">
                Time (months)
                </div>
            </div>

            {/* Bars: Production yield trend */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-3 text-sm font-medium text-gray-800">
                Production yield trend
                </div>
                <ProgressRow label="Milk production" percent={70} />
                <ProgressRow
                label="Total meat production"
                percent={30}
                barClass="bg-[#537F3D]"
                />
            </div>
            </div>
        )}

        {/* Top contributing factor */}
        {activeTab === "Contributing" && (
            <div className="space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-1 flex items-center justify-between text-sm font-medium text-gray-800">
                <span>Expenses Categories</span>
                <span className="text-xs font-normal text-gray-500">
                    Total amount spent: <b>NGN 420,000</b>
                </span>
                </div>
                <ProgressRow label="Feed" percent={48} />
                <ProgressRow
                label="Veterinary"
                percent={36}
                barClass="bg-[#537F3D]"
                />
                <ProgressRow label="Infrastructure" percent={4} barClass="bg-[#D4A71C]" />
                <ProgressRow label="Labor" percent={6} barClass="bg-[#8B1E21]" />
                <ProgressRow label="Transport" percent={6} barClass="bg-[#30492B]" />
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-1 flex items-center justify-between text-sm font-medium text-gray-800">
                <span>Most common diseases</span>
                <span className="text-xs font-normal text-gray-500">
                    Total reported cases: <b>2,168 cases</b>
                </span>
                </div>
                <ProgressRow label="Mastitis" percent={44} />
                <ProgressRow label="Foot rot" percent={14} barClass="bg-[#537F3D]" />
                <ProgressRow label="Pneumonia" percent={16} barClass="bg-[#D4A71C]" />
                <ProgressRow
                label="Bovine viral diarrhea"
                percent={24}
                barClass="bg-[#8B1E21]"
                />
            </div>
            </div>
        )}

        {/* Rural management summary (placeholder styling to match set) */}
        {activeTab === "Rural" && (
            <div className="rounded-xl border border-gray-200 bg-white p-8">
            <div className="text-sm text-gray-700">
                Coming soon...
            </div>
            </div>
        )}
        </div>
    </PageLayout>
  );
};

export default Report;
