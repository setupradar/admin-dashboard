import { Activity, UserPlus, BellOff, ChevronRight } from "lucide-react";
import PageLayout from "../layout/PageLayout";
import badgepic from "../assets/Badge.png";
import cowoutline from '../assets/cowcross.png';
import cow from '../assets/justcow.png';
import invoiceoutline from '../assets/invoiceoutline.png';
import asanaoutline from '../assets/basil_asana-outline.png';
import { useCallback, useEffect, useState } from "react";
import { getRequest } from "../utils/request";
import PageLoader from "../components/PageLoader";
import SectionLoader from "../components/SectionLoader";
import { getCurrentDateFormatted } from "../utils/dateFormat";
import useStore from "../state/store";
import { Navigate, useNavigate } from "react-router-dom";

// Type definitions
interface LivestockCounts {
  totalLivestock: number;
  sickLivestock: number;
}

interface ApiResponse {
  success: boolean;
  data: LivestockCounts;
  message?: string;
}

interface Task {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  status: string;
  dueDate: string;
  assignedBy?: {
    fullName: string;
    role: string;
  };
}

interface Livestock {
  id: string;
  tagId: string;
  type: string;
  breed: string;
  weight: number;
  healthStatus: string;
  birthDate: string;
  createdAt: string;
}

export default function Dashboard() {
  const { livestockData, setLivestockData } = useStore();
  const [isLoading, setIsLoading] = useState<boolean>(!livestockData);
  const [livestock, setLivestock] = useState<Livestock[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const {user, v112d} = useStore();
  const [loadingLivestock, setLoadingLivestock] = useState<boolean>(true);
  const [loadingTasks, setLoadingTasks] = useState<boolean>(true);
  const [livestockPage, setLivestockPage] = useState<number>(1);
  const [tasksPage, setTasksPage] = useState<number>(1);
  const [loadingMoreLivestock, setLoadingMoreLivestock] = useState<boolean>(false);
  const [loadingMoreTasks, setLoadingMoreTasks] = useState<boolean>(false);
  const [hasMoreLivestock, setHasMoreLivestock] = useState<boolean>(true);
  const [hasMoreTasks, setHasMoreTasks] = useState<boolean>(true);

  const PAGE_SIZE = 10;
  const navigate = useNavigate();

  // const companyId =  user?.companyId

  useEffect(() => {
    // Also check localStorage as backup
    const storedToken = localStorage.getItem("v112d");
    if (!storedToken) {
      navigate("/SignIn");
      return;
    }
    if (!v112d) return;
    if (!user) return;
  }, [user, v112d, navigate]);


  // Fetch livestock counts (stats cards)
  const fetchLivestockCounts = useCallback(async (showLoader = false): Promise<void> => {
    if (showLoader) setIsLoading(true);
    try {
      const response: ApiResponse = await getRequest('/livestock/counts');
      setLivestockData(response.data);
    } catch (error) {
      console.error("Error fetching livestock counts:", error);
    } finally {
      if (showLoader) setIsLoading(false);
    }
  }, [setLivestockData]);

  // Fetch livestock data (Your Livestock section)
  const fetchLivestockData = useCallback(async (page = 1, isLoadMore = false): Promise<void> => {
    if (isLoadMore) {
      setLoadingMoreLivestock(true);
    } else {
      setLoadingLivestock(true);
    }

    try {
      const response = await getRequest(`/livestock?page=${page}&limit=${PAGE_SIZE}`);
      if (response.success) {
        const newLivestock = response.data.livestock || [];
        
        if (isLoadMore) {
          setLivestock(prev => [...prev, ...newLivestock]);
        } else {
          setLivestock(newLivestock);
        }
        
        // Check if there's more data
        if (newLivestock.length < PAGE_SIZE) {
          setHasMoreLivestock(false);
        }
      }
    } catch (error) {
      console.error("Error fetching livestock data:", error);
    } finally {
      if (isLoadMore) {
        setLoadingMoreLivestock(false);
      } else {
        setLoadingLivestock(false);
      }
    }
  }, []);

  // Fetch tasks data (Recent Activity section)
  const fetchTasksData = useCallback(async (page = 1, isLoadMore = false): Promise<void> => {
    if (isLoadMore) {
      setLoadingMoreTasks(true);
    } else {
      setLoadingTasks(true);
    }

    try {
      const response = await getRequest(`/tasks/assigned/all?page=${page}&limit=${PAGE_SIZE}`);
      if (response.success) {
        const newTasks = response.data.tasks || [];
        
        if (isLoadMore) {
          setTasks(prev => [...prev, ...newTasks]);
        } else {
          setTasks(newTasks);
        }
        
        // Check if there's more data
        if (newTasks.length < PAGE_SIZE) {
          setHasMoreTasks(false);
        }
      }
    } catch (error) {
      console.error("Error fetching tasks data:", error);
    } finally {
      if (isLoadMore) {
        setLoadingMoreTasks(false);
      } else {
        setLoadingTasks(false);
      }
    }
  }, []);

  // Manual load more handlers
  const handleLoadMoreLivestock = useCallback(async (): Promise<void> => {
    if (loadingMoreLivestock || !hasMoreLivestock) return;
    
    const nextPage = livestockPage + 1;
    await fetchLivestockData(nextPage, true);
    setLivestockPage(nextPage);
  }, [loadingMoreLivestock, hasMoreLivestock, livestockPage, fetchLivestockData]);

  const handleLoadMoreTasks = useCallback(async (): Promise<void> => {
    if (loadingMoreTasks || !hasMoreTasks) return;
    
    const nextPage = tasksPage + 1;
    await fetchTasksData(nextPage, true);
    setTasksPage(nextPage);
  }, [loadingMoreTasks, hasMoreTasks, tasksPage, fetchTasksData]);

  // Separate useEffect hooks for each data type
  useEffect(() => {
  
      fetchLivestockCounts(true);

    // else {
    //   const interval = setInterval(fetchLivestockCounts, 30000);
    //   return () => clearInterval(interval);
    // }
  }, [fetchLivestockCounts,]);

  useEffect(() => {
    // Fetch initial livestock data when component mounts
    fetchLivestockData(1, false);
  }, [fetchLivestockData]);

  useEffect(() => {
    // Fetch initial tasks data when component mounts
    fetchTasksData(1, false);
  }, [fetchTasksData]);

  const formatDate = (iso: string): string => {
    const date = new Date(iso);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    });
  };

  const formatTime = (iso: string): string => {
    const date = new Date(iso);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) return <PageLoader />;

  return (
    <PageLayout>
      <div className="dashboard-container">
        <div className="p-6 bg-[#f9fefb] min-h-screen">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                Welcome, {user?.fullName}!
              </h2>
              <p className="text-gray-600">
                Complete your farm setup and enjoy smarter farm management.
              </p>
            </div>
            <div className="bg-white border rounded-lg px-4 py-2 text-sm text-gray-700 shadow-sm">
              <p>Today's date</p>
              <p className="font-semibold">{getCurrentDateFormatted()}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Section */}
            <div className="lg:col-span-2 space-y-6">

              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Total livestock */}
                <div className="bg-white shadow rounded-xl overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-500">
                        Total livestock
                      </p>
                      <Activity className="w-5 h-5 text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-bold mt-2 text-black">
                      {livestockData?.totalLivestock ?? 0}
                    </h2>
                    <p className="text-sm text-gray-500 flex items-center mt-2 gap-1">
                      <img src={badgepic} alt="Badge" className="w-8 h-4" /> 
                      Add animals to view
                    </p>
                  </div>
                  
                  <div 
                    className="bg-[#F1F1F1] px-4 py-3 mt-2 rounded-b-xl cursor-pointer"
                    onClick={() => console.log('performance report')}
                  >
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-black font-semibold hover:underline">
                        View performance report
                      </p>
                      <ChevronRight className="text-black" />
                    </div>
                  </div>
                </div>

                {/* Track health */}
                <div className="bg-white shadow rounded-xl overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-500">
                        Track health
                      </p>
                      <Activity className="w-5 h-5 text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-bold mt-2 text-black">
                      {livestockData?.sickLivestock ?? 0}
                    </h2>
                    <p className="text-sm text-gray-500 flex items-center mt-2 gap-1">
                      <img src={badgepic} alt="Badge" className="w-8 h-4" /> 
                      No upcoming treatment
                    </p>
                  </div>
                  
                  <div 
                    className="bg-[#F1F1F1] px-4 py-3 mt-2 rounded-b-xl cursor-pointer"
                    onClick={() => console.log('health report')}
                  >
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-black font-semibold hover:underline">
                        View health report
                      </p>
                      <ChevronRight className="text-black" />
                    </div>
                  </div>
                </div>

                {/* Total sales */}
                <div className="bg-white shadow rounded-xl overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-500">
                        Total sales
                      </p>
                      <Activity className="w-5 h-5 text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-bold mt-2 text-black">0</h2>
                    <p className="text-sm text-gray-500 flex items-center mt-2 gap-1">
                      <img src={badgepic} alt="Badge" className="w-8 h-4" /> 
                      No record sales
                    </p>
                  </div>
                  
                  <div 
                    className="bg-[#F1F1F1] px-4 py-3 mt-2 rounded-b-xl cursor-pointer"
                    onClick={() => console.log('finances')}
                  >
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-black font-semibold hover:underline">
                        View finances
                      </p>
                      <ChevronRight className="text-black" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Your Livestock with Manual Load More */}
              <div className="bg-white shadow rounded-xl">
                <div className="flex justify-between items-center p-6 pb-4">
                  <h2 className="font-semibold text-gray-800">Your Livestock</h2>
                  <div className="flex flex-row gap-4 justify-center items-center" onClick={() => console.log('add livestock')}>
                    <p className="text-sm text-[#1D4D4F] font-semibold hover:underline cursor-pointer">
                      Add livestock
                    </p>
                    <ChevronRight className="text-black" />
                  </div>
                </div>

                {loadingLivestock ? (
                    <div className="flex items-center justify-center">
                        <SectionLoader />
                    </div>  
                ) : livestock.length > 0 ? (
                  <>
                    <div className="max-h-[440px] overflow-auto border-t border-[#E6E6E6] content-wrapper">
                      <table className="w-full border-collapse text-sm">
                        <thead className="bg-gray-100 text-left font-semibold text-gray-600 sticky top-0">
                          <tr>
                            <th className="px-4 py-3">Tag ID</th>
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3">Breed</th>
                            <th className="px-4 py-3">Health Status</th>
                            <th className="px-4 py-3">Birth Date</th>
                          </tr>
                        </thead>
                        <tbody className="text-gray-700">
                          {livestock.map((animal) => (
                            <tr key={animal.id} className="border-t border-[#E6E6E6] hover:bg-gray-50">
                              <td className="px-4 py-3 font-medium">{animal.tagId}</td>
                              <td className="px-4 py-3 capitalize">{animal.type}</td>
                              <td className="px-4 py-3 capitalize">{animal.breed}</td>
                              <td
                                className={`px-4 py-3 font-semibold ${
                                  animal.healthStatus === "SICK"
                                    ? "text-red-500"
                                    : "text-green-600"
                                }`}
                              >
                                {animal.healthStatus}
                              </td>
                              <td className="px-4 py-3">
                                {formatDate(animal.birthDate)}
                                <div className="text-xs text-gray-400">{formatTime(animal.birthDate)}</div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Manual Load More Button */}
                    {hasMoreLivestock && (
                      <div className="p-4 border-t border-[#E6E6E6]">
                        <button
                          onClick={handleLoadMoreLivestock}
                          disabled={loadingMoreLivestock}
                          className="w-full py-3 bg-[#F1F1F1] hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {loadingMoreLivestock ? (
                            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                              <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400"></span>
                              <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400 [animation-delay:120ms]"></span>
                              <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400 [animation-delay:240ms]"></span>
                              <span>Loading more livestock…</span>
                            </div>
                          ) : (
                            <span className="text-sm text-black font-semibold">Load More Livestock</span>
                          )}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center text-gray-500 py-10">
                    <img src={cowoutline} alt="Cow outline" className="text-4xl" />
                    <p className="mt-2 text-sm">
                      Once you have added some animals we will be able to show you a summary of them here.
                    </p>
                  </div>
                )}
              </div>

              {/* Recent Activity with Manual Load More */}
              <div className="bg-white shadow rounded-xl">
                <div className="flex justify-between items-center p-6 pb-4">
                  <h2 className="font-semibold text-gray-800">Recent activity</h2>
                  <div className="flex flex-row justify-center items-center gap-3" onClick={() => console.log('farm activities')}>
                    <p className="text-sm text-gray-600 font-semibold cursor-pointer">
                      View farm activities 
                    </p>
                    <ChevronRight className="text-black" />
                  </div>
                </div>

                {loadingTasks ? (
                    <div className="flex items-center justify-center">
                        <SectionLoader />
                    </div>  
                ) : tasks.length > 0 ? (
                  <>
                    <div className="max-h-[440px] overflow-auto border-t border-[#E6E6E6] content-wrapper">
                      <table className="w-full border-collapse text-sm">
                        <thead className="bg-gray-100 text-left font-semibold text-gray-600 sticky top-0">
                          <tr>
                            <th className="px-4 py-3">Logged in by</th>
                            <th className="px-4 py-3">Task description</th>
                            <th className="px-4 py-3">Date created</th>
                          </tr>
                        </thead>
                        <tbody className="text-gray-700">
                          {tasks.map((task) => (
                            <tr key={task.id} className="border-t border-[#E6E6E6] hover:bg-gray-50">
                              <td className="px-4 py-3">
                                {task.assignedBy?.fullName || "Farm user"} <br />
                                <span className="text-xs text-gray-400">
                                  {task.assignedBy?.role || "Farm role"}
                                </span>
                              </td>
                              <td className="px-4 py-3">{task.description}</td>
                              <td className="px-4 py-3">
                                {formatDate(task.createdAt)}
                                <div className="text-xs text-gray-400">{formatTime(task.createdAt)}</div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {/* Manual Load More Button */}
                    {hasMoreTasks && (
                      <div className="p-4 border-t border-[#E6E6E6]">
                        <button
                          onClick={handleLoadMoreTasks}
                          disabled={loadingMoreTasks}
                          className="w-full py-3 bg-[#F1F1F1] hover:bg-gray-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {loadingMoreTasks ? (
                            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                              <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400"></span>
                              <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400 [animation-delay:120ms]"></span>
                              <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400 [animation-delay:240ms]"></span>
                              <span>Loading more activities…</span>
                            </div>
                          ) : (
                            <span className="text-sm text-black font-semibold">Load More Activities</span>
                          )}
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center text-gray-500 py-10">
                    <img src={invoiceoutline} alt="Invoice outline" className="text-4xl" />
                    <p className="mt-2 text-sm">No recent activity to display.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Section */}
            <div className="space-y-6">
              <div className="bg-white shadow rounded-xl overflow-hidden">
                <div className="p-6">
                  <h2 className="font-semibold text-gray-800 mb-4">Upcoming event</h2>
                  <div className="flex flex-col items-center justify-center text-center text-gray-500 py-10">
                    <BellOff className="w-10 h-10 text-gray-400 mb-2" />
                    <p className="text-sm">No upcoming tasks or alerts yet</p>
                  </div>
                </div>
                <div
                  className="bg-[#F1F1F1] px-4 py-3 mt-2 rounded-b-xl cursor-pointer"
                  onClick={() => console.log("upcoming events")}
                >
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-black font-semibold hover:underline">
                      View upcoming events
                    </p>
                    <ChevronRight className="text-black" />
                  </div>
                </div>
              </div>

              <div className="bg-white shadow rounded-xl p-6">
                <h2 className="font-semibold text-gray-800 mb-6">Quick access</h2>
                <ul className="space-y-3">
                  <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
                        <img src={cow} alt="Cow" className="w-5 h-5" />
                      </div>
                      <div onClick={() => navigate('/livestock/addlivestock')}>
                        <h3 className="font-semibold text-black text-sm">Add new livestock</h3>
                        <p className="text-gray-500 text-xs mt-1">Manually or scan livestock ID</p>
                      </div>
                    </div>
                    <ChevronRight className="text-gray-400" size={16} />
                  </li>

                  <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
                        <UserPlus className="w-5 h-5 text-black" />
                      </div>
                      <div onClick={()=> navigate("/user-management/team-members/roleandpermission")}>
                        <h3 className="font-semibold text-black text-sm">Assign farm role</h3>
                        <p className="text-gray-500 text-xs mt-1">Farm Keepers/co-workers</p>
                      </div>
                    </div>
                    <ChevronRight className="text-gray-400" size={16} />
                  </li>

                  <li className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-[#F1F1F1] rounded-full flex items-center justify-center">
                        <img src={asanaoutline} alt="Asana" className="w-5 h-5" />
                      </div>
                      <div >
                        <h3 className="font-semibold text-black text-sm">Explore</h3>
                        <p className="text-gray-500 text-xs mt-1">Rural development insights</p>
                      </div>
                    </div>
                    <span className="text-green-600 font-semibold text-lg">→</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}