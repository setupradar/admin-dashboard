// StrategyLogsPage.tsx
import React, { useState, useMemo } from "react";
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

// Generate 600 mock logs
const generateMockLogs = (): SignalLog[] => {
  const strategies = [
    "Neural Momentum V4",
    "Liquidity Grab AI",
    "Scalp King Pro",
    "Volume Delta Bot",
    "Volatility Breakout",
    "TrendMaster Pro v2",
    "Mean Reversion Scalper",
    "Gold-Rush HFT",
    "Index-Flow v4",
    "Neural-Grid Alpha",
  ];
  
  const markets = [
    "BTC/USDT",
    "ETH/USDT",
    "SOL/USDT",
    "PEPE/USDT",
    "LINK/USDT",
    "AVAX/USDT",
    "XAU/USD",
    "EUR/USD",
    "GBP/USD",
    "USD/JPY",
  ];
  
  const timeframes = ["1m", "5m", "15m", "1h", "4h", "1d"];
  const sessions = ["London", "Asia", "New York"];
  const outcomes: Array<"WIN" | "LOSS"> = ["WIN", "LOSS"];
  
  const logs: SignalLog[] = [];
  
  for (let i = 0; i < 600; i++) {
    const day = 24 - Math.floor(i / 25); 
    const hour = Math.floor(Math.random() * 24);
    const minute = Math.floor(Math.random() * 60);
    const second = Math.floor(Math.random() * 60);
    
    const time = `2024-05-${day.toString().padStart(2, "0")} ${hour
      .toString()
      .padStart(2, "0")}:${minute.toString().padStart(2, "0")}:${second
      .toString()
      .padStart(2, "0")}`;
    
    const strategyName = strategies[Math.floor(Math.random() * strategies.length)];
    const market = markets[Math.floor(Math.random() * markets.length)];
    const timeframe = timeframes[Math.floor(Math.random() * timeframes.length)];
    const session = sessions[Math.floor(Math.random() * sessions.length)];
    const outcome = outcomes[Math.floor(Math.random() * outcomes.length)];
    const profitLossValue = (Math.random() * 5).toFixed(2);
    const profitLoss = outcome === "WIN" ? `+${profitLossValue}%` : `-${profitLossValue}%`;
    
    logs.push({
      time,
      strategyName,
      market,
      timeframe,
      session,
      outcome,
      profitLoss,
    });
  }
  
  // Sort by time descending (newest first)
  return logs.sort((a, b) => b.time.localeCompare(a.time));
};

const mockLogs: SignalLog[] = generateMockLogs();

const StrategyLogsPage: React.FC = () => {
  const [search, setSearch] = useState("");
  const [marketFilter, setMarketFilter] = useState("All");
  const [sessionFilter, setSessionFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [rowsPerPage] = useState(200); // Show 200 rows per page

  const filteredLogs = useMemo(() => {
    return mockLogs.filter((log) => {
      const matchesSearch = log.strategyName.toLowerCase().includes(search.toLowerCase()) || 
                           log.market.toLowerCase().includes(search.toLowerCase());
      const matchesMarket = marketFilter === "All" || log.market === marketFilter;
      const matchesSession = sessionFilter === "All" || log.session === sessionFilter;
      return matchesSearch && matchesMarket && matchesSession;
    });
  }, [search, marketFilter, sessionFilter]);

  // Reset to page 1 when filters change
  React.useEffect(() => {
    setPage(1);
  }, [search, marketFilter, sessionFilter]);

  const totalPages = Math.ceil(filteredLogs.length / rowsPerPage);
  
  const paginatedLogs = filteredLogs.slice(
    (page - 1) * rowsPerPage,
    page * rowsPerPage
  );

  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      if (page <= 3) {
        for (let i = 1; i <= 4; i++) {
          pages.push(i);
        }
        pages.push("dots");
        pages.push(totalPages);
      } else if (page >= totalPages - 2) {
        pages.push(1);
        pages.push("dots");
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        pages.push(1);
        pages.push("dots");
        pages.push(page - 1);
        pages.push(page);
        pages.push(page + 1);
        pages.push("dots");
        pages.push(totalPages);
      }
    }
    return pages;
  };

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
              <option value="XAU/USD">XAU/USD</option>
              <option value="EUR/USD">EUR/USD</option>
              <option value="GBP/USD">GBP/USD</option>
              <option value="USD/JPY">USD/JPY</option>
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
                <th className="px-4 py-2 text-left text-gray-400">WIN RATE</th>
                {/* <th className="px-4 py-2 text-left text-gray-400">PROFIT/LOSS</th> */}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E2E1]/10">
              {paginatedLogs.map((log, idx) => (
                <tr key={`${log.time}-${idx}`} className="hover:bg-gray-700">
                  <td className="px-4 py-2">{log.time}</td>
                  <td className="px-4 py-2">{log.strategyName}</td>
                  <td className="px-4 py-2">{log.market}</td>
                  <td className="px-4 py-2">{log.timeframe}</td>
                  <td className="px-4 py-2">{log.session}</td>
                  <td className={`px-4 py-2 font-bold ${log.outcome === "WIN" ? "text-green-500" : "text-red-500"}`}>{log.outcome}</td>
                  {/* <td className={`px-4 py-2 font-bold ${log.outcome === "WIN" ? "text-green-500" : "text-red-500"}`}>{log.profitLoss}</td> */}
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="flex justify-between items-center mt-4">
            <p className="text-xs text-[#A1A1AA]">
              Showing{" "}
              <span className="text-white font-semibold">
                {(page - 1) * rowsPerPage + 1}–
                {Math.min(page * rowsPerPage, filteredLogs.length)} of{" "}
                {filteredLogs.length}
              </span>{" "}
              entries
            </p>
            
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 bg-[#1C1F1C] rounded disabled:opacity-50"
              >
                Previous
              </button>

              {getPageNumbers().map((p, index) =>
                p === "dots" ? (
                  <span key={index} className="px-3 py-1 text-white">
                    ...
                  </span>
                ) : (
                  <button
                    key={index}
                    onClick={() => setPage(p as number)}
                    className={`px-3 py-1 rounded ${
                      page === p
                        ? "bg-[#00F680] text-black"
                        : "bg-[#1C1F1C]"
                    }`}
                  >
                    {p}
                  </button>
                )
              )}

              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 bg-[#1C1F1C] rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default StrategyLogsPage;
