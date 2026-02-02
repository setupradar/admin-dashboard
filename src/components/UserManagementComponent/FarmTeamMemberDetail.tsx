import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageLayout from "../../layout/PageLayout";
// import OnboardButton from "../OnboardButton";
import InventoryChart from "../../Charts/InventoryChart";
import { getRequest } from "../../utils/request.utils";
import { toast, ToastContainer } from "react-toastify";
import useStore from "../../state/store";

// Interface for user data from API
interface ApiUser {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  role: string;
  isVerified: boolean;
  avatar: string | null;
  location: string;
  createdAt: string;
  updatedAt: string;
  lastLogin: string;
  companyId: string;
}

interface DisplayUser {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  role: string;
  status: string;
  lastActive: string;
  image: string;
  location: string;
  companyName: string;
}

// Farm details interfaces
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

interface RecentDeath {
  id: string;
  dateOfEvent: string;
  causeOfDeath: string;
  livestock: {
    tagId: string;
    type: string;
  };
  recordedBy: {
    fullName: string;
  };
}

interface RecentSickness {
  id: string;
  dateOfObservation: string;
  observedSymptoms: string;
  suspectedCause: string;
  livestock: {
    tagId: string;
    type: string;
  };
  recordedBy: {
    fullName: string;
  };
  treatments: Array<{
    treatmentType: string;
    administeredBy: string;
  }>;
}

interface UpcomingVaccination {
  id: string;
  vaccineType: string;
  nextDueDate: string;
  administeredBy: string;
  livestock: {
    tagId: string;
    type: string;
  };
}

interface FarmDetailsResponse {
  success: boolean;
  message: string;
  data: {
    statistics: Statistics;
    recentDeaths: RecentDeath[];
    recentSickness: RecentSickness[];
    upcomingVaccinations: UpcomingVaccination[];
  };
}

// Finance transactions interfaces
interface Transaction {
  id: string;
  type: string;
  title: string;
  amount: number;
  date: string;
}

