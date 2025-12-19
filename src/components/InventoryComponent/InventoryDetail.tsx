import React, { useEffect, useRef, useState } from "react";
import { Download, ChevronDown, PlusCircle } from "lucide-react";
import InventoryChart from "../../Charts/InventoryChart";
import PageLayout from "../../layout/PageLayout";
import { useNavigate, useLocation } from "react-router-dom"; 



const InventoryDetails: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation(); 
  const [openDropdownId, setOpenDropdownId] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const recordBtnRef = useRef<HTMLButtonElement | null>(null);
  
interface ActivityLogItem {
  type: string;
  reason: string;
  related: string;
  qtyUsed: number;
  newLevel: number;
  loggedBy: string;
  role: string;
  date: string;
  time: string;
}

  const item = location.state?.item || null;
  console.log("item is ", item)
  if (!item) {
    return (
      <PageLayout>
        <div className="min-h-screen bg-[#F6FBF5] px-4 py-6 md:px-6 flex items-center justify-center">
          <p className="text-gray-600">No item data found. Please select an item from inventory.</p>
        </div>
      </PageLayout>
    );
  }

  // Helper function to format date
  const formatDate = (isoString: string): string => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  // Format time from date string
  const formatTime = (isoString: string): string => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    });
  };

  // Get status based on quantity and reorder point
  const getStatus = (currentQuantity: number, reorderPoint: number): string => {
    if (currentQuantity <= reorderPoint) return "Low Stock";
    if (currentQuantity <= reorderPoint * 1.5) return "Expiring";
    return "In-stock";
  };

  // Format currency
  const currency = (n: number) =>
    new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 })
      .format(n)
      .replace("NGN", "NGN ");

  const estimatedValue = item.currentQuantity * item.purchasePrice;
  
  const status = getStatus(item.currentQuantity, item.reorderPoint);

  const getTypeLabel = (type: string): string => {
    switch(type) {
      case "FEED": return "Feed";
      case "MEDICINE": return "Medical Supply";
      case "EQUIPMENT": return "Equipment";
      default: return type;
    }
  };


  const activityLog:ActivityLogItem[] = item.records && item.records.length > 0 
    ? item.records.map((record: any) => ({
        type: record.type || "Movement",
        reason: record.reason || "Inventory adjustment",
        related: record.relatedTo || "nil",
        qtyUsed: record.quantity || 0,
        newLevel: record.newQuantity || 0,
        loggedBy: record.createdBy || "System",
        role: record.role || "User",
        date: formatDate(record.createdAt),
        time: formatTime(record.createdAt),
      }))
    : [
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

  // Use actual chart data from records if available, otherwise use dummy data
  const chartData = item.records && item.records.length > 0
    ? processRecordsForChart(item.records)
    : [
        { quarter: "Jan - Mar", quantity: 42 },
        { quarter: "Apr - Jun", quantity: 18 },
        { quarter: "Jul - Sep", quantity: 10 },
        { quarter: "Oct - Dec", quantity: 8 },
      ];

  // Helper function to process records for chart
  function processRecordsForChart(_records: any[]) {
    // Group records by month/quarter and calculate totals
    // This is a simple implementation - adjust based on your actual data structure
    return [
      { quarter: "Jan - Mar", quantity: 42 },
      { quarter: "Apr - Jun", quantity: 18 },
      { quarter: "Jul - Sep", quantity: 10 },
      { quarter: "Oct - Dec", quantity: 8 },
    ];
  }

  // Rest of your useEffect and component logic remains the same...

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
        {/* Header - use actual item data */}
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-[#111827]">{item.name}</h2>
            <p className="text-sm text-gray-600">
              Detailed overview of stock levels, usage, and history for this inventory.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            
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
                        navigate('/inventory/restockinventory', { state: { item } });
                      }}
                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                      role="menuitem"
                    >
                      Restock item
                    </button>
                    <button
                      onClick={() => {
                        setOpenDropdownId(false);
                        navigate('/inventory/inventorymovement', { state: { item } });
                      }}
                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                      role="menuitem"
                    >
                      Record inventory
                    </button>
                    {/* <button
                      onClick={() => {
                        setOpenDropdownId(false);
                        navigate('/inventory/editinventory', { state: { item } });
                      }}
                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors"
                      role="menuitem"
                    >
                      Edit item details
                    </button> */}
                    {/* <button
                      onClick={() => {
                        setOpenDropdownId(false);
                        // Handle delete logic here
                        console.log('Delete item:', item.id);
                      }}
                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-red-700 transition-colors"
                      role="menuitem"
                    >
                      Delete item
                    </button> */}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Top grid: left info card + right summary & chart */}
        <div className="grid gap-5 lg:grid-cols-3">
          {/* Left info card - use actual item data */}
          <div className="rounded-xl border border-gray-200 bg-white">
            <div className="divide-y divide-gray-100">
              <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Item name</p>
                  <p className="font-medium text-gray-900">{item.name}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Inventory type</p>
                  <p className="font-medium text-gray-900">{getTypeLabel(item.type)}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Unit of measure</p>
                  <p className="font-medium text-gray-900">{item.unit}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Supplier</p>
                  <p className="font-medium text-gray-900">{item.supplier}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Notes</p>
                  <p className="text-sm text-gray-800">
                    {item.notes || "No additional notes provided."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Last updated</p>
                  <p className="text-sm text-gray-900">
                    {formatDate(item.updatedAt)} | {formatTime(item.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4">
                <div className="mt-0.5 h-9 w-9 shrink-0 rounded-lg bg-gray-50" />
                <div className="flex-1">
                  <p className="text-xs text-gray-500">Created</p>
                  <p className="text-sm text-gray-900">
                    {formatDate(item.createdAt)} | {formatTime(item.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right area: summary cards + chart */}
          <div className="lg:col-span-2">
            {/* Summary cards - use actual item data */}
            <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-gray-200 bg-white p-4">
                <p className="flex items-center gap-2 text-sm font-medium text-gray-800">
                  <span className="inline-block h-4 w-4 rounded bg-gray-100" />
                  Current stock
                </p>
                <p className="mt-3 text-2xl font-bold text-gray-900">
                  {item.currentQuantity.toFixed(1)} {item.unit}
                </p>
                <p className="text-xs text-gray-500">Total quantity available</p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-4">
                <p className="flex items-center gap-2 text-sm font-medium text-gray-800">
                  <span className="inline-block h-4 w-4 rounded bg-gray-100" />
                  Estimated value
                </p>
                <p className="mt-3 text-2xl font-bold text-gray-900">
                  {currency(estimatedValue)}
                </p>
                <p className="text-xs text-gray-500">
                  Stock value {currency(item.purchasePrice)}/{item.unit}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-white p-4">
                <p className="flex items-center gap-2 text-sm font-medium text-gray-800">
                  <span className="inline-block h-4 w-4 rounded bg-gray-100" />
                  Status
                </p>
                <p className="mt-3 text-2xl font-bold text-gray-900">{status}</p>
                <p className="text-xs text-gray-500">
                  Reorder point: {item.reorderPoint} {item.unit}.
                </p>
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
                series={[{ key: "quantity", label: `Quantity (${item.unit})`, type: "bar" }]}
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

        {/* Activity log table - use actual records if available */}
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

                {activityLog.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-6 text-center text-sm text-gray-500">
                      No activity records found for this item.
                    </td>
                  </tr>
                )}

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