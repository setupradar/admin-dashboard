import React, { useState } from "react";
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
  const [filterBy, setFilterBy] = useState("Most logged wins");

  // Sample data for the table
  const strategiesData = [
    {
      name: "TrendMaster Pro v2",
      loggedWins: 8421,
      loggedLosses: 3920,
      avgWinRate: "68.2%",
      acceptedSetup: 1240,
      rejectedSetup: 580,
      numberOfUsers: 342,
      activity: "High",
      winRate: "68.2%",
    },
    {
      name: "Neural-Grid Alpha",
      loggedWins: 12402,
      loggedLosses: 4310,
      avgWinRate: "74.2%",
      acceptedSetup: 2100,
      rejectedSetup: 720,
      numberOfUsers: 521,
      activity: "Medium",
      winRate: "74.2%",
    },
    {
      name: "Gold-Rush HFT",
      loggedWins: 5620,
      loggedLosses: 3520,
      avgWinRate: "61.5%",
      acceptedSetup: 890,
      rejectedSetup: 410,
      numberOfUsers: 189,
      activity: "High",
      winRate: "61.5%",
    },
    {
      name: "Index-Flow v4",
      loggedWins: 3840,
      loggedLosses: 2580,
      avgWinRate: "59.8%",
      acceptedSetup: 670,
      rejectedSetup: 520,
      numberOfUsers: 156,
      activity: "Low",
      winRate: "59.8%",
    },
    {
      name: "Mean Reversion",
      loggedWins: 2910,
      loggedLosses: 2670,
      avgWinRate: "52.1%",
      acceptedSetup: 430,
      rejectedSetup: 390,
      numberOfUsers: 98,
      activity: "Medium",
      winRate: "52.1%",
    },
  ];

  // Sort data based on filter
  const sortedStrategies = [...strategiesData].sort((a, b) => {
    if (filterBy === "Most logged wins") {
      return b.loggedWins - a.loggedWins;
    } else {
      return b.loggedLosses - a.loggedLosses;
    }
  });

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

            <button className="flex items-center gap-3 text-black bg-[#00f680] hover:bg-green-600 px-4 py-2 rounded-lg text-sm font-semibold">
              <ArrowUpRight className="w-5 h-5 text-black"/>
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
            title="Highest Logged Win"
            numberTakenDown="356"
            name="Neural-Grid Alpha"
            value="74.2%"
            label="Win"
            positive
          />

          <MetricCard
            title="Highest Logged Loss"
            name="Volatile Breakout"
            numberTakenDown="256"
            value="58.1%"
            label="Loss"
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

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-400">Filter By:</span>
              <select
                value={filterBy}
                onChange={(e) => setFilterBy(e.target.value)}
                className="bg-[#1C1F1C] border border-[#E2E2E1]/20 text-white text-sm rounded-md px-3 py-2 focus:outline-none focus:border-[#00F680]"
              >
                <option value="Most logged wins">Most logged wins</option>
                <option value="Most logged losses">Most logged losses</option>
              </select>
            </div>
          </div>

          <table className="w-full text-left text-sm">
            <thead className="text-gray-400 border-b border-[#E2E2E1]/10">
              <tr>
                <th className="py-3">Strategy Name</th>
                <th>Logged Wins</th>
                <th>Logged Loss</th>
                <th>Avg. Win Rate</th>
                <th>Accepted setup</th>
                <th>Rejected setup</th>
                <th>Number of users</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E2E2E1]/10">
              {sortedStrategies.map((strategy, index) => (
                <tr key={index} className="hover:bg-[#0f172a] transition">
                  <td className="py-3 font-medium">{strategy.name}</td>
                  <td>{strategy.loggedWins.toLocaleString()}</td>
                  <td>{strategy.loggedLosses.toLocaleString()}</td>
                  <td className="text-green-400 font-semibold">{strategy.avgWinRate}</td>
                  <td>{strategy.acceptedSetup.toLocaleString()}</td>
                  <td>{strategy.rejectedSetup.toLocaleString()}</td>
                  <td>{strategy.numberOfUsers}</td>
                </tr>
              ))}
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
  numberTakenDown,
}: any) => {
  // Check if this is a Highest Logged Win or Highest Logged Loss card
  const isHighestLoggedCard = title === "Highest Logged Win" || title === "Highest Logged Loss";
  
  return (
    <div className="bg-[#141414] p-5 rounded-xl">
      <p className="text-xs text-gray-400 mb-1">{title}</p>
      <p className="font-semibold">{name}</p>

      <div className="mt-3">
        {isHighestLoggedCard && numberTakenDown ? (
          <>
            <p
              className={`text-2xl font-bold ${
                positive
                  ? "text-green-400"
                  : negative
                  ? "text-red-400"
                  : "text-white"
              }`}
            >
              {numberTakenDown} <span className="text-lg font-normal text-gray-400">({value})</span>
            </p>
            <p className="text-xs text-gray-400 uppercase mt-1">{label}</p>
          </>
        ) : (
          <>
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
            <p className="text-xs text-gray-400 uppercase mt-1">{label}</p>
          </>
        )}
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