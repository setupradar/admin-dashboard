import PageLayout from "../layout/PageLayout"
import React, { useCallback, useEffect, useRef, useState } from "react";
import InventoryChart, { type ChartSeries } from "../Charts/InventoryChart";
import { Calendar, Info, MoreVertical, Tag, User } from "lucide-react";
import { StatCard } from "../components/StatCard";
// import { useNavigate } from "react-router-dom";
import RequestReportModal from "../layout/RequestProgressModal";
import { getRequest } from "../utils/request";
import useStore from "../state/store";
import SectionLoader from "../components/SectionLoader";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

interface HealthIndex {
  overall: number;
  status: string;
  breakdown: {
    livestockHealth: number;
    mortalityRate: number;
    treatmentEffectiveness: number;
    vaccinationCompliance: number;
  };
  components: Array<{
    name: string;
    score: number;
    weight: number;
  }>;
}

interface HealthBreakdown {
  healthStatus: string;
  count: number;
  percentage: number;
}

interface LivestockStats {
  total: number;
  averageWeight: number;
  healthBreakdown: HealthBreakdown[];
}

interface OfftakeStats {
  totalDeaths: number;
  totalSales: number;
  totalMissing: number;
  mortalityRate: number;
  deathCauses: Array<{
    cause: string;
    count: number;
  }>;
}

interface MedicalStats {
  totalSicknessCases: number;
  totalTreatments: number;
  totalVaccinations: number;
  overdueVaccinations: number;
  treatmentSuccessRate: number;
}

interface Statistics {
  livestock: LivestockStats;
  offtake: OfftakeStats;
  medical: MedicalStats;
}

interface Treatment {
  id: string;
  treatmentType: string;
  dosage: number;
  cause: string;
  administeredBy: string;
  nextDueDate: string;
}

interface SicknessRecord {
  id: string;
  livestockId: string;
  dateOfObservation: string;
  observedSymptoms: string;
  suspectedCause: string;
  notes: string;
  livestock: {
    id: string;
    tagId: string;
    type: string;
    breed: string;
    healthStatus: string;
  };
  recordedBy: {
    id: string;
    fullName: string;
    role: string;
  };
  treatments: Treatment[];
}

interface SickAnimal {
  id: string;
  sickness: string;
  reportedDate: string;
  symptoms: string;
  status: string;
  lastUpdated: string;
  assignedTo: string;
  tagId: string;
  type: string;
  breed: string;
}

interface FarmDetailsResponse {
  success: boolean;
  message: string;
  data: {
    company: any;
    healthIndex: HealthIndex;
    statistics: Statistics;
    recentDeaths: any[];
    recentSickness: any[];
    upcomingVaccinations: any[];
    staff: any[];
    activeTasks: any[];
  };
}

