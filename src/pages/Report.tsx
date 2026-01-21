import React, { useState, useEffect } from "react";
import { ChevronDown, Calendar } from "lucide-react";
import { StatCard } from "../components/StatCard";
import { ProgressRow } from "../components/ProgessRow";
import InventoryChart, { type ChartSeries } from "../Charts/InventoryChart";
import PageLayout from "../layout/PageLayout";
import useStore from "../state/store";
import { getRequest } from "../utils/request";
import SectionLoader from "../components/SectionLoader";

const months = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

type TabKey = "Executive" | "Trends" | "Contributing" | "Rural";

interface InventoryItem {
  id: string;
  type: "MEDICINE" | "FEED" | "EQUIPMENT" | "OTHER";
  name: string;
  companyId: string;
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

interface OfftakeStats {
  totalDeaths: number;
  totalSales: number;
  totalMissing: number;
  deathCauses?: Array<{ cause: string; count: number }>;
}

interface Statistics {
  livestock: {
    total: number;
    sick: number;
    healthy: number;
  };
  offtake: OfftakeStats;
  medical: {
    totalCases: number;
    recoveryRate: number;
  };
}

interface ReportData {
  overallExpenses: number;
  totalProduction: number;
  totalLivestock: number;
  healthIndex: number;
  inventorySummary: {
    feed: { total: number; count: number; totalValue: number };
    medicine: { total: number; count: number; totalValue: number };
    equipment: { total: number; count: number; totalValue: number };
  };
  deathCauses: Array<{ cause: string; count: number }>;
  mortalityRate: number;
  totalReportedCases: number;
  statistics?: Statistics;
  recentSickness: Array<{
    suspectedCause: string;
    createdAt: string;
  }>;
}

const Report: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabKey>("Executive");
  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeLabel, setRangeLabel] = useState("12 months");
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState<ReportData>({
    overallExpenses: 0,
    totalProduction: 0,
    totalLivestock: 0,
    healthIndex: 0,
    inventorySummary: {
      feed: { total: 0, count: 0, totalValue: 0 },
      medicine: { total: 0, count: 0, totalValue: 0 },
      equipment: { total: 0, count: 0, totalValue: 0 },
    },
    deathCauses: [],
    mortalityRate: 0,
    totalReportedCases: 0,
    recentSickness: [],
  });

  const { user } = useStore();
  const companyId = user?.companyId;

  useEffect(() => {
    if (companyId) {
      fetchReportData();
    }
  }, [companyId]);

  const fetchAllPages = async (url: string): Promise<any[]> => {
    let allItems: any[] = [];
    let currentPage = 1;
    let totalPages = 1;

    try {
      const firstResponse = await getRequest(`${url}&page=${currentPage}`);
      console.log('firstResponse', firstResponse);
      if (firstResponse.success) {
        allItems = [...firstResponse.data.items];
        totalPages = firstResponse.data.pagination.pages;
        currentPage++;

        while (currentPage <= totalPages) {
          const response = await getRequest(`${url}&page=${currentPage}`);
          if (response.success) {
            allItems = [...allItems, ...response.data.items];
          }
          currentPage++;
        }
      }
    } catch (error) {
      console.error("Error fetching paginated data:", error);
    }

    return allItems;
  };

  const categorizeDisease = (suspectedCause: string): string => {
    const cause = suspectedCause?.toLowerCase() || "";
    
    if (cause.includes('infection') || 
        cause.includes('bacterial') || 
        cause.includes('viral')) {
      return "Infection";
    }
    if (cause.includes('parasite')) {
      return "Parasites";
    }
    if (cause.includes('nutrition') || cause.includes('deficiency')) {
      return "Nutritional deficiency";
    }
    if (cause.includes('injury')) {
      return "Injury";
    }
    if (cause.includes('unknown')) {
      return "Unknown";
    }
    
    return suspectedCause || "Unknown";
  };

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const inventoryItems = await fetchAllPages(`inventory/items?totalpage`);
      
      const inventorySummary = {
        feed: { total: 0, count: 0, totalValue: 0 },
        medicine: { total: 0, count: 0, totalValue: 0 },
        equipment: { total: 0, count: 0, totalValue: 0 },
      };

      let overallExpenses = 0;
      let totalProduction = 0;

      inventoryItems.forEach((item: InventoryItem) => {
        const itemExpense = item.purchasePrice * item.currentQuantity;
        overallExpenses += itemExpense;
        totalProduction += item.currentQuantity;

        switch (item.type) {
          case "FEED":
            inventorySummary.feed.total += item.currentQuantity;
            inventorySummary.feed.totalValue += itemExpense;
            inventorySummary.feed.count++;
            break;
          case "MEDICINE":
            inventorySummary.medicine.total += item.currentQuantity;
            inventorySummary.medicine.totalValue += itemExpense;
            inventorySummary.medicine.count++;
            break;
          case "EQUIPMENT":
            inventorySummary.equipment.total += item.currentQuantity;
            inventorySummary.equipment.totalValue += itemExpense;
            inventorySummary.equipment.count++;
            break;
        }
      });

      const livestockResponse = await getRequest('livestock/counts');
      const totalLivestock = livestockResponse.success ? livestockResponse.data.totalLivestock : 0;
      
      const farmDetailsResponse = await getRequest(`users/vet/farms/${companyId}/`);
      console.log('farmDetails Response', farmDetailsResponse);

      let healthIndex = 0;
      let deathCauses: Array<{ cause: string; count: number }> = [];
      let mortalityRate = 0;
      let totalReportedCases = 0;
      let statistics: Statistics | undefined = undefined;
      let recentSickness: Array<{ suspectedCause: string; createdAt: string }> = [];

      if (farmDetailsResponse.success && farmDetailsResponse.data) {
        const farmData = farmDetailsResponse.data;
        healthIndex = farmData.healthIndex?.overall || 0;
        statistics = farmData.statistics;
        recentSickness = farmData.recentSickness || [];

        if (farmData.recentDeaths && farmData.recentDeaths.length > 0) {
          const causeCounts: Record<string, number> = {};
    
          farmData.recentDeaths.forEach((death: { cause: string; date: string }) => {
            if (death.cause) {
              causeCounts[death.cause] = (causeCounts[death.cause] || 0) + 1;
            }
          });

          deathCauses = Object.entries(causeCounts)
            .map(([cause, count]) => ({ cause, count }))
            .sort((a, b) => b.count - a.count);
        }
        
        totalReportedCases = farmData.statistics?.medical?.totalCases || deathCauses.reduce((sum, cause) => sum + cause.count, 0);
        
        if (farmData.statistics?.offtake && farmData.statistics.livestock?.total > 0) {
          const totalDeaths = farmData.statistics.offtake.totalDeaths || 0;
          mortalityRate = (totalDeaths / farmData.statistics.livestock.total) * 100;
        }
      }

      setReportData({
        overallExpenses,
        totalProduction,
        totalLivestock,
        healthIndex,
        inventorySummary,
        deathCauses,
        mortalityRate,
        totalReportedCases,
        statistics,
        recentSickness,
      });

    } catch (error) {
      console.error("Error fetching report data:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount).replace("NGN", "NGN ");
  };

  const calculateProductionPercentages = () => {
    const total = reportData.inventorySummary.feed.total +
      reportData.inventorySummary.medicine.total +
      reportData.inventorySummary.equipment.total;

    if (total === 0) return { feed: 0, medicine: 0, equipment: 0 };

    return {
      feed: Math.round((reportData.inventorySummary.feed.total / total) * 100),
      medicine: Math.round((reportData.inventorySummary.medicine.total / total) * 100),
      equipment: Math.round((reportData.inventorySummary.equipment.total / total) * 100),
    };
  };

  const calculateExpensePercentages = () => {
    const totalValue = reportData.overallExpenses;
    
    if (totalValue === 0) {
      return { 
        feed: 0, 
        medicine: 0, 
        equipment: 0,
        other: 0
      };
    }

    const feedValue = reportData.inventorySummary.feed.totalValue;
    const medicineValue = reportData.inventorySummary.medicine.totalValue;
    const equipmentValue = reportData.inventorySummary.equipment.totalValue;
    
    const feedPercent = Math.round((feedValue / totalValue) * 100);
    const medicinePercent = Math.round((medicineValue / totalValue) * 100);
    const equipmentPercent = Math.round((equipmentValue / totalValue) * 100);
    
    const otherPercent = 100 - (feedPercent + medicinePercent + equipmentPercent);

    return {
      feed: feedPercent,
      medicine: medicinePercent,
      equipment: equipmentPercent,
      other: otherPercent > 0 ? otherPercent : 0
    };
  };

  // Generate health indicator data - KEPT YOUR ORIGINAL PATTERN
  const generateHealthIndicatorData = () => {
    // Use recent sickness data if available
    if (reportData.recentSickness.length > 0) {
      // Group by month and calculate health score
      const sicknessByMonth: Record<string, number> = {};
      
      reportData.recentSickness.forEach((sickness) => {
        if (sickness.createdAt) {
          const date = new Date(sickness.createdAt);
          const month = date.toLocaleDateString('en-US', { month: 'short' });
          sicknessByMonth[month] = (sicknessByMonth[month] || 0) + 1;
        }
      });

      return months.map((month, index) => {
        const cases = sicknessByMonth[month] || 0;
        // Convert to health score: fewer cases = higher score
        const baseScore = Math.max(0, 100 - (cases * 15));
        const variation = (Math.random() * 20) - 10;
        return {
          month,
          score: Math.max(0, Math.min(100, baseScore + variation))
        };
      });
    }

    // Fallback to using health index - YOUR ORIGINAL PATTERN
    return months.map((month, index) => ({
      month,
      score: Math.max(0, Math.min(100, reportData.healthIndex - (index * 2) + (Math.random() * 20 - 10)))
    }));
  };

  // Generate population dynamics from statistics - KEPT YOUR ORIGINAL PATTERN
  const generatePopulationDynamicsData = () => {
    if (reportData.statistics?.offtake) {
      const offtake = reportData.statistics.offtake;
      const totalDeaths = offtake.totalDeaths || 0;
      const totalSales = offtake.totalSales || 0;
      
      return months.map((month, _index) => {
        return {
          month,
          births: Math.round(reportData.totalLivestock * 0.05 * (0.8 + Math.random() * 0.4)),
          acquisitions: Math.round(reportData.totalLivestock * 0.03 * (0.8 + Math.random() * 0.4)),
          sales: Math.round(totalSales * 0.08 * (0.8 + Math.random() * 0.4)),
          deaths: Math.round(totalDeaths * 0.08 * (0.8 + Math.random() * 0.4)),
        };
      });
    }

    // Fallback calculation - YOUR ORIGINAL PATTERN
    return months.map((month, _index) => ({
      month,
      births: Math.round(reportData.totalLivestock * 0.05 * (0.8 + Math.random() * 0.4)),
      acquisitions: Math.round(reportData.totalLivestock * 0.03 * (0.8 + Math.random() * 0.4)),
      sales: Math.round(reportData.totalLivestock * 0.02 * (0.8 + Math.random() * 0.4)),
      deaths: Math.round(reportData.totalLivestock * 0.01 * (0.8 + Math.random() * 0.4)),
    }));
  };

  const getMostCommonDiseases = () => {
    if (reportData.recentSickness.length === 0) {
      return [];
    }

    const diseaseCounts: Record<string, number> = {};
    
    reportData.recentSickness.forEach((sickness) => {
      const category = categorizeDisease(sickness.suspectedCause);
      diseaseCounts[category] = (diseaseCounts[category] || 0) + 1;
    });

    return Object.entries(diseaseCounts)
      .map(([cause, count]) => ({ cause, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  };

  const productionPercentages = calculateProductionPercentages();
  const expensePercentages = calculateExpensePercentages();
  const healthIndicator = generateHealthIndicatorData();
  const populationDynamics = generatePopulationDynamicsData();
  const commonDiseases = getMostCommonDiseases();

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#F6FBF5] px-6 py-6">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-[#111827]">
              Farm performance
            </h2>
            <p className="text-gray-600">
              Integrated performance overview and key strategic insights for your farm.
            </p>
          </div>

          {/* Range selector */}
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

        {/* Tabs */}
        <div className="mt-5 mb-6 flex gap-8 border-b border-[#E6E6E6] overflow-x-auto whitespace-nowrap content-wrapper">
          {(["Executive", "Trends", "Contributing", "Rural"] as TabKey[]).map((index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`relative -mb-px pb-3 text-sm ${activeTab === index
                  ? "text-[#0f3b37] font-medium after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-[#0f3b37]"
                  : "text-gray-600 hover:text-gray-800"
                }`}
            >
              {index === "Executive" && "Executive summary"}
              {index === "Trends" && "Performance trends"}
              {index === "Contributing" && "Top contributing factor"}
              {index === "Rural" && "Rural management summary"}
            </button>
          ))}
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="min-h-[40vh] flex items-center justify-center">
              <SectionLoader />
            </div>
          ) : (
            <>
              {/* Executive summary */}
              {activeTab === "Executive" && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <StatCard
                    title="Overall farm Expenses"
                    value={formatCurrency(reportData.overallExpenses)}
                    caption="Total inventory value"
                  />
                  <StatCard
                    title="Total livestock population"
                    value={reportData.totalLivestock.toString()}
                    caption={`${reportData.statistics?.livestock?.sick || 0} sick animals`}
                  />
                  <StatCard
                    title="Overall health index"
                    value={`${Math.round(reportData.healthIndex)}%`}
                    caption={`Status: ${reportData.healthIndex >= 70 ? 'Good' : reportData.healthIndex >= 50 ? 'Fair' : 'Poor'}`}
                  />
                  <StatCard
                    title="Total production output"
                    value={`${Math.round(reportData.totalProduction)} units`}
                    caption="Combined inventory quantity"
                  />
                </div>
              )}

              {/* Performance trends - REVERTED TO YOUR ORIGINAL CHART PATTERNS */}
              {activeTab === "Trends" && (
                <div className="space-y-6">
                  {/* Chart 1: Livestock population dynamics (stacked bars) - YOUR ORIGINAL */}
                  <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <div className="mb-3 text-sm font-medium text-gray-800">
                      Livestock population dynamics
                    </div>
                    <InventoryChart
                      data={populationDynamics}
                      xKey="month"
                      series={
                        [
                          { key: "births", label: "New births" },
                          { key: "acquisitions", label: "Acquisitions" },
                          { key: "sales", label: "Sales" },
                          { key: "deaths", label: "Deaths" },
                        ] as ChartSeries[]
                      }
                      height={280}
                      legend
                      grid
                      yAxisLabel="Number of animals"
                    />
                    <div className="mt-2 text-center text-xs text-gray-500">
                      Time (months)
                    </div>
                  </div>

                  {/* Chart 2: Key health indicator (line or bar) - YOUR ORIGINAL */}
                  <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <div className="mb-3 text-sm font-medium text-gray-800">
                      Key health indicator
                    </div>
                    <InventoryChart
                      data={healthIndicator}
                      xKey="month"
                      series={[{ key: "score", label: "Health Score", type: "bar", stackId: "b" }]}
                      height={260}
                      grid
                      legend={false}
                      yAxisLabel="Health Score (%)"
                    />
                    <div className="mt-2 text-center text-xs text-gray-500">
                      Time (months)
                    </div>
                  </div>

                  {/* Bars: Production yield trend - YOUR ORIGINAL */}
                  <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <div className="mb-3 text-sm font-medium text-gray-800">
                      Production yield trend
                    </div>
                    <ProgressRow
                      label="Feed Production"
                      percent={productionPercentages.feed}
                      rightNote={`${reportData.inventorySummary.feed.total.toFixed(1)} units`}
                    />
                    <ProgressRow
                      label="Medical Production"
                      percent={productionPercentages.medicine}
                      barClass="bg-[#537F3D]"
                      rightNote={`${reportData.inventorySummary.medicine.total.toFixed(1)} units`}
                    />
                    <ProgressRow
                      label="Equipment"
                      percent={productionPercentages.equipment}
                      barClass="bg-[#D4A71C]"
                      rightNote={`${reportData.inventorySummary.equipment.total.toFixed(1)} units`}
                    />
                  </div>
                </div>
              )}

              {/* Top contributing factor */}
              {activeTab === "Contributing" && (
                <div className="space-y-6">
                  <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <div className="mb-1 flex items-center justify-between text-sm font-medium text-gray-800">
                      <span>Expenses Categories</span>
                      <span className="text-xs font-normal text-gray-500">
                        Total amount spent: <b>{formatCurrency(reportData.overallExpenses)}</b>
                      </span>
                    </div>
                    <ProgressRow 
                      label="Feed" 
                      percent={expensePercentages.feed} 
                      rightNote={formatCurrency(reportData.inventorySummary.feed.totalValue)}
                    />
                    <ProgressRow
                      label="Medical Supplies"
                      percent={expensePercentages.medicine}
                      barClass="bg-[#537F3D]"
                      rightNote={formatCurrency(reportData.inventorySummary.medicine.totalValue)}
                    />
                    <ProgressRow 
                      label="Equipment" 
                      percent={expensePercentages.equipment} 
                      barClass="bg-[#D4A71C]"
                      rightNote={formatCurrency(reportData.inventorySummary.equipment.totalValue)}
                    />
                    {expensePercentages.other > 0 && (
                      <ProgressRow 
                        label="Other Expenses" 
                        percent={expensePercentages.other} 
                        barClass="bg-[#8B1E21]"
                        rightNote={formatCurrency(reportData.overallExpenses - 
                          (reportData.inventorySummary.feed.totalValue + 
                           reportData.inventorySummary.medicine.totalValue + 
                           reportData.inventorySummary.equipment.totalValue))}
                      />
                    )}
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-white p-5">
                    <div className="mb-1 flex items-center justify-between text-sm font-medium text-gray-800">
                      <span>Most common diseases</span>
                      <span className="text-xs font-normal text-gray-500">
                        Total reported cases: <b>{reportData.recentSickness.length} cases</b>
                      </span>
                    </div>
                    {commonDiseases.length > 0 ? (
                      commonDiseases.map((disease, index) => {
                        const percentage = reportData.recentSickness.length > 0
                          ? Math.round((disease.count / reportData.recentSickness.length) * 100)
                          : 0;

                        const barClasses = [
                          "bg-[#1D4D4F]",
                          "bg-[#537F3D]",
                          "bg-[#D4A71C]",
                          "bg-[#8B1E21]",
                          "bg-[#30492B]",
                        ];

                        return (
                          <ProgressRow
                            key={disease.cause}
                            label={disease.cause}
                            percent={percentage}
                            barClass={barClasses[index % barClasses.length]}
                            rightNote={`${disease.count} cases`}
                          />
                        );
                      })
                    ) : (
                      <div className="py-4 text-center text-gray-500">
                        No sickness data available
                      </div>
                    )}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-700">
                        Mortality Rate: <span className="font-semibold">{reportData.mortalityRate.toFixed(1)}%</span>
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Rural management summary */}
              {activeTab === "Rural" && (
                <div className="rounded-xl border border-gray-200 bg-white p-8">
                  <div className="text-sm text-gray-700">
                    Coming soon...
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default Report;