interface FinanceResponse {
  success: boolean;
  message: string;
  data: {
    transactions: Transaction[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

// Inventory records interfaces
interface InventoryRecord {
  id: string;
  date: string;
  totalCost: number;
  inventory: {
    name: string;
    type: string;
  };
  recordedBy: {
    fullName: string;
  };
}

interface InventoryResponse {
  success: boolean;
  message: string;
  data: {
    records: InventoryRecord[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

const FarmTeamMemberDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useStore();
  
  const companyId = currentUser?.companyId;
  
  const [teamMember, setTeamMember] = useState<DisplayUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"overview" | "activity" | "inventory" | "finance">("overview");
  
  // Farm details state
  const [farmDetails, setFarmDetails] = useState<FarmDetailsResponse['data'] | null>(null);
  const [financeData, setFinanceData] = useState<FinanceResponse['data'] | null>(null);
  const [inventoryData, setInventoryData] = useState<InventoryResponse['data'] | null>(null);
  const [loadingFarmData, setLoadingFarmData] = useState(false);
  const [loadingFinanceData, setLoadingFinanceData] = useState(false);
  const [loadingInventoryData, setLoadingInventoryData] = useState(false);

  // Fetch ALL data on component mount
  useEffect(() => {
    const fetchAllData = async () => {
      if (!id) {
        setError("User ID not provided");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // 1. Fetch team member data from URL parameter
        console.log("Fetching team member with ID:", id);
        const userResponse = await getRequest(`users/${id}`);
        console.log("Team member response:", userResponse);
        
        if (userResponse.success) {
          const apiUser = userResponse.data as ApiUser;
          const displayUser = convertToDisplayUser(apiUser);
          setTeamMember(displayUser);
        } else {
          throw new Error(userResponse.message || "Failed to fetch user details");
        }

        // 2. Fetch ALL other data in parallel
        const fetchPromises = [];
        
        if (companyId) {
          console.log("Fetching farm details for companyId:", companyId);
          fetchPromises.push(fetchFarmDetails(companyId));
        }
        
        fetchPromises.push(fetchFinanceData());
        fetchPromises.push(fetchInventoryData());
        
        await Promise.allSettled(fetchPromises);
        
      } catch (err: any) {
        console.error("Error fetching data:", err);
        setError(err.message || "An error occurred while fetching data");
        toast.error(err.message || "An error occurred while fetching data");
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [id, companyId]);

  // Fetch farm details
  const fetchFarmDetails = async (companyId: string) => {
    try {
      setLoadingFarmData(true);
      console.log(`Fetching farm details for companyId: ${companyId}`);
      const response = await getRequest(`users/vet/farms/${companyId}`) as FarmDetailsResponse;
      console.log("Farm details response:", response);
      
      if (response.success) {
        console.log("Setting farm details:", response.data);
        setFarmDetails(response.data);
      } else {
        console.warn("Farm details fetch unsuccessful:", response);
        toast.error(response.message || "Failed to fetch farm details");
      }
    } catch (err: any) {
      console.error("Error fetching farm details:", err);
      toast.error(err.message || "An error occurred while fetching farm details");
    } finally {
      setLoadingFarmData(false);
    }
  };

  // Fetch finance data
  const fetchFinanceData = async () => {
    try {
      setLoadingFinanceData(true);
      const response = await getRequest('finance/transactions') as FinanceResponse;
      
      if (response.success) {
        setFinanceData(response.data);
      } else {
        toast.error(response.message || "Failed to fetch finance data");
      }
    } catch (err: any) {
      console.error("Error fetching finance data:", err);
      toast.error(err.message || "An error occurred while fetching finance data");
    } finally {
      setLoadingFinanceData(false);
    }
  };

  // Fetch inventory data
  const fetchInventoryData = async () => {
    try {
      setLoadingInventoryData(true);
      const response = await getRequest('inventory/records') as InventoryResponse;
      
      if (response.success) {
        setInventoryData(response.data);
      } else {
        toast.error(response.message || "Failed to fetch inventory data");
      }
    } catch (err: any) {
      console.error("Error fetching inventory data:", err);
      toast.error(err.message || "An error occurred while fetching inventory data");
    } finally {
      setLoadingInventoryData(false);
    }
  };

  // Convert API user to display format
  const convertToDisplayUser = (apiUser: ApiUser): DisplayUser => {
    // Determine status based on lastLogin and isVerified
    let lastLoginDate;
    try {
      lastLoginDate = new Date(apiUser.lastLogin);
      if (isNaN(lastLoginDate.getTime())) {
        lastLoginDate = new Date();
      }
    } catch {
      lastLoginDate = new Date();
    }
    
    const now = new Date();
    const daysSinceLastLogin = Math.floor((now.getTime() - lastLoginDate.getTime()) / (1000 * 60 * 60 * 24));
    
    let status: string;
    if (apiUser.isVerified) {
      status = daysSinceLastLogin <= 7 ? "Active" : "Not active";
    } else {
      status = "Inactive";
    }
    
    // Format last active date
    const lastActive = lastLoginDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    // Get role display name
    const roleDisplayMap: Record<string, string> = {
      'COWORKER': 'Coworker',
      'FARM_KEEPER': 'Farm Keeper',
      'ADMIN': 'Admin',
      'VET': 'Veterinarian',
      'MANAGER': 'Manager',
      'WORKER': 'Worker'
    };

    // Use default image if no avatar
    const defaultImage = "https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80";

    return {
      id: apiUser.id,
      name: apiUser.fullName,
      email: apiUser.email,
      phoneNumber: apiUser.phone,
      role: roleDisplayMap[apiUser.role] || apiUser.role,
      status: status,
      lastActive: lastActive,
      image: apiUser.avatar || defaultImage,
      location: apiUser.location,
      companyName: apiUser.companyName
    };
  };

  // Calculate statistics for Overview tab
  const calculateOverviewStats = () => {
    if (!farmDetails || !farmDetails.statistics) return null;

    const stats = farmDetails.statistics;
    console.log("Calculating overview stats from:", stats);
    
    // Get sick animals count (healthStatus = "SICK")
    const sickAnimalsCount = stats.livestock.healthBreakdown?.find(
      item => item.healthStatus === "SICK"
    )?.count || 0;

    // Get animals in treatment count (healthStatus = "IN_TREATMENT")
    // const inTreatmentCount = stats.livestock.healthBreakdown?.find(
    //   item => item.healthStatus === "IN_TREATMENT"
    // )?.count || 0;

    return {
      totalRecords: stats.livestock.total || 0, 
      animalsTagged: stats.livestock.total || 0, 
      sickAnimals: sickAnimalsCount,
      vaccinations: stats.medical?.totalVaccinations || 0,
      expenses: 0, // Will be calculated from finance data
      income: 0 // Will be calculated from finance data
    };
  };

  // Calculate finance totals
  const calculateFinanceTotals = () => {
    if (!financeData || !financeData.transactions) return { expenses: 0, income: 0 };

    let totalExpenses = 0;
    let totalIncome = 0;

    financeData.transactions.forEach(transaction => {
      if (transaction.type === "EXPENSE") {
        totalExpenses += transaction.amount;
      } else if (transaction.type === "INCOME") {
        totalIncome += transaction.amount;
      }
    });

    return { expenses: totalExpenses, income: totalIncome };
  };

  // Prepare chart data for financial distribution
  const prepareFinanceChartData = (type: 'INCOME' | 'EXPENSE') => {
    if (!financeData || !financeData.transactions) return [];

    // Filter transactions by type
    const filteredTransactions = financeData.transactions.filter(
      transaction => transaction.type === type
    );

    if (filteredTransactions.length === 0) return [];

    // Group by title and sum amounts
    const groupedData: Record<string, number> = {};
    
    filteredTransactions.forEach(transaction => {
      if (groupedData[transaction.title]) {
        groupedData[transaction.title] += transaction.amount;
      } else {
        groupedData[transaction.title] = transaction.amount;
      }
    });

    // Convert to array format for chart
    const totalAmount = Object.values(groupedData).reduce((sum, amount) => sum + amount, 0);
    
    return Object.entries(groupedData).map(([title, amount]) => ({
      name: title,
      value: totalAmount > 0 ? Math.round((amount / totalAmount) * 100) : 0,
      amount: amount
    }));
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }) + ' | ' + date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return 'Invalid date';
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return `NGN ${amount.toLocaleString('en-US')}`;
  };

  // Get farm ID for display
  // const getFarmIdForDisplay = () => {
  //   if (!teamMember) return "N/A";
  //   return teamMember.id;
  // };

  const overviewStats = calculateOverviewStats();
  const financeTotals = calculateFinanceTotals();
  const incomeChartData = prepareFinanceChartData('INCOME');
  const expenseChartData = prepareFinanceChartData('EXPENSE');

  if (loading) {
    return (
      <PageLayout>
        <ToastContainer />
        <div className="flex flex-col items-center justify-center h-screen text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-4"></div>
          <p className="text-gray-600 mb-4">Loading user details and farm data...</p>
        </div>
      </PageLayout>
    );
  }

  if (error || !teamMember) {
    return (
      <PageLayout>
        <ToastContainer />
        <div className="flex flex-col items-center justify-center h-screen text-center">
          <p className="text-gray-600 mb-4">{error || "User not found."}</p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Go Back
          </button>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <ToastContainer />
      <div className="p-6 bg-[#f9fdfa] min-h-screen">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <img
              src={teamMember.image}
              alt={teamMember.name}
              className="w-16 h-16 rounded-full object-cover"
            />
            <div>
              <h2 className="text-xl font-semibold">{teamMember.name}</h2>
              <p className="text-gray-600">
                Detailed overview of {teamMember.name.split(" ")[0]}'s activities and contributions.
              </p>
            </div>
          </div>
        </div>

        {/* Left info + Tabs */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left info card */}
          <div className="w-full lg:w-1/3 bg-white border border-gray-200 rounded-xl p-4 space-y-4">
            <div>
              <p className="text-gray-500 text-sm">User ID</p>
              <p className="font-medium">{teamMember.id}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Full name</p>
              <p className="font-medium">{teamMember.name}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Email</p>
              <p className="font-medium">{teamMember.email}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Phone number</p>
              <p className="font-medium">{teamMember.phoneNumber}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Assigned role</p>
              <p className="font-medium">{teamMember.role}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Status</p>
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  teamMember.status === "Active"
                    ? "bg-green-100 text-green-800"
                    : teamMember.status === "Not active"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {teamMember.status}
              </span>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Last seen</p>
              <p className="font-medium">{teamMember.lastActive}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Account created</p>
              <p className="font-medium">{new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              })}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Location</p>
              <p className="font-medium">{teamMember.location}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Company</p>
              <p className="font-medium">{teamMember.companyName}</p>
            </div>
          </div>

          {/* Right content */}
          <div className="w-full lg:w-2/3">
            {/* Tabs */}
            <div className="flex border-b border-[#E6E6E6] mb-4 space-x-6 text-sm font-medium">
              {["overview", "activity", "inventory", "finance"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`pb-2 capitalize ${
                    activeTab === tab
                      ? "border-b-2 border-green-700 text-green-700"
                      : "text-gray-500 hover:text-green-600"
                  }`}
                >
                  {tab === "finance" ? "Financial distribution" : tab.replace("_", " ")}
                </button>
              ))}
            </div>

            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Total records created</p>
                  <h2 className="text-2xl font-semibold">
                    {overviewStats ? overviewStats.totalRecords : (
                      loadingFarmData ? "..." : "0"
                    )}
                  </h2>
                  <p className="text-xs text-gray-400">Across all categories</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Animals tagged</p>
                  <h2 className="text-2xl font-semibold">
                    {overviewStats ? overviewStats.animalsTagged : (
                      loadingFarmData ? "..." : "0"
                    )}
                  </h2>
                  <p className="text-xs text-gray-400">New animal profile created</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Sick animals reported</p>
                  <h2 className="text-2xl font-semibold">
                    {overviewStats ? overviewStats.sickAnimals : (
                      loadingFarmData ? "..." : "0"
                    )}
                  </h2>
                  <p className="text-xs text-gray-400">Illness logged and tracked</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Vaccinations logged</p>
                  <h2 className="text-2xl font-semibold">
                    {overviewStats ? overviewStats.vaccinations : (
                      loadingFarmData ? "..." : "0"
                    )}
                  </h2>
                  <p className="text-xs text-gray-400">Animals vaccinated</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Expenses recorded</p>
                  <h2 className="text-2xl font-semibold">
                    {loadingFinanceData ? "..." : formatCurrency(financeTotals.expenses)}
                  </h2>
                  <p className="text-xs text-gray-400">Total value of expenses entered</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Income recorded</p>
                  <h2 className="text-2xl font-semibold">
                    {loadingFinanceData ? "..." : formatCurrency(financeTotals.income)}
                  </h2>
                  <p className="text-xs text-gray-400">Total value of income entered</p>
                </div>
              </div>
            )}

            {/* Financial Distribution Tab */}
            {activeTab === "finance" && (
              <div className="space-y-4">
                {/* Income Distribution Chart */}
                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <h3 className="text-base font-semibold mb-4">Income entry distribution</h3>
                  {loadingFinanceData ? (
                    <div className="flex items-center justify-center h-64">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                    </div>
                  ) : incomeChartData.length > 0 ? (
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                      {/* Pie Chart */}
                      <div className="w-full md:w-1/2 flex justify-center">
                        <InventoryChart
                          type="pie"
                          data={incomeChartData}
                          series={[{ key: "value", label: "Percentage" }]}
                          height={250}
                          legend={false}
                        />
                      </div>

                      {/* Labels */}
                      <div className="w-full md:w-1/2">
                        <div className="space-y-4">
                          {incomeChartData.map((item, index) => {
                            const colors = ["#0f766e", "#6fb24c", "#D4A71C", "#8B1E21", "#9CA3AF"];
                            const color = colors[index % colors.length];
                            return (
                              <div key={item.name} className="flex items-center gap-3">
                                <div className="h-8 w-[3px] rounded-full" style={{ backgroundColor: color }}></div>
                                <div className="flex-1">
                                  <p className="text-gray-700 font-medium">{item.name}</p>
                                  <p className="text-lg font-semibold text-gray-800">{item.value}%</p>
                                  <p className="text-sm text-gray-500">{formatCurrency(item.amount)}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-64">
                      <p className="text-gray-500">No income data available</p>
                    </div>
                  )}
                </div>

                {/* Expense Distribution Chart */}
                <div className="bg-white rounded-xl p-4 border border-gray-200 relative">
                  <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                    Expense entry distribution
                  </h3>
                  {loadingFinanceData ? (
                    <div className="flex items-center justify-center h-64">
                      <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                    </div>
                  ) : expenseChartData.length > 0 ? (
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                      {/* Pie Chart */}
                      <div className="w-full md:w-1/2 flex justify-center">
                        <InventoryChart
                          type="pie"
                          data={expenseChartData}
                          series={[{ key: "value", label: "Percentage" }]}
                          height={250}
                          legend={false}
                        />
                      </div>

                      {/* Labels */}
                      <div className="w-full md:w-1/2">
                        <div className="space-y-4">
                          {expenseChartData.map((item, index) => {
                            const colors = ["#0f766e", "#6fb24c", "#D4A71C", "#8B1E21", "#9CA3AF"];
                            const color = colors[index % colors.length];
                            return (
                              <div key={item.name} className="flex items-center gap-3">
                                <div className="h-8 w-[3px] rounded-full" style={{ backgroundColor: color }}></div>
                                <div className="flex-1">
                                  <p className="text-gray-700 font-medium">{item.name}</p>
                                  <p className="text-lg font-semibold text-gray-800">{item.value}%</p>
                                  <p className="text-sm text-gray-500">{formatCurrency(item.amount)}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-64">
                      <p className="text-gray-500">No expense data available</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Activity Timeline */}
            {activeTab === "activity" && (
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <h3 className="text-base font-semibold mb-4">Recent activity</h3>
                {loadingFarmData ? (
                  <div className="flex items-center justify-center h-40">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                  </div>
                ) : farmDetails ? (
                  <div className="divide-y">
                    {/* Recent deaths */}
                    {farmDetails.recentDeaths && farmDetails.recentDeaths.length > 0 ? (
                      <>
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Recent Deaths</h4>
                        {farmDetails.recentDeaths.slice(0, 3).map((death) => (
                          <div key={death.id} className="py-3 flex justify-between items-center">
                            <p className="text-sm text-gray-600">{formatDate(death.dateOfEvent)}</p>
                            <p className="text-sm font-medium">
                              {death.livestock.tagId} - {death.causeOfDeath}
                            </p>
                            <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                              Death Recorded
                            </span>
                          </div>
                        ))}
                      </>
                    ) : (
                      <div className="py-3 text-center text-gray-500 text-sm">
                        No recent deaths recorded
                      </div>
                    )}

                    {/* Recent sickness */}
                    {farmDetails.recentSickness && farmDetails.recentSickness.length > 0 ? (
                      <>
                        <h4 className="text-sm font-medium text-gray-700 mb-2 mt-4">Recent Sickness</h4>
                        {farmDetails.recentSickness.slice(0, 3).map((sickness) => (
                          <div key={sickness.id} className="py-3 flex justify-between items-center">
                            <p className="text-sm text-gray-600">{formatDate(sickness.dateOfObservation)}</p>
                            <div className="text-sm font-medium">
                              <p>{sickness.livestock.tagId} - {sickness.suspectedCause}</p>
                              {sickness.treatments && sickness.treatments.length > 0 && (
                                <p className="text-xs text-gray-500">
                                  Treatment: {sickness.treatments[0].treatmentType}
                                </p>
                              )}
                            </div>
                            <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-800 rounded-full">
                              Sickness Reported
                            </span>
                          </div>
                        ))}
                      </>
                    ) : (
                      <div className="py-3 text-center text-gray-500 text-sm">
                        No recent sickness reported
                      </div>
                    )}

                    {/* Upcoming vaccinations */}
                    {farmDetails.upcomingVaccinations && farmDetails.upcomingVaccinations.length > 0 ? (
                      <>
                        <h4 className="text-sm font-medium text-gray-700 mb-2 mt-4">Upcoming Vaccinations</h4>
                        {farmDetails.upcomingVaccinations.slice(0, 3).map((vaccination) => (
                          <div key={vaccination.id} className="py-3 flex justify-between items-center">
                            <p className="text-sm text-gray-600">
                              Due: {formatDate(vaccination.nextDueDate)}
                            </p>
                            <div className="text-sm font-medium">
                              <p>{vaccination.livestock.tagId} - {vaccination.vaccineType}</p>
                              <p className="text-xs text-gray-500">
                                Administered by: {vaccination.administeredBy}
                              </p>
                            </div>
                            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                              Vaccination Due
                            </span>
                          </div>
                        ))}
                      </>
                    ) : (
                      <div className="py-3 text-center text-gray-500 text-sm">
                        No upcoming vaccinations
                      </div>
                    )}

                    {/* Show message if absolutely no activity */}
                    {(!farmDetails.recentDeaths || farmDetails.recentDeaths.length === 0) &&
                     (!farmDetails.recentSickness || farmDetails.recentSickness.length === 0) &&
                     (!farmDetails.upcomingVaccinations || farmDetails.upcomingVaccinations.length === 0) && (
                      <div className="py-3 text-center text-gray-500">
                        No recent activity found
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="py-3 text-center text-gray-500">
                    {loadingFarmData ? "Loading activity..." : "Unable to load activity data"}
                  </div>
                )}
              </div>
            )}

            {/* Inventory Management */}
            {activeTab === "inventory" && (
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <h3 className="text-base font-semibold mb-4">Inventory management contributions</h3>
                {loadingInventoryData ? (
                  <div className="flex items-center justify-center h-40">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
                  </div>
                ) : inventoryData && inventoryData.records.length > 0 ? (
                  <div className="divide-y">
                    {inventoryData.records.slice(0, 5).map((record) => (
                      <div key={record.id} className="py-3 flex justify-between items-center">
                        <p className="text-sm text-gray-600">{formatDate(record.date)}</p>
                        <p className="text-sm font-medium">
                          {record.inventory.name} ({record.inventory.type})
                        </p>
                        <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                          {formatCurrency(record.totalCost)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-3 text-center text-gray-500">
                    No inventory records found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default FarmTeamMemberDetail;