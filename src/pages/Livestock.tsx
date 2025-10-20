import React, { useEffect, useRef, useState, useCallback } from "react";
import PageLayout from "../layout/PageLayout";
import { MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FilterModal from "../layout/FilterModal";
import { getRequest } from "../utils/request";
import SectionLoader from "../components/SectionLoader";

// Interface based on your API response
interface Livestock {
  id: string;
  tagId: string;
  type: string;
  breed: string;
  birthDate: string;
  healthStatus: string;
  weight: number;
  gender: string;
  livestockSource: string;
  livestockPurpose: string;
  isSick: boolean;
  isTreatment: boolean;
  createdAt: string;
  updatedAt: string;
  addedBy: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    role: string;
  };
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    livestock: Livestock[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

const Livestock: React.FC = () => {
  const navigate = useNavigate();
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [livestockData, setLivestockData] = useState<Livestock[]>([]);
  const [search, setSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({ type: "all", health: "all" });
  
  // Loading states
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [totalLivestock, setTotalLivestock] = useState<number>(0);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const PAGE_SIZE = 10;

  // Fetch livestock data from API
  const fetchLivestockData = useCallback(async (page: number = 1, isLoadMore: boolean = false): Promise<void> => {
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const response: ApiResponse = await getRequest(`/livestock?page=${page}&limit=${PAGE_SIZE}`);
      
      if (response.success) {
        const newLivestock = response.data.livestock || [];
        const pagination = response.data.pagination;
        
        if (isLoadMore) {
          setLivestockData(prev => [...prev, ...newLivestock]);
        } else {
          setLivestockData(newLivestock);
        }
        
        setTotalLivestock(pagination.total);
        
        // Check if there's more data
        if (page >= pagination.pages || newLivestock.length < PAGE_SIZE) {
          setHasMore(false);
        } else {
          setHasMore(true);
        }
      }
    } catch (error) {
      console.error("Error fetching livestock data:", error);
    } finally {
      if (isLoadMore) {
        setLoadingMore(false);
      } else {
        setLoading(false);
      }
    }
  }, []);

  // Load more data
  const loadMoreData = useCallback(async (): Promise<void> => {
    if (loadingMore || !hasMore) return;
    
    const nextPage = currentPage + 1;
    await fetchLivestockData(nextPage, true);
    setCurrentPage(nextPage);
  }, [loadingMore, hasMore, currentPage, fetchLivestockData]);

  // Handle scroll for infinite loading
  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const scrollContainer = event.currentTarget;
    const scrollPosition = scrollContainer.scrollTop + scrollContainer.clientHeight;
    const totalHeight = scrollContainer.scrollHeight;
    
    // Load more when user scrolls near the bottom (50px from bottom)
    if (!loadingMore && hasMore && scrollPosition >= totalHeight - 50) {
      loadMoreData();
    }
  }, [loadingMore, hasMore, loadMoreData]);

  // Filter data based on search and filters
  const filteredData = livestockData.filter((item) => {
    const matchesSearch =
      item.tagId.toLowerCase().includes(search.toLowerCase()) ||
      item.type.toLowerCase().includes(search.toLowerCase()) ||
      item.breed.toLowerCase().includes(search.toLowerCase()) ||
      item.healthStatus.toLowerCase().includes(search.toLowerCase());

    const matchesType =
      filters.type === "all" || item.type.toLowerCase() === filters.type;

    const matchesHealth =
      filters.health === "all" || item.healthStatus.toLowerCase() === filters.health;

    return matchesSearch && matchesType && matchesHealth;
  });

  // Calculate age from birthDate
  const calculateAge = (birthDate: string): string => {
    const birth = new Date(birthDate);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - birth.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 30) {
      return `${diffDays} days`;
    } else if (diffDays < 365) {
      const months = Math.floor(diffDays / 30);
      return `${months} month${months > 1 ? 's' : ''}`;
    } else {
      const years = Math.floor(diffDays / 365);
      return `${years} year${years > 1 ? 's' : ''}`;
    }
  };

  // Format date
  const formatDate = (isoString: string): string => {
    const date = new Date(isoString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const handleDropdownToggle = (id: string) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    // Fetch initial data when component mounts
    fetchLivestockData(1, false);
  }, [fetchLivestockData]);

  const handleNavigation = (livestock: Livestock, action: string) => {
    navigate(`/livestock/livestockdetails/${livestock.id}/${action}`, {
      state: { livestockData: livestock }
    });
  };
  return (
    <PageLayout>
      <div className="w-full min-h-screen flex flex-col">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
              Ogbomosho Dairy Farm
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Overview and management of all animals in your herd.
            </p>
          </div>

          <div className="flex flex-row xs:flex-row gap-2 flex-shrink-0">
            <button className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors whitespace-nowrap">
              Export CSV
            </button>
            <button 
              onClick={() => {navigate ('/livestock/addlivestock')}}
              className="px-3 py-2 bg-green-600 text-white rounded-lg text-xs sm:text-sm hover:bg-green-700 transition-colors whitespace-nowrap">
              Add New Livestock
            </button>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="border border-[#E6E6E6] rounded-lg">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <p className="mt-1 text-sm font-medium text-gray-700 px-4 py-3">
              Total livestock: {totalLivestock}
              {filteredData.length !== livestockData.length && ` (Showing ${filteredData.length} filtered)`}
            </p>

            <div className="flex gap-2 flex-shrink-0 px-4 py-3">
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  placeholder="Search by tag ID, type, breed, or health..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <button 
                onClick={() => setIsFilterOpen(true)}
                className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors whitespace-nowrap">
                Filter
              </button>
              <select className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]">
                <option>Recently added</option>
                <option>Oldest</option>
                <option>Health status</option>
              </select>
            </div>
          </div>

          {/* Table with Infinite Scroll */}
          {loading ? (
            <div className="flex items-center justify-center">
              <SectionLoader />
            </div> 
          ) : (
            <div 
              ref={scrollRef}
              onScroll={handleScroll}
              className="max-h-[600px] overflow-auto"
            >
              <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
                <thead className="bg-gray-50 sticky top-0">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tag ID</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Breed</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sex</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weight (kg)</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Health</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Added By</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Date Added</th>
                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredData.map((item) => (
                    <React.Fragment key={item.id}>
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.tagId}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 capitalize">{item.type}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 capitalize">{item.breed}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.gender}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{calculateAge(item.birthDate)}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.weight}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            item.healthStatus === "HEALTHY" 
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}>
                            {item.healthStatus}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">
                          {item.addedBy.fullName}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 hidden lg:table-cell">
                          {formatDate(item.createdAt)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
                          <button 
                            onClick={() => handleDropdownToggle(item.id)}
                            className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-600" />
                          </button>

                          {openDropdownId === item.id && (
                            <>
                              <div 
                                className="fixed inset-0 z-40"
                                onClick={() => setOpenDropdownId(null)}
                              />
                              
                              <div 
                                ref={dropdownRef}
                                className="absolute z-50 right-10 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
                              >
                                <div className="flex flex-col">
                                  <button
                                    onClick={() => handleNavigation(item, "profile")}
                                    className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                  >
                                    View profile
                                  </button>
                                  
                                  <button
                                    onClick={() => handleNavigation(item, "weight")}
                                    className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                  >
                                    Request new weight
                                  </button>
                                  
                                  <button
                                    onClick={() => handleNavigation(item, "health")}
                                    className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                  >
                                    Request health status
                                  </button>
                                  
                                  <button
                                    onClick={() => handleNavigation(item, "treatment")}
                                    className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                  >
                                    Record treatment
                                  </button>
                                  
                                  <button
                                    onClick={() => handleNavigation(item, "assign")}
                                    className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors"
                                  >
                                    Assign other task
                                  </button>
                                </div>
                              </div>
                            </>
                          )}
                        </td>
                      </tr>
                    </React.Fragment>
                  ))}

                  {/* Loading more indicator */}
                  {loadingMore && (
                    <tr>
                      <td colSpan={10} className="px-4 py-6">
                        <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                          <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400"></span>
                          <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400 [animation-delay:120ms]"></span>
                          <span className="h-2 w-2 animate-pulse rounded-full bg-gray-400 [animation-delay:240ms]"></span>
                          <span>Loading more livestock…</span>
                        </div>
                      </td>
                    </tr>
                  )}

                  {/* No data message */}
                  {!loading && filteredData.length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-4 py-8 text-center text-sm text-gray-500">
                        {search || filters.type !== "all" || filters.health !== "all" 
                          ? "No livestock found matching your search criteria." 
                          : "No livestock data available."}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <FilterModal
          open={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          onApply={(newFilters) => setFilters(newFilters)}
        />
      </div>
    </PageLayout>
  );
};

