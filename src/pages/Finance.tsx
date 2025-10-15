import React, { useEffect, useRef, useState } from "react";
import { Calendar, ChevronDown, MoreVertical } from "lucide-react";
import { StatCard } from "../components/StatCard";
import PageLayout from "../layout/PageLayout";
import InventoryChart, { type ChartSeries } from "../Charts/InventoryChart";
import { useNavigate } from "react-router-dom";

type TabKey = "Performance" | "Transaction";

interface IncomeExpenseData {
  id: string;
  Title: string;
  Description: string;
  Amount: number;
  Buyer?: string;
  Vendor?: string; 
  LoggedBy: string;
  Date: string;
}

export const IncomeExpenseDataExample: IncomeExpenseData[] = [
  {
    id: "1",
    Title: "Milk Sales",
    Description: "Sale of fresh milk to local distributors",
    Amount: 250000,
    Buyer: "Dairy Distributors Ltd.",
    LoggedBy: "John Doe",
    Date: "2024-01-12",
  },
  {
    id: "2",
    Title: "Feed Purchase",
    Description: "Purchase of cattle feed from supplier",
    Amount: -200000,
    Vendor: "Farm Supplies Co.",
    LoggedBy: "Jane Smith",
    Date: "2024-01-10",
  },
   {
    id: "3",
    Title: "Veterinary Services",
    Description: "Routine health check and vaccinations",
    Amount: -150000,
    Vendor: "VetCare Services",
    LoggedBy: "John Doe",
    Date: "2024-01-07",
  },
  {
    id: "4",
    Title: "Government Subsidy",
    Description: "Quarterly agricultural subsidy received",
    Amount: 220000,
    Buyer: "Govt. Agriculture Dept.",
    LoggedBy: "Jane Smith",
    Date: "2024-01-02",
  },
  {
    id: "5",
    Title: "Labor Wages",
    Description: "Monthly wages for farm laborers",
    Amount: -130000,
    Vendor: "Farm Labor Union",
    LoggedBy: "John Doe",
    Date: "2024-01-03",
  },
];

// const currency = (n: number) =>
//   new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 })
//     .format(n)
//     .replace("NGN", "NGN ");
  
const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const trendData = months.map((m, i) => ({
  month: m,
  income: [40, 30, 50, 60, 55, 70, 65, 75, 80, 85, 70, 90][i],
  expenses: [20, 25, 30, 35, 32, 40, 38, 42, 45, 48, 43, 50][i],
  profit: [20, 5, 20, 25, 23, 30, 27, 33, 35, 37, 27, 40][i],
}));

const incomeBreakdown = [
  { label: "Milk Sales", value: 40 },
  { label: "Meat Sales", value: 35 },
  { label: "Subsidies", value: 25 },
];

const expenseBreakdown = [
  { label: "Feed", value: 45 },
  { label: "Labor", value: 30 },
  { label: "Medicine", value: 25 },
];

