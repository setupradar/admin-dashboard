// StrategyLogsPage.tsx
import React, { useState } from "react";
import { Download, Filter, Eye, RefreshCw, Clock, TrendingUp, ArrowUpDown } from "lucide-react";
import PageLayout from "../layout/PageLayout";

type SignalLog = {
  time: string;
  strategyName: string;
  market: string;
  timeframe: string;
  session: string;
  outcome: "WIN" | "LOSS";
  profitLoss: string;
};

const mockLogs: SignalLog[] = [
  { time: "2024-05-24 14:22:01", strategyName: "Neural Momentum V4", market: "BTC/USDT", timeframe: "5m", session: "London", outcome: "WIN", profitLoss: "+1.42%" },
  { time: "2024-05-24 13:45:12", strategyName: "Liquidity Grab AI", market: "ETH/USDT", timeframe: "1h", session: "London", outcome: "LOSS", profitLoss: "-0.85%" },
  { time: "2024-05-24 12:10:55", strategyName: "Scalp King Pro", market: "SOL/USDT", timeframe: "1m", session: "Asia", outcome: "WIN", profitLoss: "+0.32%" },
  { time: "2024-05-24 10:05:33", strategyName: "Neural Momentum V4", market: "BTC/USDT", timeframe: "15m", session: "Asia", outcome: "WIN", profitLoss: "+2.10%" },
  { time: "2024-05-24 09:30:00", strategyName: "Volume Delta Bot", market: "PEPE/USDT", timeframe: "5m", session: "Asia", outcome: "LOSS", profitLoss: "-1.20%" },
  { time: "2024-05-24 08:15:21", strategyName: "Liquidity Grab AI", market: "BTC/USDT", timeframe: "4h", session: "New York", outcome: "WIN", profitLoss: "+4.55%" },
  { time: "2024-05-24 07:44:09", strategyName: "Neural Momentum V4", market: "LINK/USDT", timeframe: "1h", session: "New York", outcome: "WIN", profitLoss: "+1.12%" },
  { time: "2024-05-24 06:12:50", strategyName: "Scalp King Pro", market: "ETH/USDT", timeframe: "5m", session: "New York", outcome: "LOSS", profitLoss: "-0.40%" },
  { time: "2024-05-24 05:00:11", strategyName: "Neural Momentum V4", market: "BTC/USDT", timeframe: "5m", session: "Asia", outcome: "WIN", profitLoss: "+0.95%" },
  { time: "2024-05-24 04:15:22", strategyName: "Volatility Breakout", market: "AVAX/USDT", timeframe: "15m", session: "Asia", outcome: "LOSS", profitLoss: "-2.30%" },
];

const StrategyLogsPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [marketFilter, setMarketFilter] = useState("All");
  const [sessionFilter, setSessionFilter] = useState("All");

  const filteredLogs = mockLogs.filter((log) => {
    const matchesSearch = log.strategyName.toLowerCase().includes(search.toLowerCase()) || log.market.toLowerCase().includes(search.toLowerCase());
    const matchesMarket = marketFilter === "All" || log.market === marketFilter;
    const matchesSession = sessionFilter === "All" || log.session === sessionFilter;
    return matchesSearch && matchesMarket && matchesSession;
  });

  return (
    <PageLayout>
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { 
              label: "TOTAL SIGNALS (24H)", 
              value: "142", 
              growth: "+12%", 
              icon: <Clock />,
              growthColor: "text-emerald-400"
            },
            { 
              label: "AVG. WIN RATE", 
              value: "68.4%", 
              growth: "+2.1%",  
              icon: <Clock />,
              growthColor: "text-blue-400"
            },
            { 
              label: "PROFIT CONTRIBUTION", 
              value: "+4.82%", 
              growth: "Stable%",  
              icon: <ArrowUpDown />,
              growthColor: "text-[#00f680]"
            },
            { 
              label: "ACTIVE SESSIONS", 
              value: "London", 
              growth: "High Vol",  
              icon: <Clock />,
              growthColor: "text-red-400"
            },
          ].map((card, i) => (
            <div
              key={i}
              className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6"
            >
              {/* Top Section */}
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-[#E2E2E1]">{card.label}</p>
                  <h2 className="text-xl font-semibold ">{card.value}<sub className="pl-2">{card.growth}</sub></h2>
                </div>

                <div className="p-2">
                  <div className="flex justify-center items-center w-10 h-10 text-white bg-[#E2E2E1]/30 rounded-lg shadow">
                    {card.icon}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-[#141414] p-4 rounded-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <input
            type="text"
            placeholder="Search strategy or market..."
            className="p-2 rounded-md bg-[#292B2980] border border-[#E2E2E1]/10 text-white flex-1"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="flex gap-2">
            <select className="p-2 rounded-md bg-[#292B2980] text-white" value={marketFilter} onChange={(e) => setMarketFilter(e.target.value)}>
              <option value="All">Market: All</option>
              <option value="BTC/USDT">BTC/USDT</option>
              <option value="ETH/USDT">ETH/USDT</option>
              <option value="SOL/USDT">SOL/USDT</option>
              <option value="PEPE/USDT">PEPE/USDT</option>
              <option value="LINK/USDT">LINK/USDT</option>
              <option value="AVAX/USDT">AVAX/USDT</option>
            </select>
            <select className="p-2 rounded-md bg-[#292B2980] text-white" value={sessionFilter} onChange={(e) => setSessionFilter(e.target.value)}>
              <option value="All">Session: All</option>
              <option value="London">London</option>
              <option value="Asia">Asia</option>
              <option value="New York">New York</option>
            </select>
            <button className="p-2 bg-[#292B2980] rounded-md hover:bg-gray-600"><RefreshCw size={18} /></button>
            <button className="p-2 bg-[#292B2980] rounded-md hover:bg-gray-600"><Download size={18} /></button>
          </div>
        </div>

        <div className="bg-[#292B2980] p-4 rounded-lg overflow-x-auto">
          <table className="min-w-full divide-y divide-[#E2E2E1]/10">
            <thead className="bg-[#292B2980]">
              <tr>
                <th className="px-4 py-2 text-left text-gray-400">TIME</th>
                <th className="px-4 py-2 text-left text-gray-400">STRATEGY NAME</th>
                <th className="px-4 py-2 text-left text-gray-400">MARKET</th>
                <th className="px-4 py-2 text-left text-gray-400">TIMEFRAME</th>
                <th className="px-4 py-2 text-left text-gray-400">SESSION</th>
                <th className="px-4 py-2 text-left text-gray-400">OUTCOME</th>
                <th className="px-4 py-2 text-left text-gray-400">PROFIT/LOSS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E2E1]/10">
              {filteredLogs.map((log, idx) => (
                <tr key={idx} className="hover:bg-gray-700">
                  <td className="px-4 py-2">{log.time}</td>
                  <td className="px-4 py-2">{log.strategyName}</td>
                  <td className="px-4 py-2">{log.market}</td>
                  <td className="px-4 py-2">{log.timeframe}</td>
                  <td className="px-4 py-2">{log.session}</td>
                  <td className={`px-4 py-2 font-bold ${log.outcome === "WIN" ? "text-green-500" : "text-red-500"}`}>{log.outcome}</td>
                  <td className={`px-4 py-2 font-bold ${log.outcome === "WIN" ? "text-green-500" : "text-red-500"}`}>{log.profitLoss}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between mt-4 text-gray-400">
            <p>Showing 1 to {filteredLogs.length} of {mockLogs.length} entries</p>
            <div className="flex gap-2">
              <button className="px-3 py-1 bg-[#292B2980] rounded hover:bg-gray-600">Previous</button>
              <button className="px-3 py-1 bg-[#292B2980] rounded hover:bg-gray-600">Next</button>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default StrategyLogsPage;