export default Livestock;


// import React, { useEffect, useRef, useState } from "react";
// import { mockData } from "../utils/mockData";
// import type { LivestockTypes } from "../utils/mockData";
// import PageLayout from "../layout/PageLayout";
// import { MoreVertical } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import FilterModal from "../layout/FilterModal";

// interface Props {
//   data: LivestockTypes[];
// }

// const Livestock: React.FC<Props> = () => {
//   const navigate = useNavigate();
//   const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
//   const [data, _setData] = useState<LivestockTypes[]>(mockData || []);
//   const [search, setSearch] = useState("");
//   const [isFilterOpen, setIsFilterOpen] = useState(false);
//   const [filters, setFilters] = useState({ type: "all", health: "all" });


// const filteredData = (data || []).filter((item) => {
//   const matchesSearch =
//     item.id.toLowerCase().includes(search.toLowerCase()) ||
//     item.type.toLowerCase().includes(search.toLowerCase()) ||
//     item.health.toLowerCase().includes(search.toLowerCase());

//   const matchesType =
//     filters.type === "all" || item.type.toLowerCase() === filters.type;

//   const matchesHealth =
//     filters.health === "all" || item.health.toLowerCase() === filters.health;

//   return matchesSearch && matchesType && matchesHealth;
// });


//   const handleDropdownToggle = (id: string) => {
//     setOpenDropdownId(openDropdownId === id ? null : id);
//   };