const Finance: React.FC = () => {
  const navigate = useNavigate();
  const [data, _setData] = useState<IncomeExpenseData[]>(IncomeExpenseDataExample || []);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<TabKey>("Performance");
  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeLabel, setRangeLabel] = useState("12 months");

  const filteredData = (data || []).filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.Title.toLowerCase().includes(search.toLowerCase()) ||
      item.LoggedBy.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

   const handleDropdownToggle = (id: string) => {
      setOpenDropdownId(openDropdownId === id ? null : id);
    };
  
    const dropdownRef = useRef<HTMLDivElement | null>(null);
  
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(event.target as Node)
        ) {
          setOpenDropdownId(null);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

  const handleNavigation = (id: string, action: string) => {
    navigate(`/livestock/livestockdetails/${id}/${action}`);
  };

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#F6FBF5] px-6 py-6">

        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[#111827]">Farm performance</h1>
            <p className="text-gray-600">Integrated performance overview and key strategic insights for your farm.</p>
          </div>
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

        <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
              <StatCard title="Total Income" value="NGN 1,200,000" caption="Compared to last period" />
              <StatCard title="Total Expenses" value="NGN 850,000" caption="Compared to last period" />
              <StatCard title="Net Profit" value="NGN 350,000" caption="Compared to last period" />
              <StatCard title="Profit Margin" value="47.2%" caption="Compared to last period" />
        </div>


        {/* Tabs EXACT LIKE IMAGE */}
        <div className="flex justify-between mt-5 mb-6 flex gap-8 border-b border-[#E6E6E6] overflow-x-auto whitespace-nowrap content-wrapper">
          <div>
            {(["Performance", "Transaction"] as TabKey[]).map((index) => (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`relative -mb-px pb-3 text-sm ${
                  activeTab === index
                    ? "text-[#0f3b37] font-medium after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-[#0f3b37]"
                    : "text-gray-600 hover:text-gray-800"
                }`}
              >
                {index === "Performance" && "Performance Trend"}
                {index === "Transaction" && "Transaction Details"}
              </button>
            ))}
          </div>


          <div className="relative">
            <button
              onClick={() => setRangeOpen((v) => !v)}
              className="flex items-center gap-2 rounded-md  px-3 py-2 text-sm"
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

        {/* === PERFORMANCE TREND TAB === */}
        {activeTab === "Performance" && (
          <div className="space-y-6">
            
            {/* Trend Graph */}
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="mb-3 text-sm font-medium text-gray-800">Income vs. Expense vs. Profit Trend</div>
              <InventoryChart
                data={trendData}
                xKey="month"
                series={[
                  { key: "income", label: "Income", type: "line" },
                  { key: "expenses", label: "Expenses", type: "line" },
                  { key: "profit", label: "Net Profit", type: "line" },
                ] as ChartSeries[]}
                height={280}
                legend
                grid
                preferLine
              />
            </div>

            {/* FACING BAR GRAPHS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Income Breakdown */}
              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-3 text-sm font-medium text-gray-800">Income Breakdown by Categories</div>
                {incomeBreakdown.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 mb-2">
                    <span className="w-24 text-sm text-gray-700">{item.label}</span>
                    <div className="flex-1 bg-gray-200 h-3 rounded-full relative">
                      <div className="bg-[#17962C] h-3 rounded-full" style={{ width: `${item.value}%` }}></div>
                      <span className="absolute right-2 top-0 text-xs font-bold text-white">{item.value}%</span>
                    </div>
                  </div>
                ))}
              </div>
    

              {/* Expense Breakdown */}
              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-3 text-sm font-medium text-gray-800">Expenses Breakdown by Categories</div>
                {expenseBreakdown.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 mb-2">
                    <span className="w-24 text-sm text-gray-700">{item.label}</span>
                    <div className="flex-1 bg-gray-200 h-3 rounded-full relative">
                      <div className="bg-[#E33629] h-3 rounded-full" style={{ width: `${item.value}%` }}></div>
                      <span className="absolute right-2 top-0 text-xs font-bold text-white">{item.value}%</span>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        )}

        {/* === TRANSACTION DETAILS TAB === */}
       {activeTab === "Transaction" && (
        <div className="space-y-8">  
          {/* Income Transactions */}
          <div className="border border-[#E6E6E6] rounded-lg">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
              <p className="mt-1 text-sm font-medium text-gray-700 px-4 py-3">
                Income Transaction
              </p>              
              <div className="flex gap-2 flex-shrink-0 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    placeholder="Search by ID, tag, or type..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            {/* Table */}
            <div className="w-full overflow-x-auto content-wrapper">
              <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount (NGN)</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Buyer</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Logged by</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredData.filter(item => item.Buyer && item.Amount > 0).map((item) => (
                    <React.Fragment key={item.id}>
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.Title}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.Description}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.Amount}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.Buyer}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.LoggedBy}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.Date}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
                            <button 
                              onClick={() => handleDropdownToggle(item.id)}
                              className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
                            >
                              <MoreVertical className="w-4 h-4 text-gray-600" />
                            </button>
              
                              {openDropdownId === item.id && (
                                <>
                                  {/* Backdrop overlay */}
                                  <div 
                                    className="fixed inset-0 z-40"
                                    onClick={() => setOpenDropdownId(null)}
                                  />
                                        
                                  {/* Dropdown container - moved left with left-4 */}
                                  <div 
                                    ref={dropdownRef}
                                    className="absolute z-50 right-10 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
                                  >
                                    {/* Dropdown items with left-aligned text */}
                                    <div className="flex flex-col">
                                      <button
                                        onClick={() => handleNavigation(item.id, "profile")}
                                        className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                      >
                                        View profile
                                      </button>
                                            
                                      <button
                                        onClick={() => handleNavigation(item.id, "weight")}
                                        className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                            >
                                              Request new weight
                                            </button>
                                            
                                            <button
                                              onClick={() => handleNavigation(item.id, "health")}
                                              className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                            >
                                              Request health status
                                            </button>
                                            
                                            <button
                                              onClick={() => handleNavigation(item.id, "treatment")}
                                              className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                            >
                                              Record treatment
                                            </button>
                                            
                                            <button
                                              onClick={() => handleNavigation(item.id, "assign")}
                                              className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors"
                                            >
                                              Assign other task
                                            </button>
                                          </div>
                                        </div>
                                      </>
                                    )}
                                  </td>
                                </tr>
                              </React.Fragment>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      </div>
          <div className="border border-[#E6E6E6] rounded-lg">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
              <p className="mt-1 text-sm font-medium text-gray-700 px-4 py-3">
                Expense Transaction
              </p>              
              <div className="flex gap-2 flex-shrink-0 px-4 py-3">
                <div className="flex-1 min-w-0">
                  <input
                    type="text"
                    placeholder="Search by ID, tag, or type..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
            {/* Table */}
            <div className="w-full overflow-x-auto content-wrapper">
              <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount (NGN)</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Logged by</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredData.filter(item => item.Vendor && item.Amount < 0 ).map((item) => (
                    <React.Fragment key={item.id}>
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.Title}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.Description}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.Amount}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.Vendor}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.LoggedBy}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.Date}</td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
                            <button 
                              onClick={() => handleDropdownToggle(item.id)}
                              className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
                            >
                              <MoreVertical className="w-4 h-4 text-gray-600" />
                            </button>
              
                              {openDropdownId === item.id && (
                                <>
                                  {/* Backdrop overlay */}
                                  <div 
                                    className="fixed inset-0 z-40"
                                    onClick={() => setOpenDropdownId(null)}
                                  />
                                        
                                  {/* Dropdown container - moved left with left-4 */}
                                  <div 
                                    ref={dropdownRef}
                                    className="absolute z-50 right-10 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
                                  >
                                    {/* Dropdown items with left-aligned text */}
                                    <div className="flex flex-col">
                                      <button
                                        onClick={() => handleNavigation(item.id, "profile")}
                                        className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                      >
                                        View profile
                                      </button>
                                            
                                      <button
                                        onClick={() => handleNavigation(item.id, "weight")}
                                        className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                            >
                                              Request new weight
                                            </button>
                                            
                                            <button
                                              onClick={() => handleNavigation(item.id, "health")}
                                              className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                            >
                                              Request health status
                                            </button>
                                            
                                            <button
                                              onClick={() => handleNavigation(item.id, "treatment")}
                                              className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                            >
                                              Record treatment
                                            </button>
                                            
                                            <button
                                              onClick={() => handleNavigation(item.id, "assign")}
                                              className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors"
                                            >
                                              Assign other task
                                            </button>
                                          </div>
                                        </div>
                                      </>
                                    )}
                                  </td>
                                </tr>
                              </React.Fragment>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      </div>
          </div>
        )}        
      </div>
    </PageLayout>
  );
};

export default Finance;