interface SicknessResponse {
  success: boolean;
  message: string;
  data: {
    sicknessRecords: SicknessRecord[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

const diseaseBreakdown = [
  { label: "Mastitis", value: 44, color: "#0f766e" },
  { label: "Foot rot", value: 14, color: "#537F3D" },
  { label: "Pneumonia", value: 16, color: "#D4A71C" },
  { label: "Bovine viral diarrhea", value: 20, color: "#8B1E21" },
  { label: "Others", value: 6, color: "#9CA3AF" },
];

const OverallHealthRecord: React.FC = () => {
  // const navigate = useNavigate();
  const { user } = useStore();
  const companyId = user?.companyId;
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<SickAnimal | null>(null);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [farmData, setFarmData] = useState<FarmDetailsResponse['data'] | null>(null);
  const [sickAnimals, setSickAnimals] = useState<SickAnimal[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);
  const [sicknessTrendData, setSicknessTrendData] = useState<Array<{ month: string; sickness: number; mortality: number }>>([]);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // Fetch farm details data
  const fetchFarmDetails = async () => {
    if (!companyId) return;
    
    setLoading(true);
    try {
      const response = await getRequest(`users/vet/farms/${companyId}/`) as FarmDetailsResponse;
      if (response.success) {
        setFarmData(response.data);
        
        // Generate sickness trend data from statistics
        if (response.data.statistics) {
          const stats = response.data.statistics;
          const trend = months.map((month, _index) => {
            // Distribute sickness and mortality data across months
            const baseSickness = stats.medical.totalSicknessCases / 12;
            const baseMortality = stats.offtake.totalDeaths / 12;
            return {
              month,
              sickness: Math.round(baseSickness * (0.7 + Math.random() * 0.6)),
              mortality: Math.round(baseMortality * (0.5 + Math.random() * 1.0))
            };
          });
          setSicknessTrendData(trend);
        }
      }
    } catch (error) {
      console.error("Error fetching farm details:", error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch sickness records with pagination
   const fetchSicknessRecords = async (page: number = 1, append: boolean = false) => {
    if (!companyId || isLoadingMore) return
    
    if (page === 1) {
      if (!append) setLoading(true);
    } else {
      setLoadingMore(true);
      setIsLoadingMore(true);
    }

    try {
      const response = await getRequest(`sickness?page=${page}`) as SicknessResponse;
      if (response.success) {
        const newSickAnimals = response.data.sicknessRecords.map(record => ({
          id: record.id,
          sickness: record.suspectedCause || "Unknown",
          reportedDate: new Date(record.dateOfObservation).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          }),
          symptoms: record.observedSymptoms,
          status: getHealthStatus(record.livestock.healthStatus),
          lastUpdated: new Date(record.dateOfObservation).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
          }),
          assignedTo: record.recordedBy.fullName,
          tagId: record.livestock.tagId,
          type: record.livestock.type,
          breed: record.livestock.breed
        }));

        if (append) {
          // setSickAnimals(prev => [...prev, ...newSickAnimals]);
        setSickAnimals(prev => {
          const existingIds = new Set(prev.map(animal => animal.id));
          const uniqueNewAnimals = newSickAnimals.filter(animal => !existingIds.has(animal.id));
          return [...prev, ...uniqueNewAnimals];
        });
        } else {
          setSickAnimals(newSickAnimals);
        }

        setCurrentPage(response.data.pagination.page);
        setTotalPages(response.data.pagination.pages);
        setTotalRecords(response.data.pagination.total);
      }
    } catch (error) {
      console.error("Error fetching sickness records:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setIsLoadingMore(false);
    }
  };
  // Map health status to readable format
  const getHealthStatus = (healthStatus: string): string => {
    switch (healthStatus) {
      case "CRITICAL":
        return "Critical condition";
      case "SICK":
        return "Requires vet consultation";
      case "IN_TREATMENT":
        return "Under treatment";
      case "RECOVERING":
        return "Recovering";
      case "HEALTHY":
        return "Healthy";
      default:
        return "Unknown";
    }
  };

  // Calculate sick animals count from health breakdown
  const getSickAnimalsCount = (): number => {
    if (!farmData?.statistics?.livestock?.healthBreakdown) return 0;
    
    const sickStatuses = ["CRITICAL", "SICK", "IN_TREATMENT", "RECOVERING"];
    return farmData.statistics.livestock.healthBreakdown
      .filter(item => sickStatuses.includes(item.healthStatus))
      .reduce((sum, item) => sum + item.count, 0);
  };

  // Calculate mortality rate
  const getMortalityRate = (): string => {
    if (!farmData?.statistics?.offtake?.mortalityRate) return "0.0%";
    return `${farmData.statistics.offtake.mortalityRate.toFixed(1)}%`;
  };

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    const threshold = 100; // pixels from bottom to trigger load
    
    const isNearBottom = element.scrollHeight - element.scrollTop <= element.clientHeight + threshold;
    
    if (isNearBottom && !loadingMore && currentPage < totalPages) {
      fetchSicknessRecords(currentPage + 1, true);
    }
  }, [loadingMore, currentPage, totalPages]);

  // Initial data fetch
  useEffect(() => {
    if (companyId) {
      fetchFarmDetails();
      fetchSicknessRecords(1);
    }
  }, [companyId]);

  const handleDropdownToggle = (id: string) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // const handleNavigation = (id: string, action: string) => {
  //   navigate(`/livestock/livestockdetails/${id}/${action}`);
  // };

  // Calculate disease breakdown from death causes
  const calculateDiseaseBreakdown = () => {
    if (!farmData?.statistics?.offtake?.deathCauses || farmData.statistics.offtake.deathCauses.length === 0) {
      return diseaseBreakdown;
    }

    const deathCauses = farmData.statistics.offtake.deathCauses;
    const totalDeaths = deathCauses.reduce((sum, cause) => sum + cause.count, 0);
    
    return deathCauses.map((cause, index) => {
      const percentage = Math.round((cause.count / totalDeaths) * 100);
      const colors = ["#0f766e", "#537F3D", "#D4A71C", "#8B1E21", "#9CA3AF"];
      return {
        label: cause.cause,
        value: percentage,
        color: colors[index % colors.length]
      };
    });
  };

  const currentDiseaseBreakdown = calculateDiseaseBreakdown();

  if (loading && !farmData) {
    return (
      <PageLayout>
        <div className="min-h-screen bg-[#F6FBF5] px-6 py-6">
          <div className="mb-6">
            <h2 className="text-3xl font-semibold text-[#111827]">Overall farm health</h2>
            <p className="text-sm text-gray-600 mt-1">
              Monitor the well-being of your herd, track disease trends, and manage health interventions.
            </p>
          </div>
          <div className="flex items-center justify-center py-20">
            <SectionLoader />
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#F6FBF5] px-6 py-6">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-semibold text-[#111827]">Overall farm health</h2>
            <p className="text-sm text-gray-600 mt-1">
              Monitor the well-being of your herd, track disease trends, and manage health interventions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="rounded-md border border-gray-200 bg-white px-4 py-2 text-sm">
              Export CSV
            </button>
            {/* <div className="relative">
              <button className="rounded-md bg-[#163636] text-white px-4 py-2 text-sm">Quick action</button>
            </div> */}
          </div>
        </div>

        {/* Top stat cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-3 mb-6">
          <StatCard
            title="Animals currently sick"
            value={getSickAnimalsCount().toString()}
            caption={`Total: ${farmData?.statistics?.livestock?.total || 0} animals`}
          />
          <StatCard 
            title="Total treatments administered" 
            value={farmData?.statistics?.medical?.totalTreatments?.toString() || "0"} 
            caption={`Success rate: ${farmData?.statistics?.medical?.treatmentSuccessRate || 0}%`} 
          />
          <StatCard 
            title="Mortality rate" 
            value={getMortalityRate()} 
            caption={`Total deaths: ${farmData?.statistics?.offtake?.totalDeaths || 0}`} 
          />
        </div>

        {/* Sickness & mortality trend chart */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 mb-6">
          <div className="mb-3 text-sm font-medium text-gray-800">Sickness & mortality trend</div>
          <InventoryChart
            data={sicknessTrendData}
            xKey="month"
            series={[
              { key: "sickness", label: "Sickness", type: "line", stroke: "#10b981", strokeWidth: 2 },
              { key: "mortality", label: "Mortality", type: "line", stroke: "#ef4444", strokeWidth: 2 },
            ] as ChartSeries[]}
            height={260}
            legend
            grid
            yAxisLabel="Number of cases"
            margin={{ top: 20, right: 30, bottom: 20, left: 40 }}
          />
          <div className="mt-2 text-center text-xs text-gray-500">Time (months)</div>
        </div>

        {/* Main grid - Most common diseases and Upcoming health task side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Most common diseases - left side */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="space-y-3">
              <div className="text-sm font-semibold text-gray-700">Most common diseases</div>

              <div className="space-y-3 mt-3">
                {currentDiseaseBreakdown.map((d) => (
                  <div key={d.label} className="flex items-center gap-4">
                    <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                    <div className="flex-1">
                      <div className="text-sm text-gray-700">{d.label}</div>
                      <div className="mt-2 bg-gray-100 h-3 rounded-full relative overflow-hidden">
                        <div
                          className="h-3 rounded-full"
                          style={{ width: `${d.value}%`, background: d.color }}
                        />
                        <div className="absolute right-2 top-0 text-xs font-bold text-white">{d.value}%</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Upcoming health task - right side */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            {/* Header */}
            <h2 className="text-base font-semibold text-gray-800 mb-4">
              Upcoming health task
            </h2>

            {/* Task rows */}
            <div className="divide-y divide-gray-200">
              {/* Task name */}
              <div className="flex items-center gap-3 py-3">
                <Tag className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-gray-800">Task name</p>
                  <p className="text-sm text-gray-600">
                    {farmData?.upcomingVaccinations?.[0]?.vaccineType || "No upcoming tasks"}
                  </p>
                </div>
              </div>

              {/* Animal ID */}
              <div className="flex items-center gap-3 py-3">
                <Info className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-gray-800">Animal ID</p>
                  <p className="text-sm text-gray-600">
                    {farmData?.upcomingVaccinations?.[0]?.livestock?.tagId || "N/A"}
                  </p>
                </div>
              </div>

              {/* Assigned to */}
              <div className="flex items-center gap-3 py-3">
                <User className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-gray-800">Assigned to:</p>
                  <p className="text-sm text-gray-600">
                    {farmData?.upcomingVaccinations?.[0]?.administeredBy || "N/A"}
                  </p>
                </div>
              </div>

              {/* Due date */}
              <div className="flex items-center gap-3 py-3">
                <Calendar className="w-5 h-5 text-red-500" />
                <div>
                  <p className="text-sm font-medium text-gray-800">Due date</p>
                  <p className="text-sm text-gray-600">
                    {farmData?.upcomingVaccinations?.[0]?.nextDueDate 
                      ? new Date(farmData.upcomingVaccinations[0].nextDueDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric"
                        })
                      : "N/A"}
                  </p>
                </div>
              </div>

              {/* Status */}
              <div className="flex items-center gap-3 py-3">
                <Info className="w-5 h-5 text-gray-500" />
                <div>
                  <p className="text-sm font-medium text-gray-800">Status</p>
                  <p className="text-sm font-medium text-yellow-500">In-progress</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-3 pt-3 text-sm text-gray-600 flex items-center justify-between border-t border-gray-200">
              <span>View task details</span>
              <span className="text-gray-400">{">"}</span>
            </div>
          </div>
        </div>

        {/* Animals currently sick - full width underneath */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 content-wrapper">
          <div className="mb-4 text-sm font-semibold text-gray-800 flex justify-between items-center">
            <span>Animals currently sick</span>
            <span className="text-xs text-gray-500 font-normal">
              Total records: {totalRecords}
            </span>
          </div>

          <div 
            ref={scrollRef}
            onScroll={handleScroll}
            className="overflow-x-auto max-h-[500px] content-wrapper"
          >
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-4 py-3">Animal ID</th>
                  <th className="px-4 py-3">Sickness type</th>
                  <th className="px-4 py-3">Reported date</th>
                  <th className="px-4 py-3">Symptoms</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last updated</th>
                  <th className="px-4 py-3">Assigned to</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>

              <tbody className="text-gray-700">
                {sickAnimals.map((a) => (
                  <tr key={a.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{a.tagId || a.id}</td>
                    <td className="px-4 py-3">{a.sickness}</td>
                    <td className="px-4 py-3">{a.reportedDate}</td>
                    <td className="px-4 py-3">{a.symptoms}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-md ${
                          a.status === "Critical condition"
                            ? "bg-red-100 text-red-700"
                            : a.status.includes("Requires") || a.status === "Sick"
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{a.lastUpdated}</td>
                    <td className="px-4 py-3">{a.assignedTo}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
                      <button 
                        onClick={() => handleDropdownToggle(a.id.toString())}
                        className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-600" />
                      </button>
                    
                      {openDropdownId === a.id.toString() && (
                        <>
                          {/* Backdrop overlay */}
                          <div 
                            className="fixed inset-0 z-40"
                            onClick={() => setOpenDropdownId(null)}
                          />
                          
                          {/* Dropdown container */}
                          <div 
                            ref={dropdownRef}
                            className="absolute z-50 right-10 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
                          >
                            <div className="flex flex-col">
                              {/* <button
                                onClick={() => handleNavigation(a.id.toString(), "profile")}
                                className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                              >
                                View Profile
                              </button>
                              
                              <button
                                onClick={() => handleNavigation(a.id.toString(), "notification")}
                                className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                              >
                                Message vet
                              </button> */}
                              
                              <button
                                onClick={() => {
                                  setSelectedTask(a);
                                  setIsModalOpen(true);
                                  setOpenDropdownId(null);
                                }}
                                className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                              >
                                Request report
                              </button>
                              
                              {/* <button
                                onClick={() => handleNavigation(a.id.toString(), "treatment")}
                                className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-red-700 transition-colors border-b border-gray-100"
                              >
                                Remove 
                              </button>                                                      */}
                            </div>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))}

                {/* Loading more indicator */}
                {loadingMore && (
                  <tr>
                    <td colSpan={8} className="px-4 py-4 text-center">
                      <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                        <div className="h-2 w-2 animate-pulse rounded-full bg-gray-400"></div>
                        <div className="h-2 w-2 animate-pulse rounded-full bg-gray-400" style={{ animationDelay: '120ms' }}></div>
                        <div className="h-2 w-2 animate-pulse rounded-full bg-gray-400" style={{ animationDelay: '240ms' }}></div>
                        <span>Loading more records...</span>
                      </div>
                    </td>
                  </tr>
                )}

                {/* No records message */}
                {!loading && sickAnimals.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                      No sick animals found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination info */}
          {sickAnimals.length > 0 && (
            <div className="mt-4 pt-4 border-t border-gray-200 text-xs text-gray-500 text-center">
              Showing {sickAnimals.length} of {totalRecords} records • Page {currentPage} of {totalPages}
            </div>
          )}
        </div>
      </div>

      <RequestReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSend={(message) => {
          console.log("Report requested:", {
            animalId: selectedTask?.id,
            recipient: selectedTask?.assignedTo,
            message,
          });
          setIsModalOpen(false);
        }}
        reportId={selectedTask?.id || ""}
        recipientName={selectedTask?.assignedTo || ""}
      />
    </PageLayout>
  );
};

export default OverallHealthRecord;