//   const dropdownRef = useRef<HTMLDivElement | null>(null);

//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (
//         dropdownRef.current &&
//         !dropdownRef.current.contains(event.target as Node)
//       ) {
//         setOpenDropdownId(null);
//       }
//     };
//     document.addEventListener("mousedown", handleClickOutside);
//     return () => {
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, []);

//   const handleNavigation = (id: string, action: string) => {
//     navigate(`/livestock/livestockdetails/${id}/${action}`);
//   };

//   return (
//     <PageLayout>
//       <div className="w-full min-h-screen flex flex-col">
//         {/* Header Section */}
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
//           <div className="flex-1 min-w-0">
//             <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
//               Ogbomosho Dairy Farm
//             </h3>
//             <p className="text-sm text-gray-600 mt-1">
//               Overview and management of all animals in your herd.
//             </p>
//           </div>

//           <div className="flex flex-row xs:flex-row gap-2 flex-shrink-0">
//             <button className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors whitespace-nowrap">
//               Export CSV
//             </button>
//             <button 
//               onClick={() => {navigate ('/livestock/addlivestock')}}
//               className="px-3 py-2 bg-green-600 text-white rounded-lg text-xs sm:text-sm hover:bg-green-700 transition-colors whitespace-nowrap">
//               Add New Livestock
//             </button>
//           </div>
//         </div>

//         {/* Search + Filter */}
//       <div className="border border-[#E6E6E6] rounded-lg">
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
//              <p className="mt-1 text-sm font-medium text-gray-700 px-4 py-3">
//               Total livestock: {filteredData.length}
//             </p>

//           <div className="flex gap-2 flex-shrink-0 px-4 py-3">
//             <div className="flex-1 min-w-0">
//                 <input
//                   type="text"
//                   placeholder="Search by ID, tag, or type..."
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
//                 />
//             </div>
//             <button 
//                 onClick={() => setIsFilterOpen(true)}
//                 className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors whitespace-nowrap">
//               Filter
//             </button>
//             <select className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]">
//               <option>Recently added</option>
//               <option>Oldest</option>
//               <option>Health status</option>
//             </select>
//           </div>
//         </div>

//         {/* Table */}
//         <div className="w-full overflow-x-auto content-wrapper">
//           <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
//             <thead className="bg-gray-50">
//               <tr>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Animal ID</th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sex</th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age</th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weight (kg)</th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Health</th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Activity</th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Created By</th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Assigned To</th>
//                 <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Last Updated</th>
//                 <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
//               </tr>
//             </thead>
//             <tbody className="bg-white divide-y divide-gray-200">
//               {filteredData.map((item) => (
//                 <React.Fragment key={item.id}>
//                   <tr className="hover:bg-gray-50 transition-colors">
//                     <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.id}</td>
//                     <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.type}</td>
//                     <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.sex}</td>
//                     <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.age}</td>
//                     <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.weight}</td>
//                     <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.health}</td>
//                     <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.activity}</td>
//                     <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">{item.createdBy}</td>
//                     <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 hidden lg:table-cell">{item.assignedTo}</td>
//                     <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 hidden lg:table-cell">{item.lastUpdated}</td>
//                     <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
//                       <button 
//                         onClick={() => handleDropdownToggle(item.id)}
//                         className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
//                       >
//                         <MoreVertical className="w-4 h-4 text-gray-600" />
//                       </button>

//                       {openDropdownId === item.id && (
//                         <>
//                           {/* Backdrop overlay */}
//                           <div 
//                             className="fixed inset-0 z-40"
//                             onClick={() => setOpenDropdownId(null)}
//                           />
                          
//                           {/* Dropdown container - moved left with left-4 */}
//                           <div 
//                             ref={dropdownRef}
//                             className="absolute z-50 right-10 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
//                           >
//                             {/* Dropdown items with left-aligned text */}
//                             <div className="flex flex-col">
//                               <button
//                                 onClick={() => handleNavigation(item.id, "profile")}
//                                 className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
//                               >
//                                 View profile
//                               </button>
                              
//                               <button
//                                 onClick={() => handleNavigation(item.id, "weight")}
//                                 className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
//                               >
//                                 Request new weight
//                               </button>
                              
//                               <button
//                                 onClick={() => handleNavigation(item.id, "health")}
//                                 className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
//                               >
//                                 Request health status
//                               </button>
                              
//                               <button
//                                 onClick={() => handleNavigation(item.id, "treatment")}
//                                 className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
//                               >
//                                 Record treatment
//                               </button>
                              
//                               <button
//                                 onClick={() => handleNavigation(item.id, "assign")}
//                                 className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors"
//                               >
//                                 Assign other task
//                               </button>
//                             </div>
//                           </div>
//                         </>
//                       )}
//                     </td>
//                   </tr>
//                 </React.Fragment>
//               ))}
//             </tbody>
//           </table>
//         </div>
//         </div>
//       </div>
//         <FilterModal
//             open={isFilterOpen}
//             onClose={() => setIsFilterOpen(false)}
//             onApply={(newFilters) => setFilters(newFilters)}
//         />

//     </PageLayout>
//   );
// };

// export default Livestock;