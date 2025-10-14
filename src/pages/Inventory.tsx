
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FileDown,
  PlusCircle,
  ChevronDown,
  Search,
  Filter as FilterIcon,
  MoreVertical,
} from "lucide-react";
import InventoryChart from "../Charts/InventoryChart";
import PageLayout from "../layout/PageLayout";
import { useNavigate } from "react-router-dom";

type TabKey = "feed" | "medical" | "equipment";

interface FeedRow {
  id: string;
  feedType: string;
  currentStockKg: number;
  dateCreated: string;
  lastUpdatedBy: string;
  lastUpdatedByRole: string;
  status: "In-stock" | "Expiring" | "Low stock";
  supplier: string;
  estimatedValue: string; 
  expirationDate?: string;
};

interface MedicalRow  {
  id: string;
  itemName: string;
  currentStock: number;
  dateCreated: string;
  lastUpdatedBy: string;
  lastUpdatedByRole: string;
  status: "In-stock" | "Expiring" | "Low stock";
  supplier: string;
  estimatedValue: string;
  expirationDate?: string;
};

interface EquipmentRow {
  id: string;
  equipmentName: string;
  condition: "Good" | "Fair" | "Poor";
  lastMaintenanceDate: string;
  lastUpdatedBy: string;
  lastUpdatedByRole: string;
  estimatedValue: string;
  nextMaintenanceDue: string;
};

const currency = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 })
    .format(n)
    .replace("NGN", "NGN ");

const makeMonths = (labels: string[], min = 10, max = 260) =>
  labels.map((m, i) => ({ month: m, qty: Math.round(min + ((i + 3) * 37) % (max - min)) }));

const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const quarterLabels = ["Jan - Mar", "Apr - Jun", "Jul - Sep", "Oct - Dec"];

const generateFeedRows = (offset: number, limit: number): FeedRow[] =>
  Array.from({ length: limit }).map((_, i) => {
    const idx = offset + i + 1;
    const feedTypes = ["Cattle Pellets", "Hay", "Mash", "Maize", "Silage"];
    const statuses: FeedRow["status"][] = ["In-stock", "Expiring", "Low stock"];
    const ft = feedTypes[idx % feedTypes.length];
    return {
      id: `feed-${idx}`,
      feedType: ft,
      currentStockKg: [700, 1000, 1400, 200, 350][idx % 5],
      dateCreated: "Jun. 14, 2025 09:32 AM",
      lastUpdatedBy: ["Mary Obinnaya", "John Chukwuma", "Rukky Suleiman", "Dele Odegabmi"][idx % 4],
      lastUpdatedByRole: ["Field data collector", "Farm keeper"][idx % 2],
      status: statuses[idx % statuses.length],
      supplier: ["Alhaji Musa", "John Doe", "Agro-supply ltd"][idx % 3],
      estimatedValue: currency([120000, 80000, 140000, 160000][idx % 4]),
      expirationDate: "Jun. 14, 2025",
    };
  });

const generateMedicalRows = (offset: number, limit: number): MedicalRow[] =>
  Array.from({ length: limit }).map((_, i) => {
    const idx = offset + i + 1;
    const items = ["Antibiotic X", "Dewormer Y", "Syringes", "FMD vaccine", "Vitamins"];
    const statuses: MedicalRow["status"][] = ["In-stock", "Expiring", "Low stock"];
    const it = items[idx % items.length];
    return {
      id: `med-${idx}`,
      itemName: it,
      currentStock: [700, 1000, 350, 500][idx % 4],
      dateCreated: "Jun. 14, 2025 09:32 AM",
      lastUpdatedBy: ["Mary Obinnaya", "John Chukwuma", "Rukky Suleiman", "Dele Odegabmi"][idx % 4],
      lastUpdatedByRole: ["Field data collector", "Farm keeper"][idx % 2],
      status: statuses[idx % statuses.length],
      supplier: ["Alhaji Musa", "John Doe"][idx % 2],
      estimatedValue: currency([120000, 80000, 160000, 140000][idx % 4]),
      expirationDate: "Jun. 14, 2025",
    };
  });

