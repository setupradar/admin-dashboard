import React, { useEffect, useRef, useState } from "react";
import { mockData } from "../utils/mockData";
import type { LivestockTypes } from "../utils/mockData";
import PageLayout from "../layout/PageLayout";
import { MoreVertical } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FilterModal from "../layout/FilterModal";

interface Props {
  data: LivestockTypes[];
}

const Livestock: React.FC<Props> = () => {
  const navigate = useNavigate();
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [data, setData] = useState<LivestockTypes[]>(mockData || []);
  const [search, setSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({ type: "all", health: "all" });


const filteredData = (data || []).filter((item) => {
  const matchesSearch =
    item.id.toLowerCase().includes(search.toLowerCase()) ||
    item.type.toLowerCase().includes(search.toLowerCase()) ||
    item.health.toLowerCase().includes(search.toLowerCase());

  const matchesType =
    filters.type === "all" || item.type.toLowerCase() === filters.type;

  const matchesHealth =
    filters.health === "all" || item.health.toLowerCase() === filters.health;

  return matchesSearch && matchesType && matchesHealth;
});


  const handleDropdownToggle = (id: string) => {
    setOpenDropdownId(openDropdownId === id ? null : id);
  };

  const dropdownRef = useRef<HTMLDivElement | null>(null);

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

  const handleNavigation = (id: string, action: string) => {
    navigate(`/livestock/livestockdetails/${id}/${action}`);
  };

  return (
    <PageLayout>
      <div className="w-full min-h-screen flex flex-col">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
              Ogbomosho Dairy Farm
            </h1>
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
              Total livestock: {filteredData.length}
            </p>

        <div className="flex gap-2 flex-shrink-0 px-4 py-3">
            <div className="flex-1 min-w-0">
                <input
                  type="text"
                  placeholder="Search by ID, tag, or type..."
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

        {/* Table */}
        <div className="w-full overflow-x-auto content-wrapper">
          <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Animal ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sex</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Age</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Weight (kg)</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Health</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Activity</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">Created By</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Assigned To</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden lg:table-cell">Last Updated</th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredData.map((item) => (
                <React.Fragment key={item.id}>
                  <tr className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">{item.id}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.type}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.sex}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.age}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.weight}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.health}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">{item.activity}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 hidden md:table-cell">{item.createdBy}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 hidden lg:table-cell">{item.assignedTo}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 hidden lg:table-cell">{item.lastUpdated}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
                      <button 
                        onClick={() => handleDropdownToggle(item.id)}
                        className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-600" />
                      </button>

                      {openDropdownId === item.id && (
                        <>
                          {/* Backdrop overlay */}
                          <div 
                            className="fixed inset-0 z-40"
                            onClick={() => setOpenDropdownId(null)}
                          />
                          
                          {/* Dropdown container - moved left with left-4 */}
                          <div 
                            ref={dropdownRef}
                            className="absolute z-50 right-10 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
                          >
                            {/* Dropdown items with left-aligned text */}
                            <div className="flex flex-col">
                              <button
                                onClick={() => handleNavigation(item.id, "profile")}
                                className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                              >
                                View profile
                              </button>
                              
                              <button
                                onClick={() => handleNavigation(item.id, "weight")}
                                className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                              >
                                Request new weight
                              </button>
                              
                              <button
                                onClick={() => handleNavigation(item.id, "health")}
                                className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                              >
                                Request health status
                              </button>
                              
                              <button
                                onClick={() => handleNavigation(item.id, "treatment")}
                                className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                              >
                                Record treatment
                              </button>
                              
                              <button
                                onClick={() => handleNavigation(item.id, "assign")}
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
            </tbody>
          </table>
        </div>
        </div>
      </div>
        <FilterModal
            open={isFilterOpen}
            onClose={() => setIsFilterOpen(false)}
            onApply={(newFilters) => setFilters(newFilters)}
        />

    </PageLayout>
  );
};

export default Livestock;