import React, { useEffect, useRef, useState } from "react";
import { FarmMemberData } from "../utils/mockData";
import type { FarmMemberType } from "../utils/mockData";
import PageLayout from "../layout/PageLayout";
// import { MoreVertical } from "lucide-react";
// import { useNavigate } from "react-router-dom";
import FilterModal from "../layout/FilterModal";

interface Props {
  data: FarmMemberType[];
}

const FarmActivity: React.FC<Props> = () => {
  // const navigate = useNavigate();
  const [_openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [data] = useState<FarmMemberType[]>(FarmMemberData || []);
  const [search, setSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [_filters, setFilters] = useState({ type: "all", health: "all" });

  const filteredData = (data || []).filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.status.toLowerCase().includes(search.toLowerCase()) ||
      item.role.toLowerCase().includes(search.toLowerCase());

    return matchesSearch;
  });

  // const handleDropdownToggle = (id: string) => {
  //   setOpenDropdownId(openDropdownId === id ? null : id);
  // };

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

  // const handleNavigation = (id: string, action: string) => {
  //   navigate(`/livestock/livestockdetails/${id}/${action}`);
  // };

  return (
    <PageLayout>
      <div className="w-full min-h-screen flex flex-col">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
              Farm activity log
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Manage all farm activity carried out in your farm 
            </p>
          </div>

          <div className="flex flex-row xs:flex-row gap-2 flex-shrink-0">
            <button className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors whitespace-nowrap">
              Export CSV
            </button>
            {/* <button
              onClick={() => {
                navigate("/user-management/team-members/roleandpermission");
              }}
              className="px-3 py-2 bg-green-600 text-white rounded-lg text-xs sm:text-sm hover:bg-green-700 transition-colors whitespace-nowrap"
            >
              Assign New Role
            </button> */}
          </div>
        </div>

        {/* Search + Filter */}
        <div className="border border-[#E6E6E6] rounded-lg">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <p className="mt-1 text-sm font-medium text-gray-700 px-4 py-3">
              Total team members: {filteredData.length}
            </p>

            <div className="flex gap-2 flex-shrink-0 px-4 py-3">
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  placeholder="Search by name/phone number"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <select
                name="Sort by role"
                className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]"
              >
                <option>Farm Keeper</option>
                <option>Coworker</option>
              </select>
              <select
                name="Sort by status"
                className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]"
              >
                <option>Not active</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="w-full overflow-x-auto content-wrapper">
            <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Logged in by
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Task description
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                   Date Created
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredData.map((item) => (
                  <React.Fragment key={item.id}>
                    <tr className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          {/* Circular Image */}
                          {/* <div className="flex-shrink-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          </div> */}
                          {/* Name and Email */}
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-900">
                              {item.name}
                            </span>
                            <span className="text-xs text-gray-500">
                              {item.email}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {item.role}
                      </td>
                    
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                        {item.lastActive}
                      </td>
                    </tr>
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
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

export default FarmActivity;