const generateEquipmentRows = (offset: number, limit: number): EquipmentRow[] =>
  Array.from({ length: limit }).map((_, i) => {
    const idx = offset + i + 1;
    const names = ["Tractor", "Milking Machine", "Generator", "Water Pump", "Harvester"];
    const conditions: EquipmentRow["condition"][] = ["Good", "Fair", "Poor"];
    return {
      id: `eq-${idx}`,
      equipmentName: names[idx % names.length],
      condition: conditions[idx % conditions.length],
      lastMaintenanceDate: "Jun. 14, 2025 09:32 AM",
      lastUpdatedBy: ["Mary Obinnaya", "John Chukwuma", "Rukky Suleiman", "Dele Odegabmi"][idx % 4],
      lastUpdatedByRole: ["Field data collector", "Farm keeper"][idx % 2],
      estimatedValue: currency([120000, 80000, 160000, 140000][idx % 4]),
      nextMaintenanceDue: "Jun. 14, 2025",
    };
  });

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
  const [list, setList] = useState<any[]>([]);
  const [page, setPage] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [openDropdownId, setOpenDropdownId] = useState(false);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const recordBtnRef = useRef<HTMLButtonElement | null>(null);

  const PAGE_SIZE = 10;
  const MAX_PAGES = 5; // simulate max 50 rows

  // Reset list when tab changes
  useEffect(() => {
    setList([]);
    setPage(0);
    setHasMore(true);
  }, [tab]);

  // Load initial or more
  useEffect(() => {
    const load = async () => {
      if (loadingMore) return;
      setLoadingMore(true);
      await new Promise((r) => setTimeout(r, 600)); // simulate fetch
      const offset = page * PAGE_SIZE;
      let rows: any[] = [];
      if (tab === "feed") rows = generateFeedRows(offset, PAGE_SIZE);
      if (tab === "medical") rows = generateMedicalRows(offset, PAGE_SIZE);
      if (tab === "equipment") rows = generateEquipmentRows(offset, PAGE_SIZE);
      setList((prev) => [...prev, ...rows]);
      setLoadingMore(false);
      if (page + 1 >= MAX_PAGES) setHasMore(false);
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, tab]);

  // Infinite scroll
  const onScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (!loadingMore && hasMore && el.scrollTop + el.clientHeight >= el.scrollHeight - 24) {
      setPage((p) => p + 1);
    }
  };

  // Chart data per tab
  const chartData = useMemo(() => {
    if (tab === "feed") return makeMonths(monthLabels, 10, 260).map((d) => ({ ...d, qty: d.qty }));
    if (tab === "medical")
      return makeMonths(monthLabels, 8, 220).map((d, _) => ({ month: d.month, qty: d.qty }));
    return quarterLabels.map((q, i) => ({ month: q, events: [45, 15, 12, 20][i] }));
  }, [tab]);

  // Summary cards (static demo values)
  const summary = useMemo(() => {
    if (tab === "feed")
      return [
        { title: "Total feed stock", value: "NGN 2,500,000", desc: "Current estimated value of all feed." },
        { title: "Feed item low stock alert", value: "3 items", desc: "Supplies below reorder point." },
        { title: "Feed consumed", value: "5,000 kg", desc: "Total feed consumed within period" },
      ];
    if (tab === "medical")
      return [
        { title: "Total medical supplies value", value: "NGN 800,000", desc: "Current estimated value of all medical supply" },
        { title: "Supplies low stock alert", value: "4 items", desc: "Supplies below reorder point." },
        { title: "Supplies expiring soon", value: "2 items", desc: "Medications nearing expiration." },
      ];
    return [
      { title: "Total equipment value", value: "NGN 2,200,000", desc: "Current estimated value of all equipment" },
      { title: "Equipment due maintenance", value: "1", desc: "Equipment due for servicing." },
    ];
  }, [tab]);

  // Filtered list by search
  const filtered = useMemo(() => {
    if (!search.trim()) return list;
    const s = search.toLowerCase();
    return list.filter((row) =>
      Object.values(row).some((v) => String(v).toLowerCase().includes(s))
    );
  }, [list, search]);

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
        <div className="w-full min-h-screen bg-[#f6faf7] px-5 py-5">
             {/* Header */}
            <div className="w-full mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">Inventory management</h3>
                <p className="text-sm text-gray-600">
                    Manage and track your farm’s feed, medical supplies, and equipment.
                </p>
                </div>
                <div className="flex gap-3  items-stretch md:items-center">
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
                          <button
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
                            Restock inventory
                          </button>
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
                  <p className="mt-1 text-lg font-semibold mt-4">NGN 5,500,000</p>
                  <p className="text-xs text-gray-500 mt-4">
                      Estimated total value of all current stock.
                  </p>
                </div>
                <div className="rounded-lg border border-[#E6E6E6] bg-white p-4">
                  <p className="text-xs text-gray-500">Low stock alert</p>
                  <p className="mt-1 text-lg font-semibold mt-4">7 items</p>
                  <p className="text-xs text-gray-500 mt-4">
                      Supplies below reorder point.
                  </p>
                </div>
                <div className="rounded-lg border border-[#E6E6E6] bg-white p-4">
                  <p className="text-xs text-gray-500">Equipment due maintenance</p>
                  <p className="mt-1 text-lg font-semibold mt-4">1</p>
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
                {summary.map((chart) => (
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
                data={
                    tab === "equipment"
                    ? chartData // {month: quarter label, events: number}
                    : chartData // {month, qty}
                }
                xKey="month"
                series={
                    tab === "equipment"
                    ? [{ key: "events", label: "Maintenance events", type: "bar" }]
                    : [{ key: "qty", label: "Quantity", type: "bar" }]
                }
                grid
                legend={false}
                height={260}
                yAxisLabel={tab === "equipment" ? "Number of maintenance events" : "Quantity (kg)"}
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
                <button className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm">
                    <FilterIcon className="h-4 w-4" />
                    Filter
                </button>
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
                        <th className="px-4 py-3">Current stock (kg)</th>
                        <th className="px-4 py-3">Date created</th>
                        <th className="px-4 py-3">Last updated by</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Supplier</th>
                        <th className="px-4 py-3">Estimated value (NGN)</th>
                        <th className="px-4 py-3">Expiration date</th>
                        <th className="px-4 py-3"></th>
                        </tr>
                    )}
                    {tab === "medical" && (
                        <tr>
                        <th className="px-4 py-3">Item name</th>
                        <th className="px-4 py-3">Current stock (units)</th>
                        <th className="px-4 py-3">Date created</th>
                        <th className="px-4 py-3">Last updated by</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Supplier</th>
                        <th className="px-4 py-3">Estimated value (NGN)</th>
                        <th className="px-4 py-3">Expiration date</th>
                        <th className="px-4 py-3"></th>
                        </tr>
                    )}
                    {tab === "equipment" && (
                        <tr>
                        <th className="px-4 py-3">Equipment name</th>
                        <th className="px-4 py-3">Condition</th>
                        <th className="px-4 py-3">Last maintenance date</th>
                        <th className="px-4 py-3">Last updated by</th>
                        <th className="px-4 py-3">Estimated value (NGN)</th>
                        <th className="px-4 py-3">Next maintenance due</th>
                        <th className="px-4 py-3"></th>
                        </tr>
                    )}
                    </thead>

                    <tbody className="text-gray-700">
                    {filtered.map((row: any) => {
                        if (tab === "feed") {
                        const r = row as FeedRow;
                        return (
                            <tr key={r.id} className="border-t border-[#E6E6E6] hover:bg-gray-50">
                            <td className="px-4 py-3">{r.feedType}</td>
                            <td className="px-4 py-3">{r.currentStockKg}</td>
                            <td className="px-4 py-3">{r.dateCreated}</td>
                            <td className="px-4 py-3">
                                <div>
                                <p className="font-medium">{r.lastUpdatedBy}</p>
                                <p className="text-xs text-gray-500">{r.lastUpdatedByRole}</p>
                                </div>
                            </td>
                            <td className={`px-4 py-3 font-medium ${statusPill(r.status)}`}>{r.status}</td>
                            <td className="px-4 py-3">{r.supplier}</td>
                            <td className="px-4 py-3">{r.estimatedValue}</td>
                            <td className="px-4 py-3">
                                <span
                                className={`rounded-md border px-2 py-1 ${
                                    r.status === "Expiring" ? "border-red-300 bg-red-50 text-red-600" : "border-gray-200"
                                }`}
                                >
                                {r.expirationDate}
                                </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                                <button className="rounded p-1 hover:bg-gray-200">
                                <MoreVertical className="h-4 w-4 text-gray-600" />
                                </button>
                            </td>
                            </tr>
                        );
                        }

                        if (tab === "medical") {
                        const r = row as MedicalRow;
                        return (
                            <tr key={r.id} className="border-t border-[#E6E6E6] hover:bg-gray-50">
                            <td className="px-4 py-3">{r.itemName}</td>
                            <td className="px-4 py-3">{r.currentStock}</td>
                            <td className="px-4 py-3">{r.dateCreated}</td>
                            <td className="px-4 py-3">
                                <div>
                                <p className="font-medium">{r.lastUpdatedBy}</p>
                                <p className="text-xs text-gray-500">{r.lastUpdatedByRole}</p>
                                </div>
                            </td>
                            <td className={`px-4 py-3 font-medium ${statusPill(r.status)}`}>{r.status}</td>
                            <td className="px-4 py-3">{r.supplier}</td>
                            <td className="px-4 py-3">{r.estimatedValue}</td>
                            <td className="px-4 py-3">
                                <span
                                className={`rounded-md border px-2 py-1 ${
                                    r.status === "Expiring" ? "border-red-300 bg-red-50 text-red-600" : "border-gray-200"
                                }`}
                                >
                                {r.expirationDate}
                                </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                                <button className="rounded p-1 hover:bg-gray-200">
                                <MoreVertical className="h-4 w-4 text-gray-600" />
                                </button>
                            </td>
                            </tr>
                        );
                        }

                        // equipment
                        const r = row as EquipmentRow;
                        return (
                        <tr key={r.id} className="border-t border-[#E6E6E6] hover:bg-gray-50">
                            <td className="px-4 py-3">{r.equipmentName}</td>
                            <td className="px-4 py-3">{r.condition}</td>
                            <td className="px-4 py-3">{r.lastMaintenanceDate}</td>
                            <td className="px-4 py-3">
                            <div>
                                <p className="font-medium">{r.lastUpdatedBy}</p>
                                <p className="text-xs text-gray-500">{r.lastUpdatedByRole}</p>
                            </div>
                            </td>
                            <td className="px-4 py-3">{r.estimatedValue}</td>
                            <td className="px-4 py-3">{r.nextMaintenanceDue}</td>
                            <td className="px-4 py-3 text-right">
                            <button className="rounded p-1 hover:bg-gray-200">
                                <MoreVertical className="h-4 w-4 text-gray-600" />
                            </button>
                            </td>
                        </tr>
                        );
                    })}

                    {/* Loader row */}
                    {loadingMore && (
                        <tr>
                        <td colSpan={9} className="px-4 py-6">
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
                    {!loadingMore && filtered.length === 0 && (
                        <tr>
                        <td colSpan={9} className="px-4 py-10 text-center text-sm text-gray-500">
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
