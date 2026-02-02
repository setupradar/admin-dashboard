import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FileDown,
  PlusCircle,
  ChevronDown,
  Search,
  EyeIcon,
} from "lucide-react";
import InventoryChart from "../Charts/InventoryChart";
import PageLayout from "../layout/PageLayout";
import { useNavigate } from "react-router-dom";
import { getRequest } from "../utils/request.utils";
import SectionLoader from "../components/SectionLoader";
import { createCSVExportHandler, type CSVHeader } from "../utils/csvExport.utils";
import { toast } from "react-toastify";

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

// const makeMonths = (labels: string[], min = 10, max = 260) =>
//   labels.map((m, i) => ({ month: m, qty: Math.round(min + ((i + 3) * 37) % (max - min)) }));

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
  const [_totalItems, setTotalItems] = useState(0);
  const [openDropdownId, setOpenDropdownId] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const recordBtnRef = useRef<HTMLButtonElement | null>(null);

  const inventoryCSVHeaders:CSVHeader[] = [
    { key: "name", label: "Item Name" },
    { key: "type", label: "Item Type" },
    { key: "currentQuantity", label: "Current Quantity" },
    { key: "unit", label: "Unit" },
    { key: "purchasePrice", label: "Purchase Price" },
    { key: "reorderPoint", label: "Reorder Point" },
    { key: "supplier", label: "Supplier" },
    { key: "estimatedValue", label: "Estimated Value" },
    { key: "status", label: "Status" },
    { key: "notes", label: "Notes" },
    { key: "createdAt", label: "Date Created" },
    { key: "updatedAt", label: "Last Updated" },
  ];

   const handleCSVExport = createCSVExportHandler(allItems, {
    filename: 'inventory_records',
    headers: inventoryCSVHeaders,
    transformData: (data) => {
      return data.map(item => {
        const status = getStatus(item.currentQuantity, item.reorderPoint);
        const estimatedValue = item.currentQuantity * item.purchasePrice;
        
        return {
          ...item,
          estimatedValue: currency(estimatedValue),
          status: status,
          purchasePrice: currency(item.purchasePrice),
          createdAt: formatDate(item.createdAt),
          updatedAt: formatDate(item.updatedAt),
          currentQuantity: `${item.currentQuantity.toFixed(1)} ${item.unit}`,
          reorderPoint: `${item.reorderPoint} ${item.unit}`
        };
      });
    },
    onSuccess: (filename, recordCount) => {
      toast.success(`Exported ${recordCount} inventory records to ${filename}.csv`);
    },
    onError: (error) => {
      toast.error(`Failed to export CSV: ${error.message}`);
    }
  });


  const handleExportClick = async () => {
    if (allItems.length === 0) {
      toast.error('No inventory data available to export');
      return;
    }
    
    setIsExporting(true);
    try {
      await handleCSVExport();
    } finally {
      setIsExporting(false);
    }
  };


  const fetchItems = async (page: number = 1, append: boolean = false) => {
    if (page === 1) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const response = await getRequest(`inventory/items?page=${page}`) as ApiResponse;
      console.log("Fetched inventory items:", response);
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

  useEffect(() => {
    fetchItems(1, false);
  }, []);

  const loadMoreItems = () => {
    if (loadingMore || currentPage >= totalPages) return;
    fetchItems(currentPage + 1, true);
  };

  const calculateSummaries = useMemo(() => {
    const totalInventoryValue = allItems.reduce((sum, item) =>
      sum + (item.currentQuantity * item.purchasePrice), 0
    );
    const lowStockCount = allItems.filter(item =>
      item.currentQuantity <= item.reorderPoint
    ).length;

    const equipmentMaintenanceCount = allItems.filter(item =>
      item.type === "EQUIPMENT" && item.currentQuantity <= item.reorderPoint
    ).length;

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

    const medicalItems = allItems.filter(item => item.type === "MEDICINE");
    // console.log("Medical Items:", medicalItems);
    const medicalTotalValue = medicalItems.reduce((sum, item) =>
      sum + (item.currentQuantity * item.purchasePrice), 0
    );
    const medicalLowStockCount = medicalItems.filter(item =>
      item.currentQuantity <= item.reorderPoint
    ).length;

    const equipmentItems = allItems.filter(item => item.type === "EQUIPMENT");
    const equipmentTotalValue = equipmentItems.reduce((sum, item) =>
      sum + (item.currentQuantity * item.purchasePrice), 0
    );

    return {
      overall: {
        totalValue: totalInventoryValue,
        lowStockCount,
        equipmentMaintenanceCount,
      },
      feed: {
        totalValue: feedTotalValue,
        lowStockCount: feedLowStockCount,
        totalQuantity: feedTotalQuantity,
      },
      medical: {
        totalValue: medicalTotalValue,
        lowStockCount: medicalLowStockCount,
      },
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

  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (!loadingMore && currentPage < totalPages &&
      el.scrollTop + el.clientHeight >= el.scrollHeight - 100) {
      loadMoreItems();
    }
  };
  const formatMonth = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short' });
};


const getLastMonths = (monthsCount: number): Array<{month: string, index: number}> => {
  const months = [];
  const now = new Date();
  
  for (let i = monthsCount - 1; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      month: date.toLocaleDateString('en-US', { month: 'short' }),
      index: i
    });
  }
  
  return months;
};

  const chartData = useMemo(() => {
  if (filteredByTab.length === 0) {
    return [];
  }

  // For Equipment tab - show current quantity per equipment
  if (tab === "equipment") {
    const equipmentData = filteredByTab
      .filter(item => item.type === "EQUIPMENT")
      .sort((a, b) => b.currentQuantity - a.currentQuantity)
      .slice(0, 8) // Limit to top 8 equipment for readability
      .map(item => ({
        name: item.name,
        quantity: item.currentQuantity,
        unit: item.unit,
        updatedAt: formatDate(item.updatedAt),
        month: formatMonth(item.updatedAt) 
      }));

    const monthlyData = equipmentData.reduce((acc, item) => {
      const month = item.month;
      if (!acc[month]) {
        acc[month] = {
          month,
          events: 0,
          equipment: []
        };
      }
      acc[month].events += 1; // Count equipment updates
      acc[month].equipment.push(item.name);
      return acc;
    }, {} as Record<string, any>);

    return Object.values(monthlyData).map((data: any) => ({
      month: data.month,
      events: data.events,
      equipmentCount: data.events
    }));
  }

  // For Feed and Medical tabs - show current quantity per item over time
  if (tab === "feed" || tab === "medical") {
    // Get items for this tab and sort by updatedAt (most recent first)
    const items = filteredByTab
      .filter(item => tab === "feed" ? item.type === "FEED" : item.type === "MEDICINE")
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
      // .slice(0, 10); // Limit to 10 items for readability

    // If we have items, create data points for each
    if (items.length > 0) {
      // Group by month to see trends
      const monthlyData = items.reduce((acc, item) => {
        const month = formatMonth(item.updatedAt);
        const monthKey = month;
        
        if (!acc[monthKey]) {
          acc[monthKey] = {
            month: monthKey,
            totalQuantity: 0,
            itemCount: 0,
            items: []
          };
        }
        
        acc[monthKey].totalQuantity += item.currentQuantity;
        acc[monthKey].itemCount += 1;
        acc[monthKey].items.push({
          name: item.name,
          quantity: item.currentQuantity
        });
        
        return acc;
      }, {} as Record<string, any>);

      // Convert to array and sort by month
      const monthlyArray = Object.values(monthlyData);
      
      // If we don't have enough months, create a time series
      if (monthlyArray.length < 3) {
        // Get last 6 months of data for items
        const last6Months = getLastMonths(6);
        
        return last6Months.map(monthData => {
          // Find items updated in this month
          const monthItems = items.filter(item => 
            formatMonth(item.updatedAt) === monthData.month
          );
          
          return {
            month: monthData.month,
            qty: monthItems.reduce((sum, item) => sum + item.currentQuantity, 0),
            itemCount: monthItems.length
          };
        });
      }

      return monthlyArray.map((data: any) => ({
        month: data.month,
        qty: data.totalQuantity,
        itemCount: data.itemCount
      }));
    }
  }

  // Fallback: If no real data, return empty
  return [];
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

  // if (loading && currentPage === 1) {
  //   return (
  //     <PageLayout>
  //       <div className="flex w-full min-h-screen bg-[#f6faf7] justify-center items-center px-5 py-5">
  //         <SectionLoader />
  //       </div>
  //     </PageLayout>
  //   );
  // }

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
            <button 
              onClick={handleExportClick}
              disabled={isExporting || allItems.length === 0}
              className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${
                isExporting || allItems.length === 0 
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:bg-gray-50'
              }`}
            >
              {isExporting ? (
                <div className="w-4 h-4 border-2 border-gray-300 border-t-[#1D4D4F] rounded-full animate-spin" />
              ) : (
                <FileDown className="h-4 w-4" />
              )}
              Export CSV
              {allItems.length > 0 && ` (${allItems.length})`}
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

        { loading && currentPage === 1 ? (
            <div className="min-h-[40vh] flex items-center justify-center">
              <SectionLoader />
            </div>
          ) : (
          <>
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
              className={`relative -mb-px pb-3 text-sm ${tab === index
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

        <div className="mt-6 rounded-lg border border-[#E6E6E6] bg-white p-5">
          <p className="mb-4 text-sm font-medium text-gray-700">
            {tab === "feed" && `Feed usage patterns over time (${filteredByTab.length} items)`}
            {tab === "medical" && `Consumption patterns of medical supplies (${filteredByTab.length} items)`}
            {tab === "equipment" && `Equipment maintenance history (${filteredByTab.length} items)`}
          </p>
          
          {chartData.length > 0 ? (
            <>
              <InventoryChart
                data={chartData}
                xKey="month"
                series={
                  tab === "equipment"
                    ? [{ key: "events", label: "Maintenance priority", type: "bar" }]
                    : [{ key: "qty", label: "Quantity in stock", type: "bar" }]
                }
                grid
                legend={false}
                height={260}
                yAxisLabel={tab === "equipment" ? "Maintenance priority (lower = higher)" : ""}
              />
              <div className="mt-1 text-center text-xs text-gray-500">
                {tab === "equipment" 
                  ? "Equipment items (sorted by maintenance need)" 
                  : "Top items by current stock quantity"}
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-64">
              <p className="text-gray-500">No data available for chart</p>
            </div>
          )}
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
          </div>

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
                          onClick={() => navigate(`/inventory/${item.id}`, {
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
        </>
        )}
      </div>
    </PageLayout>
  );
};

export default Inventory;