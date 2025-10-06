// pages/InventoryDetails.tsx
import React, { useEffect, useRef, useState } from "react";
import { Download, ChevronDown, PlusCircle } from "lucide-react";
import InventoryChart from "../../Charts/InventoryChart";
import PageLayout from "../../layout/PageLayout";
import { useNavigate } from "react-router-dom";


const InventoryDetails: React.FC = () => {
  const navigate = useNavigate();  
  const [openDropdownId, setOpenDropdownId] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const recordBtnRef = useRef<HTMLButtonElement | null>(null);

  const chartData = [
    { quarter: "Jan - Mar", quantity: 42 },
    { quarter: "Apr - Jun", quantity: 18 },
    { quarter: "Jul - Sep", quantity: 10 },
    { quarter: "Oct - Dec", quantity: 8 },
  ];

  // ---- Dummy activity log ----
  const activityLog = [
    {
      type: "Consumption",
      reason: "Daily feeding for cattle",
      related: "ATAF112 - ATAF221",
      qtyUsed: 22,
      newLevel: 52,
      loggedBy: "Mary Obinnaya",
      role: "Field data collector",
      date: "Jun. 14, 2025",
      time: "09:32 AM",
    },
    {
      type: "Damaged",
      reason: "Found damaged during count",
      related: "nil",
      qtyUsed: 6,
      newLevel: 74,
      loggedBy: "John Chukwuma",
      role: "Farm keeper",
      date: "Jun. 14, 2025",
      time: "09:32 AM",
    },
    {
      type: "Restock",
      reason: "Restocking cattle pellets",
      related: "nil",
      qtyUsed: 40,
      newLevel: 80,
      loggedBy: "Rukky Suleiman",
      role: "Farm keeper",
      date: "Jun. 14, 2025",
      time: "09:32 AM",
    },
  ];

    useEffect(() => {
      if (!openDropdownId) return;
  
      const onDocClick = (e: MouseEvent) => {
        const target = e.target as Node;
        if (
          dropdownRef.current &&
          !dropdownRef.current.contains(target) &&
          recordBtnRef.current &&
          !recordBtnRef.current.contains(target)
        ) {
          setOpenDropdownId(false);
        }
      };
  
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpenDropdownId(false);
      };
  
      document.addEventListener("mousedown", onDocClick);
      document.addEventListener("keydown", onKey);
      return () => {
        document.removeEventListener("mousedown", onDocClick);
        document.removeEventListener("keydown", onKey);
      };
    }, [openDropdownId]);

  return (
    <PageLayout>
        <div className="min-h-screen bg-[#F6FBF5] px-4 py-6 md:px-6">
        {/* Header */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
            <h1 className="text-2xl font-semibold text-[#111827]">Cattle pellets</h1>
            <p className="text-sm text-gray-600">
                Detailed overview of stock levels, usage, and history for this inventory.
            </p>
            </div>

            <div className="flex items-center gap-3">
            <button className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">
                <Download className="h-4 w-4" />
                Export CSV
            </button>
            {/* <button className="inline-flex items-center gap-2 rounded-lg bg-[#0F2726] px-3 py-2 text-sm font-medium text-white hover:bg-[#0b1d1c]">
                Quick Action
                <ChevronDown className="h-4 w-4 opacity-90" />
            </button> */}
                 <div className="relative">
                    <button
                      ref={recordBtnRef}
                      onClick={() => setOpenDropdownId((prev) => !prev)}
                      className="inline-flex items-center gap-2 rounded-md bg-[#0f3b37] px-3 py-2 text-sm text-white"
                      aria-expanded={openDropdownId}
                      aria-haspopup="menu"
                    >
                      <PlusCircle className="h-4 w-4" />
                        Quick Action
                      <ChevronDown
                        className="ml-1 h-4 w-4 opacity-80 transition-transform"
                        style={{ transform: openDropdownId ? "rotate(180deg)" : "rotate(0deg)" }}
                      />
                    </button>

                    {openDropdownId && (
                      <div
                        ref={dropdownRef}
                        role="menu"
                        className="absolute left-0 top-full mt-2 w-56 sm:w-64 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-50 max-w-[calc(100vw-2rem)]"
                      >
                        <div className="flex flex-col">
                          <button
                            onClick={() => {
                              setOpenDropdownId(false);
                              navigate('/inventory/restockinventory');
                            }}
                            className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                            role="menuitem"
                          >
                            Reestock item
                          </button>
                          <button
                            onClick={() => {
                              setOpenDropdownId(false);
                              navigate('/inventory/inventorymovement');
                            }}
                            className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                            role="menuitem"
                          >
                            Record inventory
                          </button>
                          <button
                            onClick={() => {
                              setOpenDropdownId(false);
                              navigate('/inventory/restockinventory');
                            }}
                            className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors"
                            role="menuitem"
                          >
                            Edit item details
                          </button>
                          <button
                            onClick={() => {
                              setOpenDropdownId(false);
                              navigate('/inventory/inventorydetails');
                            }}
                            className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-red-700 transition-colors"
                            role="menuitem"
                          >
                            Delete item
                          </button>
                        </div>
                      </div>
                    )}
                </div>
            </div>
        </div>

        {/* Top grid: left info card + right summary & chart */}
        <div className="grid gap-5 lg:grid-cols-3">
            {/* Left info card */}
            <div className="rounded-xl border border-gray-200 bg-white">
            <div className="divide-y divide-gray-100">
                <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                    <p className="text-xs text-gray-500">Item name</p>
                    <p className="font-medium text-gray-900">Cattle pellets</p>
                </div>
                </div>

                <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                    <p className="text-xs text-gray-500">Inventory type</p>
                    <p className="font-medium text-gray-900">Feed</p>
                </div>
                </div>

                <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                    <p className="text-xs text-gray-500">Unit of measure</p>
                    <p className="font-medium text-gray-900">kg</p>
                </div>
                </div>

                <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                    <p className="text-xs text-gray-500">Supplier</p>
                    <p className="font-medium text-gray-900">Agro-supplies Ltd</p>
                </div>
                </div>

                <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                    <p className="text-xs text-gray-500">Notes</p>
                    <p className="text-sm text-gray-800">
                    High protein content, for lactating cows.
                    </p>
                </div>
                </div>

                <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                    <p className="text-xs text-gray-500">Last updated</p>
                    <p className="text-sm text-gray-900">Jun. 19, 2025 | 3:30pm</p>
                </div>
                </div>

                <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                    <p className="text-xs text-gray-500">Logged by</p>
                    <p className="text-sm text-gray-900">Aisha Bello</p>
                </div>
                </div>
            </div>
            </div>

            {/* Right area: summary cards + chart */}
            <div className="lg:col-span-2">
            {/* Summary cards */}
            <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-gray-200 bg-white p-4">
                <p className="flex items-center gap-2 text-sm font-medium text-gray-800">
                    <span className="inline-block h-4 w-4 rounded bg-gray-100" />
                    Current stock
                </p>
                <p className="mt-3 text-2xl font-bold text-gray-900">52 bags</p>
                <p className="text-xs text-gray-500">Total quantity available</p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-4">
                <p className="flex items-center gap-2 text-sm font-medium text-gray-800">
                    <span className="inline-block h-4 w-4 rounded bg-gray-100" />
                    Estimated value
                </p>
                <p className="mt-3 text-2xl font-bold text-gray-900">NGN 26,000</p>
                <p className="text-xs text-gray-500">Stock value NGN 500/ba</p>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-4">
                <p className="flex items-center gap-2 text-sm font-medium text-gray-800">
                    <span className="inline-block h-4 w-4 rounded bg-gray-100" />
                    Status
                </p>
                <p className="mt-3 text-2xl font-bold text-gray-900">Low Stock</p>
                <p className="text-xs text-gray-500">Reorder point: 60 bags.</p>
                </div>
            </div>

            {/* Chart card */}
            <div className="rounded-xl border border-gray-200 bg-white p-4">
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                Consumption Trend
                </h3>
                <InventoryChart
                data={chartData}
                xKey="quarter"
                series={[{ key: "quantity", label: "Quantity (bags)", type: "bar" }]}
                height={280}
                grid
                legend={false}
                yAxisLabel=""
                yDomain={[0, "auto"]}
                margin={{ top: 10, right: 12, bottom: 0, left: 0 }}
                />
                <div className="mt-2 text-center text-xs text-gray-500">
                Time (Quarterly)
                </div>
            </div>
            </div>
        </div>

        {/* Activity log table */}
        <div className="mt-6 rounded-xl border border-gray-200 bg-white">
            <div className="border-b border-gray-100 px-4 py-3">
            <h3 className="text-sm font-semibold text-gray-800">Activity log</h3>
            </div>

            <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
                <thead className="bg-gray-50 text-xs font-semibold text-gray-600">
                <tr>
                    <th className="px-4 py-3">Activity type</th>
                    <th className="px-4 py-3">Reason</th>
                    <th className="px-4 py-3">Related animal(s)</th>
                    <th className="px-4 py-3">Quantity used</th>
                    <th className="px-4 py-3">New stock level</th>
                    <th className="px-4 py-3">Logged by</th>
                    <th className="px-4 py-3">Date</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                {activityLog.map((row, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-800">{row.type}</td>
                    <td className="px-4 py-3 text-gray-700">{row.reason}</td>
                    <td className="px-4 py-3 text-gray-700">{row.related}</td>
                    <td className="px-4 py-3 text-gray-800">{row.qtyUsed}</td>
                    <td className="px-4 py-3 text-gray-800">{row.newLevel}</td>
                    <td className="px-4 py-3">
                        <div>
                        <div className="font-medium text-gray-800">{row.loggedBy}</div>
                        <div className="text-xs text-gray-500">{row.role}</div>
                        </div>
                    </td>
                    <td className="px-4 py-3">
                        <div>
                        <div className="text-gray-800">{row.date}</div>
                        <div className="text-xs text-gray-500">{row.time}</div>
                        </div>
                    </td>
                    </tr>
                ))}

                {/* Optional: a faint paging/footer row to resemble longer logs */}
                <tr>
                    <td colSpan={7} className="px-4 py-3 text-center text-xs text-gray-400">
                    End of recent activity
                    </td>
                </tr>
                </tbody>
            </table>
            </div>
        </div>
        </div>
    </PageLayout>
  );
};

export default InventoryDetails;
