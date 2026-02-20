import React from "react";
import PageLayout from "../layout/PageLayout";
import InventoryChart, { colors } from "../Charts/InventoryChart";
import { ArrowUp, ArrowUpRight, Filter } from "lucide-react";


const performanceData = [
  { market: "Forex", wins: 350, losses: 150 },
  { market: "Crypto", wins: 800, losses: 300 },
  { market: "Indices", wins: 180, losses: 70 },
  { market: "Commodities", wins: 140, losses: 40 },
];

const performanceSeries = [
  { key: "wins", label: "Wins", type: "bar", stackId: "total" },
  { key: "losses", label: "Losses", type: "bar", stackId: "total" },
];

const platformHealthData = [
  { name: "Wins", value: 71.9 },
  { name: "Losses", value: 28.1 },
];

const strategySeries = [
  { key: "wins", label: "Wins" },
  { key: "losses", label: "Losses" },
];

const platformHealthSeries = [
  { key: "uptime", label: "Uptime" },
  { key: "downtime", label: "Downtime" },
];

const StrategyInsightPage = () => {
  return (
    <PageLayout>
      <div className="bg-[#050505] min-h-screen text-white p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-2xl font-semibold">
              Performance Overview
            </h3>
            <p className="text-sm text-gray-400">
              Comprehensive breakdown of algorithmic efficiency across all markets.
            </p>
          </div>

          <div className="flex gap-3">
            <button className="flex items-center gap-3 bg-transparent border border-slate-600 px-4 py-2 rounded-full text-sm">
              <Filter className="w-5 h-5 text-white"/>
              Last 30 Days
            </button>

            <button className="flex items-center gap-3 bg-[#00f680] hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold">
              <ArrowUpRight className="w-5 h-5 text-white"/>
              Export Report
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">

          <MetricCard
            title="Most Used Strategy"
            name="TrendMaster Pro v2"
            value="12,402"
            label="Executions"
            positive
          />

          <MetricCard
            title="Least Used Strategy"
            name="Mean Reversion Scalper"
            value="842"
            label="Executions"
          />

          <MetricCard
            title="Highest Win Rate"
            name="Neural-Grid Alpha"
            value="74.2%"
            label="Win %"
            positive
          />

          <MetricCard
            title="Highest Loss Ratio"
            name="Volatile Breakout"
            value="58.1%"
            label="Loss %"
            negative
          />

          <MetricCard
            title="Most Accepted Setups"
            name="TrendMaster Pro v2"
            value="8,921"
            label="Setups"
            positive
          />

          <MetricCard
            title="Most Rejected Setups"
            name="Volatile Breakout"
            value="3,410"
            label="Rejections"
            negative
          />
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 bg-[#141414] rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-1">
              Strategy Performance by Market
            </h2>
            <p className="text-sm text-gray-400 mb-6">
              Volume of wins vs losses across primary trading sectors
            </p>

            <InventoryChart
              data={performanceData}
              xKey="market"
              series={[
                  { key: "wins", label: "Wins", type: "bar", stackId: "total" },
                  { key: "losses", label: "Losses", type: "bar", stackId: "total" },
              ]}
              height={300}
              grid
              legend={false}
              yDomain={[0, "auto"]}
            />
            <div className="mt-4 flex justify-center gap-6 text-sm text-slate-300">
              {strategySeries.map((item, index) => (
                <div key={item.key} className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: colors[index] }}
                  />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

         
          <div className="bg-[#141414] rounded-xl p-6">
            <h2 className="text-lg font-semibold mb-1">
              Global Platform Health
            </h2>
            <p className="text-sm text-gray-400 mb-6">
              Aggregate win/loss ratio for all strategies
            </p>

            <InventoryChart
              type="pie"
              data={platformHealthData}
              height={220}
              legend={false}
            />

            <div className="mt-4 flex justify-center gap-6 text-sm text-slate-300">
              {platformHealthData.map((item, index) => (
                <div key={item.name} className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: colors[index] }}
                  />
                  <span>{item.name}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 space-y-3">
              <HealthStat
                label="Win Percentage"
                value="71.9%"
                positive
              />
              <HealthStat
                label="Loss Percentage"
                value="28.1%"
                negative
              />
            </div>
          </div>
        </div>

        <div className="bg-[#141414] rounded-xl p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">
              Active Algorithm Standouts
            </h2>

            <button className="text-green-400 text-sm hover:underline">
              View All Logs
            </button>
          </div>

          <table className="w-full text-left text-sm">
            <thead className="text-gray-400 border-b border-[#E2E2E1]/10">
              <tr>
                <th className="py-3">Strategy Name</th>
                <th>Current Session</th>
                <th>Market</th>
                <th>Avg. Win Rate</th>
                <th>Activity</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E2E1]/10">
              <TableRow
                name="TrendMaster Pro v2"
                session="London"
                market="EUR/USD"
                winRate="68.2%"
                activity="High"
              />
              <TableRow
                name="Neural-Grid Alpha"
                session="New York"
                market="BTC/USDT"
                winRate="74.2%"
                activity="Medium"
              />
              <TableRow
                name="Gold-Rush HFT"
                session="Asian"
                market="XAU/USD"
                winRate="61.5%"
                activity="High"
              />
              <TableRow
                name="Index-Flow v4"
                session="London"
                market="US30"
                winRate="59.8%"
                activity="Low"
              />
              <TableRow
                name="Mean Reversion"
                session="All"
                market="Various"
                winRate="52.1%"
                activity="Medium"
              />
            </tbody>
          </table>
        </div>
      </div>
    </PageLayout>
  );
};

export default StrategyInsightPage;



export const MetricCard = ({
  title,
  name,
  value,
  label,
  positive,
  negative,
}: any) => {
  return (
    <div className="bg-[#141414] p-5 rounded-xl">
      <p className="text-xs text-gray-400 mb-1">{title}</p>
      <p className="font-semibold">{name}</p>

      <div className="mt-3">
        <p
          className={`text-2xl font-bold ${
            positive
              ? "text-green-400"
              : negative
              ? "text-red-400"
              : "text-white"
          }`}
        >
          {value}
        </p>
        <p className="text-xs text-gray-400 uppercase">{label}</p>
      </div>
    </div>
  );
};

export const HealthStat = ({ label, value, positive, negative }: any) => (
  <div className="flex justify-between bg-transparent p-3 rounded-lg border border-[#E2E2E1]/10">
    <span className="text-sm">{label}</span>
    <span
      className={`font-semibold ${
        positive
          ? "text-green-400"
          : negative
          ? "text-red-400"
          : "text-white"
      }`}
    >
      {value}
    </span>
  </div>
);

const TableRow = ({
  name,
  session,
  market,
  winRate,
  activity,
}: any) => (
  <tr className="hover:bg-[#0f172a] transition">
    <td className="py-3 font-medium">{name}</td>
    <td>{session}</td>
    <td>{market}</td>
    <td className="text-green-400 font-semibold">{winRate}</td>
    <td>
      <span
        className={`px-2 py-1 rounded-full text-xs ${
          activity === "High"
            ? "bg-green-500/20 text-green-400"
            : activity === "Medium"
            ? "bg-yellow-500/20 text-yellow-400"
            : "bg-red-500/20 text-red-400"
        }`}
      >
        {activity}
      </span>
    </td>
  </tr>
);