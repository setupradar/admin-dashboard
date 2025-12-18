import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FileDown,
  PlusCircle,
  ChevronDown,
  Search,
  Filter as FilterIcon,
  MoreVertical,
  EyeIcon,
} from "lucide-react";
import InventoryChart from "../Charts/InventoryChart";
import PageLayout from "../layout/PageLayout";
import { useNavigate } from "react-router-dom";
import { getRequest } from "../utils/request";
import SectionLoader from "../components/SectionLoader";

type TabKey = "feed" | "medical" | "equipment";

interface InventoryItem {
  id: string;
  type: "MEDICINE" | "FEED" | "EQUIPMENT" | "OTHER";
  name: string;
  companyId: string | null;
  currentQuantity: number;
  unit: string;
  purchasePrice: number;
  reorderPoint: number;
  supplier: string;
  notes: string;
  mediaUrls: string[];
  createdAt: string;
  updatedAt: string;
  records: any[];
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    items: InventoryItem[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

// Format date for display
const formatDate = (isoString: string): string => {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const currency = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 })
    .format(n)
    .replace("NGN", "NGN ");

const makeMonths = (labels: string[], min = 10, max = 260) =>
  labels.map((m, i) => ({ month: m, qty: Math.round(min + ((i + 3) * 37) % (max - min)) }));

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const quarterLabels = ["Jan - Mar", "Apr - Jun", "Jul - Sep", "Oct - Dec"];

// Determine status based on quantity and reorder point
const getStatus = (currentQuantity: number, reorderPoint: number): "In-stock" | "Expiring" | "Low stock" => {
  if (currentQuantity <= reorderPoint) return "Low stock";
  if (currentQuantity <= reorderPoint * 1.5) return "Expiring";
  return "In-stock";
};

const statusPill = (s: string) => {
  if (s === "In-stock") return "text-green-700";
  if (s === "Expiring") return "text-amber-600";
  if (s === "Low stock") return "text-red-600";
  return "text-gray-700";
};

const Inventory: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabKey>("feed");
  const [search, setSearch] = useState("");
  const [allItems, setAllItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [openDropdownId, setOpenDropdownId] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const recordBtnRef = useRef<HTMLButtonElement | null>(null);

  // Fetch all items with pagination
  const fetchItems = async (page: number = 1, append: boolean = false) => {
    if (page === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const response = await getRequest(`inventory/items?page=${page}`) as ApiResponse;
      if (response.success) {
        if (append) {
          setAllItems(prev => [...prev, ...response.data.items]);
        } else {
          setAllItems(response.data.items);
        }
        setCurrentPage(response.data.pagination.page);
        setTotalPages(response.data.pagination.pages);
        setTotalItems(response.data.pagination.total);
      }
    } catch (error) {
      console.error("Error fetching inventory items:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Fetch initial items
  useEffect(() => {
    fetchItems(1, false);
  }, []);

  // Load more items
  const loadMoreItems = () => {
    if (loadingMore || currentPage >= totalPages) return;
    fetchItems(currentPage + 1, true);
  };

  // Calculate all summary statistics
  const calculateSummaries = useMemo(() => {
    // Total inventory value (sum of purchasePrice * currentQuantity for all types)
    const totalInventoryValue = allItems.reduce((sum, item) => 
      sum + (item.currentQuantity * item.purchasePrice), 0
    );

    // Low stock alert (all types where currentQuantity <= reorderPoint)
    const lowStockCount = allItems.filter(item => 
      item.currentQuantity <= item.reorderPoint
    ).length;

    // Equipment due maintenance (EQUIPMENT type where currentQuantity <= reorderPoint)
    const equipmentMaintenanceCount = allItems.filter(item => 
      item.type === "EQUIPMENT" && item.currentQuantity <= item.reorderPoint
    ).length;

    // Feed-specific calculations
    const feedItems = allItems.filter(item => item.type === "FEED");
    const feedTotalValue = feedItems.reduce((sum, item) => 
      sum + (item.currentQuantity * item.purchasePrice), 0
    );
    const feedLowStockCount = feedItems.filter(item => 
      item.currentQuantity <= item.reorderPoint
    ).length;
    const feedTotalQuantity = feedItems.reduce((sum, item) => 
      sum + item.currentQuantity, 0
    );

    // Medical-specific calculations
    const medicalItems = allItems.filter(item => item.type === "MEDICINE");
    const medicalTotalValue = medicalItems.reduce((sum, item) => 
      sum + (item.currentQuantity * item.purchasePrice), 0
    );
    const medicalLowStockCount = medicalItems.filter(item => 
      item.currentQuantity <= item.reorderPoint
    ).length;

    // Equipment-specific calculations
    const equipmentItems = allItems.filter(item => item.type === "EQUIPMENT");
    const equipmentTotalValue = equipmentItems.reduce((sum, item) => 
      sum + (item.currentQuantity * item.purchasePrice), 0
    );

    return {
      // Top summary cards
      overall: {
        totalValue: totalInventoryValue,
        lowStockCount,
        equipmentMaintenanceCount,
      },
      // Feed tab
      feed: {
        totalValue: feedTotalValue,
        lowStockCount: feedLowStockCount,
        totalQuantity: feedTotalQuantity,
      },
      // Medical tab
      medical: {
        totalValue: medicalTotalValue,
        lowStockCount: medicalLowStockCount,
      },
      // Equipment tab
      equipment: {
        totalValue: equipmentTotalValue,
      }
    };
  }, [allItems]);

  // Filter items by current tab
  const filteredByTab = useMemo(() => {
    return allItems.filter(item => {
      if (tab === "feed") return item.type === "FEED";
      if (tab === "medical") return item.type === "MEDICINE";
      if (tab === "equipment") return item.type === "EQUIPMENT";
      return true;
    });
  }, [allItems, tab]);

  // Filter by search within current tab
  const filteredItems = useMemo(() => {
    if (!search.trim()) return filteredByTab;
    const s = search.toLowerCase();
    return filteredByTab.filter(item =>
      item.name.toLowerCase().includes(s) ||
      item.supplier.toLowerCase().includes(s) ||
      item.type.toLowerCase().includes(s)
    );
  }, [filteredByTab, search]);

  // Infinite scroll handler
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (!loadingMore && currentPage < totalPages && 
        el.scrollTop + el.clientHeight >= el.scrollHeight - 100) {
      loadMoreItems();
    }
  };

  // Chart data per tab
  const chartData = useMemo(() => {
    // Group items by name for chart
    const groupedData = filteredByTab.reduce((acc, item) => {
      if (!acc[item.name]) {
        acc[item.name] = 0;
      }
      acc[item.name] += item.currentQuantity;
      return acc;
    }, {} as Record<string, number>);

    // Convert to chart format (limit to first 12 items)
    const chartItems = Object.entries(groupedData).slice(0, 12);
    
    if (tab === "feed" || tab === "medical") {
      return monthLabels.map((month, index) => {
        const item = chartItems[index];
        return {
          month,
          qty: item ? item[1] : Math.round(10 + (index * 37) % 250)
        };
      });
    }
    
    // Equipment tab uses maintenance events (static for now)
    return quarterLabels.map((q, i) => ({ 
      month: q, 
      events: [45, 15, 12, 20][i] 
    }));
  }, [tab, filteredByTab]);

  // Tab-specific summary cards
  const tabSummary = useMemo(() => {
    if (tab === "feed") {
      return [
        { 
          title: "Total feed stock", 
          value: currency(calculateSummaries.feed.totalValue), 
          desc: "Current estimated value of all feed." 
        },
        { 
          title: "Feed item low stock alert", 
          value: `${calculateSummaries.feed.lowStockCount} items`, 
          desc: "Supplies below reorder point." 
        },
        { 
          title: "Feed consumed", 
          value: `${calculateSummaries.feed.totalQuantity.toFixed(1)} ${filteredByTab[0]?.unit || 'kg'}`, 
          desc: "Total feed quantity in stock" 
        },
      ];
    }
    
    if (tab === "medical") {
      return [
        { 
          title: "Total medical supplies value", 
          value: currency(calculateSummaries.medical.totalValue), 
          desc: "Current estimated value of all medical supply" 
        },
        { 
          title: "Supplies low stock alert", 
          value: `${calculateSummaries.medical.lowStockCount} items`, 
          desc: "Supplies below reorder point." 
        },
        { 
          title: "Supplies expiring soon", 
          value: "2 items", 
          desc: "Medications nearing expiration." 
        },
      ];
    }
    
    // Equipment tab
    return [
      { 
        title: "Total equipment value", 
        value: currency(calculateSummaries.equipment.totalValue), 
        desc: "Current estimated value of all equipment" 
      },
      { 
        title: "Equipment due maintenance", 
        value: calculateSummaries.overall.equipmentMaintenanceCount, 
        desc: "Equipment requiring servicing." 
      },
    ];
  }, [tab, calculateSummaries, filteredByTab]);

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

  if (loading && currentPage === 1) {
    return (
      <PageLayout>
        <div className="flex w-full min-h-screen bg-[#f6faf7] justify-center items-center px-5 py-5">
          <SectionLoader />
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="w-full min-h-screen bg-[#f6faf7] px-5 py-5">
        {/* Header */}
        <div className="w-full mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">Inventory management</h3>
            <p className="text-sm text-gray-600">
              Manage and track your farm's feed, medical supplies, and equipment.
            </p>
          </div>
          <div className="flex gap-3 items-stretch md:items-center">
            <button className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
              <FileDown className="h-4 w-4" />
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
                Record inventory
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
                        navigate('/inventory/addinventory');
                      }}
                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                      role="menuitem"
                    >
                      Add new inventory item
                    </button>
                    {/* <button
                      onClick={() => {
                        setOpenDropdownId(false);
                        navigate('/inventory/inventorymovement');
                      }}
                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                      role="menuitem"
                    >
                      Record inventory movement
                    </button>
                    <button
                      onClick={() => {
                        setOpenDropdownId(false);
                        navigate('/inventory/restockinventory');
                      }}
                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors"
                      role="menuitem"
                    >
                      Restock inventory
                    </button>
                    <button
                      onClick={() => {
                        setOpenDropdownId(false);
                        navigate('/inventory/inventorydetails');
                      }}
                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors"
                      role="menuitem"
                    >
                      View inventory details
                    </button> */}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Top summary cards */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-[#E6E6E6] bg-white p-4">
            <p className="text-xs text-gray-500">Total inventory value</p>
            <p className="mt-1 text-lg font-semibold mt-4">
              {currency(calculateSummaries.overall.totalValue)}
            </p>
            <p className="text-xs text-gray-500 mt-4">
              Estimated total value of all current stock.
            </p>
          </div>
          <div className="rounded-lg border border-[#E6E6E6] bg-white p-4">
            <p className="text-xs text-gray-500">Low stock alert</p>
            <p className="mt-1 text-lg font-semibold mt-4">
              {calculateSummaries.overall.lowStockCount} items
            </p>
            <p className="text-xs text-gray-500 mt-4">
              Supplies below reorder point.
            </p>
          </div>
          <div className="rounded-lg border border-[#E6E6E6] bg-white p-4">
            <p className="text-xs text-gray-500">Equipment due maintenance</p>
            <p className="mt-1 text-lg font-semibold mt-4">
              {calculateSummaries.overall.equipmentMaintenanceCount}
            </p>
            <p className="text-xs text-gray-500 mt-4">
              Equipment requiring scheduled servicing.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-5 flex gap-8 border-b border-[#E6E6E6] overflow-x-auto whitespace-nowrap content-wrapper">
          {(["feed", "medical", "equipment"] as TabKey[]).map((index) => (
            <button
              key={index}
              onClick={() => setTab(index)}
              className={`relative -mb-px pb-3 text-sm ${
                tab === index
                  ? "text-[#0f3b37] font-medium after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-[#0f3b37]"
                  : "text-gray-600 hover:text-gray-800"
              }`}
            >
              {index === "feed" && "Feed inventory"}
              {index === "medical" && "Medical supplies inventory"}
              {index === "equipment" && "Equipment inventory"}
            </button>
          ))}
        </div>

        {/* Secondary summary for selected tab */}
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {tabSummary.map((chart) => (
            <div key={chart.title} className="rounded-lg border border-[#E6E6E6] bg-white p-4">
              <p className="text-xs text-gray-500">{chart.title}</p>
              <p className="mt-1 text-lg font-semibold mt-4">{chart.value}</p>
              <p className="text-xs text-gray-500 mt-4">{chart.desc}</p>
            </div>
          ))}
        </div>

        {/* Chart block */}
        <div className="mt-6 rounded-lg border border-[#E6E6E6] bg-white p-5">
          <p className="mb-4 text-sm font-medium text-gray-700">
            {tab === "feed" && "Feed usage patterns over time."}
            {tab === "medical" && "Consumption patterns of medical supplies."}
            {tab === "equipment" && "Equipment maintenance history"}
          </p>
          <InventoryChart
            data={chartData}
            xKey="month"
            series={
              tab === "equipment"
                ? [{ key: "events", label: "Maintenance events", type: "bar" }]
                : [{ key: "qty", label: "Quantity", type: "bar" }]
            }
            grid
            legend={false}
            height={260}
            yAxisLabel={tab === "equipment" ? "Number of maintenance events" : "Quantity"}
          />
          <div className="mt-1 text-center text-xs text-gray-500">
            {tab === "equipment" ? "Time (Quarterly)" : "Time (months)"}
          </div>
        </div>

        {/* Table */}
        <div className="mt-6 rounded-lg border border-[#E6E6E6] bg-white">
          {/* Table header actions */}
          <div className="flex items-center justify-between gap-3 p-4">
            <div className="relative flex max-w-md flex-1 items-center rounded-lg border bg-white px-3 py-2">
              <Search className="mr-2 h-4 w-4 text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  tab === "equipment"
                    ? "Search by equipment name"
                    : tab === "medical"
                    ? "Search by item name, supplier, status"
                    : "Search by feed type, supplier, status"
                }
                className="w-full text-sm outline-none"
              />
            </div>
            {/* <button className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
              <FilterIcon className="h-4 w-4" />
              Filter
            </button> */}
          </div>

          {/* Scroll container for infinite load */}
          <div
            ref={scrollRef}
            onScroll={onScroll}
            className="max-h-[440px] overflow-auto border-t border-[#E6E6E6] content-wrapper"
          >
            <table className="w-full border-collapse text-sm">
              <thead className="bg-gray-100 text-left font-semibold text-gray-600">
                {tab === "feed" && (
                  <tr>
                    <th className="px-4 py-3">Feed type</th>
                    <th className="px-4 py-3">Current stock</th>
                    <th className="px-4 py-3">Date created</th>
                    <th className="px-4 py-3">Supplier</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Reorder point</th>
                    <th className="px-4 py-3">Estimated value</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                )}
                {tab === "medical" && (
                  <tr>
                    <th className="px-4 py-3">Item name</th>
                    <th className="px-4 py-3">Current stock</th>
                    <th className="px-4 py-3">Date created</th>
                    <th className="px-4 py-3">Supplier</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Reorder point</th>
                    <th className="px-4 py-3">Estimated value</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                )}
                {tab === "equipment" && (
                  <tr>
                    <th className="px-4 py-3">Equipment name</th>
                    <th className="px-4 py-3">Current stock</th>
                    <th className="px-4 py-3">Date created</th>
                    <th className="px-4 py-3">Supplier</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Reorder point</th>
                    <th className="px-4 py-3">Estimated value</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                )}
              </thead>

              <tbody className="text-gray-700">
                {filteredItems.map((item) => {
                  const status = getStatus(item.currentQuantity, item.reorderPoint);
                  const estimatedValue = currency(item.currentQuantity * item.purchasePrice);
                  
                  return (
                    <tr key={item.id} className="border-t border-[#E6E6E6] hover:bg-gray-50">
                      <td className="px-4 py-3">{item.name}</td>
                      <td className="px-4 py-3">
                        {item.currentQuantity.toFixed(1)} {item.unit}
                      </td>
                      <td className="px-4 py-3">{formatDate(item.createdAt)}</td>
                      <td className="px-4 py-3">{item.supplier}</td>
                      <td className={`px-4 py-3 font-medium ${statusPill(status)}`}>
                        {status}
                      </td>
                      <td className="px-4 py-3">
                        {item.reorderPoint} {item.unit}
                      </td>
                      <td className="px-4 py-3">{estimatedValue}</td>
                      <td className="px-4 py-3 text-right">
                        <button 
                          onClick={() => navigate(`/inventory/inventorydetails/${item.id}`, {
                            state: { item }
                          })}
                          className="rounded p-1 hover:bg-gray-200"
                        >
                          <EyeIcon className="h-4 w-4 text-gray-600" />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {/* Loader row */}
                {loadingMore && (
                  <tr>
                    <td colSpan={8} className="px-4 py-6">
                      <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400"></span>
                        <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400 [animation-delay:120ms]"></span>
                        <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400 [animation-delay:240ms]"></span>
                        <span>Loading more…</span>
                      </div>
                    </td>
                  </tr>
                )}

                {/* No data */}
                {!loadingMore && filteredItems.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-10 text-center text-sm text-gray-500">
                      No records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Inventory;