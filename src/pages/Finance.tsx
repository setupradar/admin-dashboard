import React, { useEffect, useMemo, useRef, useState } from "react";
import { Calendar, ChevronDown, CirclePlus, MoreVertical, PlusCircle } from "lucide-react";
import { StatCard } from "../components/StatCard";
import PageLayout from "../layout/PageLayout";
import InventoryChart, { type ChartSeries } from "../Charts/InventoryChart";
import { useNavigate } from "react-router-dom";
import { getRequest } from "../utils/request";
import SectionLoader from "../components/SectionLoader";

type TabKey = "Performance" | "Transaction";

interface Transaction {
  id: string;
  type: "INCOME" | "EXPENSE";
  referenceNumber: string;
  title: string;
  amount: number;
  partyName: string;
  date: string;
  description: string;
  recordedBy: { fullName: string };
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    transactions: Transaction[];
    pagination: { page: number; limit: number; total: number; pages: number };
  };
}

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const currency = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 })
    .format(n)
    .replace("NGN", "NGN ");

const Finance: React.FC = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>("Performance");
  const [search, setSearch] = useState("");
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeLabel, setRangeLabel] = useState("12 months");

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const incomeScrollRef = useRef<HTMLDivElement | null>(null);
  const expenseScrollRef = useRef<HTMLDivElement | null>(null);

  // Fetch all transactions recursively
  const fetchTransactions = async (page = 1) => {
    if (page === 1) setLoading(true);
    try {
      const res = (await getRequest(`finance/transactions?page=${page}`)) as ApiResponse;
      if (res.success) {
        setTransactions(prev => [...prev, ...res.data.transactions]);
        if (page < res.data.pagination.pages) await fetchTransactions(page + 1);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(1);
  }, []);

  const totalIncome = useMemo(() =>
    transactions.filter(t => t.type === "INCOME").reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );

  const totalExpenses = useMemo(() =>
    transactions.filter(t => t.type === "EXPENSE").reduce((sum, t) => sum + Math.abs(t.amount), 0),
    [transactions]
  );

  const netProfit = totalIncome - Math.abs(totalExpenses);
  const profitMargin = totalIncome ? ((netProfit / totalIncome) * 100).toFixed(1) : "0";

  // FIXED: Performance trend data - Proper format for InventoryChart
  const trendData = useMemo(() => {
    return months.map((month, index) => {
      // Calculate income for this month
      const monthIncome = transactions
        .filter(t => t.type === "INCOME" && new Date(t.date).getMonth() === index)
        .reduce((sum, t) => sum + t.amount, 0);
      
      // Calculate expenses for this month (use absolute value)
      const monthExpenses = transactions
        .filter(t => t.type === "EXPENSE" && new Date(t.date).getMonth() === index)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);
      
      // Calculate profit for this month
      const monthProfit = monthIncome - monthExpenses;
      
      return {
        month,
        income: monthIncome,
        expenses: monthExpenses,
        profit: monthProfit
      };
    });
  }, [transactions]);

  // Income & Expense breakdown
  const incomeBreakdown = useMemo(() => {
    const incomeTx = transactions.filter(t => t.type === "INCOME");
    const total = incomeTx.reduce((sum, t) => sum + t.amount, 0);
    if (total === 0) return [];
    
    const grouped: { [key: string]: number } = {};
    incomeTx.forEach(t => grouped[t.title] = (grouped[t.title] || 0) + t.amount);
    return Object.entries(grouped)
      .map(([label, value]) => ({ 
        label, 
        value: Math.round((value / total) * 100),
        amount: value 
      }))
      .sort((a, b) => b.value - a.value); // Sort by percentage descending
  }, [transactions]);

  const expenseBreakdown = useMemo(() => {
    const expenseTx = transactions.filter(t => t.type === "EXPENSE");
    const total = expenseTx.reduce((sum, t) => sum + Math.abs(t.amount), 0);
    if (total === 0) return [];
    
    const grouped: { [key: string]: number } = {};
    expenseTx.forEach(t => grouped[t.title] = (grouped[t.title] || 0) + Math.abs(t.amount));
    return Object.entries(grouped)
      .map(([label, value]) => ({ 
        label, 
        value: Math.round((value / total) * 100),
        amount: value 
      }))
      .sort((a, b) => b.value - a.value); // Sort by percentage descending
  }, [transactions]);

  const handleDropdownToggle = (id: string) => setOpenDropdownId(openDropdownId === id ? null : id);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) setOpenDropdownId(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredIncome = transactions.filter(t => t.type === "INCOME" && t.partyName.toLowerCase().includes(search.toLowerCase()));
  const filteredExpense = transactions.filter(t => t.type === "EXPENSE" && t.partyName.toLowerCase().includes(search.toLowerCase()));

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#F6FBF5] px-6 py-6">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-[#111827]">Farm Finance</h2>
            <p className="text-gray-600">Track income, expenses, and profitability of your farm operations.</p>
          </div>
          <div className="relative">
            <button
              onClick={() => navigate('/finance/log-transaction')}
              className="flex items-center gap-2 rounded-md border border-[#0f3b37]  bg-[#0f3b37] text-white px-3 py-2 text-sm hover:bg-[#0a2d2a] transition-colors"
            >
              <CirclePlus size={16} className="text-white h-4 w-4" />
              Log Transactions
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
          <StatCard title="Total Income" value={currency(totalIncome)} caption="Current period" />
          <StatCard title="Total Expenses" value={currency(Math.abs(totalExpenses))} caption="Current period" />
          <StatCard title="Net Profit" value={currency(netProfit)} caption="Current period" />
          <StatCard title="Profit Margin" value={`${profitMargin}%`} caption="Current period" />
        </div>

        {/* Tabs */}
        <div className="flex justify-between mt-5 mb-6 flex gap-8 border-b border-[#E6E6E6] overflow-x-auto whitespace-nowrap content-wrapper">
          <div>
            {(["Performance", "Transaction"] as TabKey[]).map((index) => (
              <button
                key={index}
                onClick={() => setActiveTab(index)}
                className={`relative -mb-px pb-3 text-sm mr-6 ${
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
              className="flex items-center gap-2 rounded-md border border-gray-200 bg-white px-3 py-2 text-sm hover:bg-gray-50"
            >
              <Calendar size={16} className="text-gray-600" />
              {rangeLabel}
              <ChevronDown size={16} className="text-gray-600" />
            </button>
            {rangeOpen && (
              <div className="absolute right-0 mt-2 w-40 rounded-md border border-gray-200 bg-white shadow-lg z-10">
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

        {/* === PERFORMANCE TREND === */}
        {activeTab === "Performance" && (
          <div className="space-y-6">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="mb-3 text-sm font-medium text-gray-800">Income vs. Expense vs. Profit Trend</div>
              <InventoryChart
                data={trendData}
                xKey="month"
                series={[
                  { 
                    key: "income", 
                    label: "Income", 
                    type: "line",
                    stroke: "#17962C",
                    strokeWidth: 2
                  },
                  { 
                    key: "expenses", 
                    label: "Expenses", 
                    type: "line",
                    stroke: "#E33629",
                    strokeWidth: 2
                  },
                  { 
                    key: "profit", 
                    label: "Net Profit", 
                    type: "line",
                    stroke: "#1D4D4F",
                    strokeWidth: 2
                  },
                ]}
                height={320}
                legend
                grid
                yAxisLabel="Amount (NGN)"
                margin={{ top: 20, right: 30, bottom: 30, left: 50 }}
              />
              <div className="mt-2 text-center text-xs text-gray-500">
                Time (Monthly)
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-3 text-sm font-medium text-gray-800 flex justify-between items-center">
                  <span>Income Breakdown by Categories</span>
                  <span className="text-xs font-normal text-gray-500">
                    Total: <b>{currency(totalIncome)}</b>
                  </span>
                </div>
                {incomeBreakdown.length > 0 ? (
                  incomeBreakdown.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 mb-3">
                      <span className="w-32 text-sm text-gray-700 truncate">{item.label}</span>
                      <div className="flex-1 relative">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 h-3 rounded-full overflow-hidden">
                            <div 
                              className="bg-[#17962C] h-3 rounded-full transition-all duration-500" 
                              style={{ width: `${item.value}%` }} 
                            />
                          </div>
                          <div className="w-16 text-right">
                            <span className="text-xs font-medium text-gray-700">{item.value}%</span>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {currency(item.amount)}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    No income data available
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="mb-3 text-sm font-medium text-gray-800 flex justify-between items-center">
                  <span>Expenses Breakdown by Categories</span>
                  <span className="text-xs font-normal text-gray-500">
                    Total: <b>{currency(Math.abs(totalExpenses))}</b>
                  </span>
                </div>
                {expenseBreakdown.length > 0 ? (
                  expenseBreakdown.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 mb-3">
                      <span className="w-32 text-sm text-gray-700 truncate">{item.label}</span>
                      <div className="flex-1 relative">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-gray-200 h-3 rounded-full overflow-hidden">
                            <div 
                              className="bg-[#E33629] h-3 rounded-full transition-all duration-500" 
                              style={{ width: `${item.value}%` }} 
                            />
                          </div>
                          <div className="w-16 text-right">
                            <span className="text-xs font-medium text-gray-700">{item.value}%</span>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {currency(item.amount)}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-500">
                    No expense data available
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* === TRANSACTION DETAILS === */}
        {activeTab === "Transaction" && (
          <div className="space-y-8">
            {/* Income Table */}
            <div className="border border-[#E6E6E6] rounded-lg overflow-y-auto content-wrapper" ref={incomeScrollRef} style={{ maxHeight: 400 }}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3 px-4 py-3 bg-gray-50">
                <p className="mt-1 text-sm font-medium text-gray-700">Income Transactions</p>
                <input
                  type="text"
                  placeholder="Search by party name..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full max-w-xs border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              {loading ? (
                <div className="flex justify-center items-center py-8">
                  <SectionLoader />
                </div>
              ) : (
                <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount (NGN)</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Buyer</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Logged by</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredIncome.length > 0 ? (
                      filteredIncome.map(t => (
                        <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{t.title}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{t.description}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-green-600">{currency(t.amount)}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{t.partyName}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{t.recordedBy.fullName}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{new Date(t.date).toLocaleDateString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                          No income transactions found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>

            {/* Expense Table */}
            <div className="border border-[#E6E6E6] rounded-lg overflow-y-auto content-wrapper" ref={expenseScrollRef} style={{ maxHeight: 400 }}>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3 px-4 py-3 bg-gray-50">
                <p className="mt-1 text-sm font-medium text-gray-700">Expense Transactions</p>
                <input
                  type="text"
                  placeholder="Search by party name..."
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  className="w-full max-w-xs border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              {loading ? (
                <div className="flex justify-center items-center py-8">
                  <SectionLoader />
                </div>
              ) : (
                <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount (NGN)</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vendor</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Logged by</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200 content-wrapper">
                    {filteredExpense.length > 0 ? (
                      filteredExpense.map(t => (
                        <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">{t.title}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{t.description}</td>
                          <td className="px-4 py-3 text-sm font-semibold text-red-600">{currency(Math.abs(t.amount))}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{t.partyName}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{t.recordedBy.fullName}</td>
                          <td className="px-4 py-3 text-sm text-gray-500">{new Date(t.date).toLocaleDateString()}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                          No expense transactions found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default Finance;