import React, { useEffect, useRef, useState, useCallback } from "react";
import PageLayout from "../layout/PageLayout";
import { MoreVertical, Plus, Filter, ChevronDown, FilePlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FilterModal from "../layout/FilterModal";
import { getRequest, postRequest } from "../utils/request";
import SectionLoader from "../components/SectionLoader";
import OnboardButton from "../components/OnboardButton";
import { createSlug } from "../utils/slug";
import { toast, ToastContainer } from "react-toastify";
import { createCSVExportHandler, type CSVHeader } from "../utils/csvExport";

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

type SortOption = 'recently-added' | 'ascending' | 'descending' | 'health-status';




const Livestock: React.FC = () => {
  const navigate = useNavigate();
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [livestockData, setLivestockData] = useState<Livestock[]>([]);
  const [search, setSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({ type: "all", health: "all" });
  const [sortBy, setSortBy] = useState<SortOption>('recently-added');
  const [isSortOpen, setIsSortOpen] = useState(false);

  // Loading states
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [totalLivestock, setTotalLivestock] = useState<number>(0);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sortRef = useRef<HTMLDivElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const PAGE_SIZE = 10;


const livestockCSVHeaders: CSVHeader[] = [
  { key: 'tagId', label: 'Tag ID' },
  { key: 'type', label: 'Type' },
  { key: 'breed', label: 'Breed' },
  { key: 'gender', label: 'Gender' },
  { key: 'birthDate', label: 'Birth Date' },
  { key: 'age', label: 'Age' }, 
  { key: 'healthStatus', label: 'Health Status' },
  { key: 'weight', label: 'Weight (kg)' },
  { key: 'livestockSource', label: 'Source' },
  { key: 'livestockPurpose', label: 'Purpose' },
  { key: 'isSick', label: 'Is Sick' },
  { key: 'isTreatment', label: 'In Treatment' },
  { key: 'addedBy.fullName', label: 'Added By' },
  { key: 'addedBy.email', label: 'Added By Email' },
  { key: 'createdAt', label: 'Date Added' },
  { key: 'updatedAt', label: 'Last Updated' }
];

const handleCSVExport = createCSVExportHandler(livestockData, {
  filename: 'livestock_records',
  headers: livestockCSVHeaders,
  transformData: (data) => {
    return data.map(item => ({
      ...item,
      birthDate: formatDate(item.birthDate),
      createdAt: formatDate(item.createdAt),
      updatedAt: formatDate(item.updatedAt),
      age: calculateAge(item.birthDate),
      isSick: item.isSick ? 'Yes' : 'No',
      isTreatment: item.isTreatment ? 'Yes' : 'No',
      'addedBy.fullName': item.addedBy.fullName,
      'addedBy.email': item.addedBy.email
    }));
  },
  onSuccess: (filename, recordCount) => {
    toast.success(`Exported ${recordCount} records to ${filename}.csv`);
  },
  onError: (error) => {
    toast.error(`Failed to export CSV: ${error.message}`);
  }
});

const handleExportClick = async () => {
  if (livestockData.length === 0) {
    toast.error('No data available to export');
    return;
  }
  
  setIsExporting(true);
  try {
    await handleCSVExport();
  } finally {
    setIsExporting(false);
  }
};


  const fetchLivestockData = useCallback(async (page: number = 1, isLoadMore: boolean = false): Promise<void> => {
    if (isLoadMore) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    try {
      const response: ApiResponse = await getRequest(`/livestock?page=${page}&limit=${PAGE_SIZE}`);
      console.log("Livestock data fetched:", response);

      if (response.success) {
        const newLivestock = response.data.livestock || [];
        const pagination = response.data.pagination;

        if (isLoadMore) {
          setLivestockData(prev => [...prev, ...newLivestock]);
        } else {
          setLivestockData(newLivestock);
        }

        setTotalLivestock(pagination.total);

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


  const loadMoreData = useCallback(async (): Promise<void> => {
    if (loadingMore || !hasMore) return;

    const nextPage = currentPage + 1;
    await fetchLivestockData(nextPage, true);
    setCurrentPage(nextPage);
  }, [loadingMore, hasMore, currentPage, fetchLivestockData]);

  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const scrollContainer = event.currentTarget;
    const scrollPosition = scrollContainer.scrollTop + scrollContainer.clientHeight;
    const totalHeight = scrollContainer.scrollHeight;


    if (!loadingMore && hasMore && scrollPosition >= totalHeight - 50) {
      loadMoreData();
    }
  }, [loadingMore, hasMore, loadMoreData]);


  const sortData = useCallback((data: Livestock[], sortOption: SortOption): Livestock[] => {
    const sortedData = [...data];

    switch (sortOption) {
      case 'recently-added':
        return sortedData.sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

      case 'ascending':
        return sortedData.sort((a, b) =>
          a.tagId.localeCompare(b.tagId)
        );

      case 'descending':
        return sortedData.sort((a, b) =>
          b.tagId.localeCompare(a.tagId)
        );

      case 'health-status':
        return sortedData.sort((a, b) => {
          const healthOrder = ['HEALTHY', 'RECOVERING', 'SICK', 'CRITICAL', 'IN_TREATEMENT'];
          return healthOrder.indexOf(a.healthStatus) - healthOrder.indexOf(b.healthStatus);
        });

      default:
        return sortedData;
    }
  }, []);

  const filteredData = React.useMemo(() => {
    const filtered = livestockData.filter((item) => {
      const matchesSearch =
        item.tagId.toLowerCase().includes(search.toLowerCase()) ||
        item.type.toLowerCase().includes(search.toLowerCase()) ||
        item.breed.toLowerCase().includes(search.toLowerCase()) ||
        item.healthStatus.toLowerCase().includes(search.toLowerCase());

      const matchesType =
        filters.type === "all" || item.type.toLowerCase().includes(filters.type.toLowerCase());

      const matchesHealth =
        filters.health === "all" || item.healthStatus.toLowerCase().includes(filters.health.toLowerCase());

      return matchesSearch && matchesType && matchesHealth;
    });

    return sortData(filtered, sortBy);
  }, [livestockData, search, filters, sortBy, sortData]);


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

  const handleSortSelect = (option: SortOption) => {
    setSortBy(option);
    setIsSortOpen(false);
  };

  const getSortLabel = (option: SortOption): string => {
    switch (option) {
      case 'recently-added': return 'Recently added';
      case 'ascending': return 'Ascending order';
      case 'descending': return 'Descending order';
      case 'health-status': return 'Health status';
      default: return 'Recently added';
    }
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdownId(null);
      }

      if (
        sortRef.current &&
        !sortRef.current.contains(event.target as Node)
      ) {
        setIsSortOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    fetchLivestockData(1, false);
  }, [fetchLivestockData]);


  const handleWeightUpdateRequest = async (livestockId: string) => {
    try{
      const response = await postRequest(`/notifications/${livestockId}/weight-update`,
        {
          additionalNotes: "Kindly send the update of the livestock weight"
        });

      if(response.success){
        toast.success(response.message || "Weight update request sent successfully.");
        setOpenDropdownId(null);
      } else {
        toast.error(response.message || "Failed to send weight update request.");
      }
    } catch (error: any) {
      console.error("Error sending weight update request:", error);
      toast.error(error.message || "An error occurred while sending the weight update request.");
    }
  };
  

  const handleHealthUpdateRequest = async (livestockId: string) => {
    try {
      const response = await postRequest(`/notifications/${livestockId}/request-health-update`, 
        {
          additionalNotes: "Kindly send the update of the livestock health status"
        });
        if(response.success){
          toast.success(response.message || "Health update request sent successfully.");
          setOpenDropdownId(null);
        } else {
          toast.error(response.message || "Failed to send health update request.");
        }
    } catch (error: any) {
      console.error("Error sending health update request:", error);
      toast.error(error.message || "An error occurred while sending the health update request.");
    }
  };

    const handleNavigation = (livestock: Livestock, action: string) => {
      switch(action) {
        case "weight":
          handleWeightUpdateRequest(livestock.id);
          break;
        case "health":
          handleHealthUpdateRequest(livestock.id);
          break;
        case "treatment":
        //   const slug = createSlug(livestock);
        // navigate(`/livestock/${slug}/${action}`, {
        //   state: { livestockId: livestock.id }
        // });
          navigate(`/livestock/${livestock.id}/treatment`, {
            state: { livestockData: livestock }
          });
          break;
        default:
          break;
      }
    };
  // const handleNavigation = (livestock: Livestock, action: string) => {
  //   navigate(`/livestock/${livestock.id}/${action}`, {
  //     state: { livestockData: livestock }
  //   });
  // };
  const handleProfileNavigation = (livestock: Livestock) => {
    navigate(`/livestock/${livestock.id}/`, {
      state: { livestockData: livestock }
    });

  };

  return (
    <PageLayout>
      <div className="w-full min-h-screen flex flex-col">
        <ToastContainer />  
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl sm:text-xl font-bold text-gray-900 truncate">
              Ogbomosho Dairy Farm
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Overview and management of all animals in your herd.
            </p>
          </div>
          <div className="flex flex-row xs:flex-row gap-2 flex-shrink-0">
            <OnboardButton
              click={handleExportClick}
              text={
                <div className="flex items-center gap-2">
                  {isExporting ? (
                    <div className="w-4 h-4 border-2 border-gray-300 border-t-[#1D4D4F] rounded-full animate-spin" />
                  ) : (
                    <FilePlus className="w-4 h-4" />
                  )}
                  Export CSV
                  {livestockData.length > 0 && ` (${livestockData.length})`}
                </div>
              }
              type="button"
              className={`border border-[#1D4D4F] text-black rounded-lg bg-transparent ${
                isExporting || livestockData.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
              }`}
              disable={isExporting || livestockData.length === 0}
            />

            <OnboardButton
              click={() => navigate('/livestock/addlivestock')}
              text={
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Add New Livestock
                </div>
              }
              type="button"
              className="bg-[#1D4D4F] text-white rounded-lg"
            />
          </div>
        </div>

        <div className="h-screen border border-[#E6E6E6] rounded-lg overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <p className="mt-1 text-sm font-medium text-gray-700 px-4 py-3">
              Total livestock: {totalLivestock}
              {filteredData.length !== livestockData.length && ` (Showing ${filteredData.length} filtered)`}
            </p>

            <div className="flex gap-2 flex-shrink-0 px-4 py-3">
              <div className="flex-1 mt-4 min-w-0 ">
                <input
                  type="text"
                  placeholder="Search by tag ID, type, breed, or health..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <div>
                <OnboardButton
                  click={() => setIsFilterOpen(true)}
                  text={
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4" />
                      Filter
                    </div>
                  }
                  type="button"
                  className="border border-[#1D4D4F] rounded-lg bg-transparent whitespace-nowrap text-sm px-3 py-2 min-w-[80px]"
                />
              </div>
              {/* Sort Dropdown */}
              <div className="relative bg-transparent" ref={sortRef}>
                <OnboardButton
                  click={() => setIsSortOpen(!isSortOpen)}
                  text={
                    <div className="flex items-center justify-between gap-2 w-full">
                      <span>{getSortLabel(sortBy)}</span>
                      <ChevronDown className={`w-4 h-4 transition-transform ${isSortOpen ? 'rotate-180' : ''}`} />
                    </div>
                  }
                  type="button"
                  className="border border-[#1D4D4F] rounded-lg text-sm px-3 py-2 min-w-[140px] text-left justify-start bg-transparent"
                />

                {isSortOpen && (
                  <div className="absolute right-0 mt-1 w-full bg-white border border-gray-200 bg-transparent rounded-lg shadow-lg z-50">
                    {(['recently-added', 'ascending', 'descending', 'health-status'] as SortOption[]).map((option) => (
                      <button
                        key={option}
                        onClick={() => handleSortSelect(option)}
                        className={`w-full bg-transparent px-4 py-2 text-sm text-left ${sortBy === option ? 'bg-gray-50 text-[#1D4D4F] font-medium' : 'text-gray-700'
                          } ${option === 'recently-added' ? 'rounded-t-lg' : ''} ${option === 'health-status' ? 'rounded-b-lg' : ''
                          }`}
                      >
                        {getSortLabel(option)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {loading ? (
            <div className="flex items-center justify-center">
              <SectionLoader />
            </div>
          ) : (
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="h-screen overflow-auto content-wrapper"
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
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${item.healthStatus === "HEALTHY"
                              ? "bg-green-100 text-green-800"
                              : item.healthStatus === "RECOVERING"
                                ? "bg-yellow-100 text-yellow-800"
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
                          <OnboardButton
                            click={() => handleDropdownToggle(item.id)}
                            text={<MoreVertical className="w-4 h-4 text-gray-600" />}
                            type="button"
                            className="inline-flex items-center bg-transparent p-1 hover:bg-gray-200 rounded transition-colors min-w-fit"
                          />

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
                                    onClick={() => handleProfileNavigation(item)}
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

                                  {/* <button
                                    onClick={() => handleNavigation(item, "treatment")}
                                    className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                  >
                                    Record treatment
                                  </button> */}

                                  <button
                                    onClick={() => navigate("/tasks/addtask")}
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