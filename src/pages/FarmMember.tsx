import React, { useEffect, useRef, useState } from "react";
import PageLayout from "../layout/PageLayout";
import { MoreVertical, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import FilterModal from "../layout/FilterModal";
import { getRequest, delRequest } from "../utils/request";
import { toast, ToastContainer } from "react-toastify";

// Define interface for API response user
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

interface UsersResponse {
  success: boolean;
  message: string;
  data: {
    users: ApiUser[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

// Interface for the displayed user data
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

// Delete Confirmation Modal Component
const DeleteConfirmationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  userName: string;
  userRole: string;
  isLoading: boolean;
}> = ({ isOpen, onClose, onConfirm, userName, userRole, isLoading }) => {
  if (!isOpen) return null;

  return (
    <PageLayout>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-8">
        {/* Modal */}
        <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Remove Team Member</h3>
              <p className="text-sm text-gray-500 mt-1">Confirm removal action</p>
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              disabled={isLoading}
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6">
            <div className="flex items-start gap-4 mb-6">
              <div className="flex-shrink-0">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.23 16.5c-.77.833.192 2.5 1.732 2.5z" />
                  </svg>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">
                  Are you sure you want to remove <span className="font-semibold text-gray-900">{userName}</span> from your farm team?
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  Role: <span className="font-medium">{userRole}</span>
                </p>
                <div className="mt-4 p-3 bg-yellow-50 rounded-md border border-yellow-100">
                  <p className="text-xs text-yellow-800">
                    <span className="font-semibold">Note:</span> This action cannot be undone. The user will lose access to the farm management system.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Removing...
                </>
              ) : (
                "Remove User"
              )}
            </button>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

const FarmTeamMember: React.FC = () => {
  const navigate = useNavigate();
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [users, setUsers] = useState<DisplayUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalUsers, setTotalUsers] = useState(0);
  const [selectedRole, setSelectedRole] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  
  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<{
    id: string;
    name: string;
    role: string;
  } | null>(null);
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("Fetching users...");
      const response = await getRequest('users') as UsersResponse;
      console.log("Fetched users response:", response);
      
      if (response.success) {
        console.log("Users data:", response.data.users);
        console.log("Number of users:", response.data.users.length);
        // Convert API users to display format
        const displayUsers = response.data.users.map(convertToDisplayUser);
        setUsers(displayUsers);
        setTotalUsers(response.data.pagination.total);
      } else {
        const errorMsg = response.message || "Failed to fetch users";
        setError(errorMsg);
        toast.error(errorMsg);
      }
    } catch (err: any) {
      console.error("Error fetching users:", err);
      const errorMsg = err.message || "An error occurred while fetching users";
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  // Open delete confirmation modal
  const openDeleteModal = (userId: string, userName: string, userRole: string) => {
    setUserToDelete({
      id: userId,
      name: userName,
      role: userRole
    });
    setDeleteModalOpen(true);
    setOpenDropdownId(null); // Close dropdown when modal opens
  };

  // Close delete confirmation modal
  const closeDeleteModal = () => {
    if (deletingUserId) return; // Don't close if deletion is in progress
    setDeleteModalOpen(false);
    setUserToDelete(null);
  };

  // Handle user deletion
  const handleDeleteUser = async () => {
    if (!userToDelete) return;

    try {
      setDeletingUserId(userToDelete.id);
      console.log(`Deleting user with ID: ${userToDelete.id}`);
      
      const response = await delRequest(`users/${userToDelete.id}`);
      console.log("Delete response:", response);
      
      if (response.success) {
        // Remove user from state
        setUsers(prevUsers => prevUsers.filter(user => user.id !== userToDelete.id));
        setTotalUsers(prev => prev - 1);
        toast.success("User removed successfully!");
        
        // Close modal
        setDeleteModalOpen(false);
        setUserToDelete(null);
      } else {
        const errorMsg = response.message || "Failed to remove user";
        toast.error(errorMsg);
      }
    } catch (err: any) {
      console.error("Error deleting user:", err);
      const errorMsg = err.message || "An error occurred while removing user";
      toast.error(errorMsg);
    } finally {
      setDeletingUserId(null);
    }
  };

  // Convert API user to display format
  const convertToDisplayUser = (user: ApiUser): DisplayUser => {
    // Determine status based on lastLogin and isVerified
    let lastLoginDate;
    try {
      lastLoginDate = new Date(user.lastLogin);
      if (isNaN(lastLoginDate.getTime())) {
        // If lastLogin is invalid, use current date
        lastLoginDate = new Date();
      }
    } catch {
      lastLoginDate = new Date();
    }
    
    const now = new Date();
    const daysSinceLastLogin = Math.floor((now.getTime() - lastLoginDate.getTime()) / (1000 * 60 * 60 * 24));
    
    let status: string;
    if (user.isVerified) {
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
      id: user.id,
      name: user.fullName,
      email: user.email,
      phoneNumber: user.phone,
      role: roleDisplayMap[user.role] || user.role,
      status: status,
      lastActive: lastActive,
      image: user.avatar || defaultImage,
      location: user.location,
      companyName: user.companyName
    };
  };

  // Filter and search users
  const filteredUsers = React.useMemo(() => {
    if (!users.length) return [];

    return users.filter((item) => {
      // Search filter
      const matchesSearch = 
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.email.toLowerCase().includes(search.toLowerCase()) ||
        item.phoneNumber.toLowerCase().includes(search.toLowerCase());
      
      // Role filter
      const matchesRole = selectedRole === "all" || 
        item.role.toLowerCase() === selectedRole.toLowerCase();
      
      // Status filter
      const matchesStatus = selectedStatus === "all" || 
        item.status.toLowerCase() === selectedStatus.toLowerCase();
      
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, selectedRole, selectedStatus]);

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

  // Loading state
  if (loading) {
    return (
      <PageLayout>
        <ToastContainer />
        <div className="w-full h-screen flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                User management: Your farm team
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Manage access and roles for all individuals working on your farm.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-4"></div>
              <p className="text-gray-600">Loading users...</p>
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <ToastContainer />
      
      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={deleteModalOpen}
        onClose={closeDeleteModal}
        onConfirm={handleDeleteUser}
        userName={userToDelete?.name || ""}
        userRole={userToDelete?.role || ""}
        isLoading={deletingUserId !== null}
      />

      <div className="w-full h-screen flex flex-col">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
              User management: Your farm team
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Manage access and roles for all individuals working on your farm.
            </p>
          </div>

          <div className="flex flex-row xs:flex-row gap-2 flex-shrink-0">
            <button className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors whitespace-nowrap">
              Export CSV
            </button>
            <button
              onClick={() => {
                navigate("/user-management/team-members/roleandpermission");
              }}
              className="px-3 py-2 bg-green-600 text-white rounded-lg text-xs sm:text-sm hover:bg-green-700 transition-colors whitespace-nowrap"
            >
              Assign New Role
            </button>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="border border-[#E6E6E6] rounded-lg flex flex-col flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <p className="mt-1 text-sm font-medium text-gray-700 px-4 py-3">
              Total team members: {filteredUsers.length} 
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
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]"
              >
                <option value="all">All Roles</option>
                <option value="farm keeper">Farm Keeper</option>
                <option value="coworker">Coworker</option>
                <option value="admin">Admin</option>
                <option value="veterinarian">Veterinarian</option>
                <option value="manager">Manager</option>
              </select>
              <select
                name="Sort by status"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="not active">Not active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Table Container with fixed height */}
          <div className="flex-1 min-h-0 relative">
            {filteredUsers.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <p className="text-gray-600">No users found</p>
                  {search && (
                    <button 
                      onClick={() => setSearch("")}
                      className="mt-2 text-green-600 hover:text-green-700 text-sm"
                    >
                      Clear search
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="h-full overflow-auto">
                <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Phone number
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Last active
                      </th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredUsers.map((item) => (
                      <React.Fragment key={item.id}>
                        <tr className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              {/* Circular Image */}
                              <div className="flex-shrink-0">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                              </div>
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
                            {item.phoneNumber}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                item.status === "Active"
                                  ? "bg-green-100 text-green-800"
                                  : item.status === "Not active"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {item.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                            {item.lastActive}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
                            <button
                              onClick={() => handleDropdownToggle(item.id)}
                              className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
                              disabled={deletingUserId === item.id}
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
                                <div
                                  ref={dropdownRef}
                                  className="absolute z-50 right-10 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
                                >
                                  <div className="flex flex-col">
                                    <button
                                      onClick={() => {
                                        navigate(`/user-management/team-members/${item.id}`);
                                        setOpenDropdownId(null);
                                      }}
                                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                    >
                                      View details
                                    </button>

                                    <button
                                      onClick={() => {
                                        navigate(`/user-management/team-members/${item.id}/assign-task`);
                                        setOpenDropdownId(null);
                                      }}
                                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                    >
                                      Assign task
                                    </button>

                                    <button
                                      onClick={() => {
                                        openDeleteModal(item.id, item.name, item.role);
                                      }}
                                      disabled={deletingUserId === item.id}
                                      className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-red-700 transition-colors"
                                    >
                                      Remove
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
            )}
          </div>
        </div>
        <FilterModal
          open={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          onApply={(newFilters) => {}}
        />
      </div>
    </PageLayout>
  );
};

export default FarmTeamMember;




// import React, { useEffect, useRef, useState } from "react";
// import PageLayout from "../layout/PageLayout";
// import { MoreVertical } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import FilterModal from "../layout/FilterModal";
// import { getRequest, delRequest } from "../utils/request";
// import { toast, ToastContainer } from "react-toastify";

// // Define interface for API response user
// interface ApiUser {
//   id: string;
//   fullName: string;
//   email: string;
//   phone: string;
//   companyName: string;
//   role: string;
//   isVerified: boolean;
//   avatar: string | null;
//   location: string;
//   createdAt: string;
//   updatedAt: string;
//   lastLogin: string;
//   companyId: string;
// }

// interface UsersResponse {
//   success: boolean;
//   message: string;
//   data: {
//     users: ApiUser[];
//     pagination: {
//       page: number;
//       limit: number;
//       total: number;
//       pages: number;
//     };
//   };
// }

// // Interface for the displayed user data
// interface DisplayUser {
//   id: string;
//   name: string;
//   email: string;
//   phoneNumber: string;
//   role: string;
//   status: string;
//   lastActive: string;
//   image: string;
//   location: string;
//   companyName: string;
// }

// const FarmTeamMember: React.FC = () => {
//   const navigate = useNavigate();
//   const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
//   const [search, setSearch] = useState("");
//   const [isFilterOpen, setIsFilterOpen] = useState(false);
//   const [users, setUsers] = useState<DisplayUser[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);
//   const [totalUsers, setTotalUsers] = useState(0);
//   const [selectedRole, setSelectedRole] = useState<string>("all");
//   const [selectedStatus, setSelectedStatus] = useState<string>("all");
//   const [deletingUserId, setDeletingUserId] = useState<string | null>(null);

//   const dropdownRef = useRef<HTMLDivElement | null>(null);

//   // Fetch users on component mount
//   useEffect(() => {
//     fetchUsers();
//   }, []);

//   const fetchUsers = async () => {
//     try {
//       setLoading(true);
//       setError(null);
//       console.log("Fetching users...");
//       const response = await getRequest('users') as UsersResponse;
//       console.log("Fetched users response:", response);
      
//       if (response.success) {
//         console.log("Users data:", response.data.users);
//         console.log("Number of users:", response.data.users.length);
//         // Convert API users to display format
//         const displayUsers = response.data.users.map(convertToDisplayUser);
//         setUsers(displayUsers);
//         setTotalUsers(response.data.pagination.total);
//       } else {
//         const errorMsg = response.message || "Failed to fetch users";
//         setError(errorMsg);
//         toast.error(errorMsg);
//       }
//     } catch (err: any) {
//       console.error("Error fetching users:", err);
//       const errorMsg = err.message || "An error occurred while fetching users";
//       setError(errorMsg);
//       toast.error(errorMsg);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Handle user deletion
//   const handleDeleteUser = async (userId: string) => {
//     if (!window.confirm("Are you sure you want to remove this user?")) {
//       return;
//     }

//     try {
//       setDeletingUserId(userId);
//       console.log(`Deleting user with ID: ${userId}`);
      
//       const response = await delRequest(`users/${userId}`);
//       console.log("Delete response:", response);
      
//       if (response.success) {
//         // Remove user from state
//         setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
//         setTotalUsers(prev => prev - 1);
//         toast.success("User removed successfully!");
        
//         // Close dropdown if open
//         setOpenDropdownId(null);
//       } else {
//         const errorMsg = response.message || "Failed to remove user";
//         toast.error(errorMsg);
//       }
//     } catch (err: any) {
//       console.error("Error deleting user:", err);
//       const errorMsg = err.message || "An error occurred while removing user";
//       toast.error(errorMsg);
//     } finally {
//       setDeletingUserId(null);
//     }
//   };

//   // Convert API user to display format
//   const convertToDisplayUser = (user: ApiUser): DisplayUser => {
//     // Determine status based on lastLogin and isVerified
//     let lastLoginDate;
//     try {
//       lastLoginDate = new Date(user.lastLogin);
//       if (isNaN(lastLoginDate.getTime())) {
//         // If lastLogin is invalid, use current date
//         lastLoginDate = new Date();
//       }
//     } catch {
//       lastLoginDate = new Date();
//     }
    
//     const now = new Date();
//     const daysSinceLastLogin = Math.floor((now.getTime() - lastLoginDate.getTime()) / (1000 * 60 * 60 * 24));
    
//     let status: string;
//     if (user.isVerified) {
//       status = daysSinceLastLogin <= 7 ? "Active" : "Not active";
//     } else {
//       status = "Inactive";
//     }
    
//     // Format last active date
//     const lastActive = lastLoginDate.toLocaleDateString('en-US', {
//       month: 'short',
//       day: 'numeric',
//       year: 'numeric'
//     });

//     // Get role display name
//     const roleDisplayMap: Record<string, string> = {
//       'COWORKER': 'Coworker',
//       'FARM_KEEPER': 'Farm Keeper',
//       'ADMIN': 'Admin',
//       'VET': 'Veterinarian',
//       'MANAGER': 'Manager',
//       'WORKER': 'Worker' // Adding WORKER if it exists
//     };

//     // Use default image if no avatar
//     const defaultImage = "https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80";

//     return {
//       id: user.id,
//       name: user.fullName,
//       email: user.email,
//       phoneNumber: user.phone,
//       role: roleDisplayMap[user.role] || user.role,
//       status: status,
//       lastActive: lastActive,
//       image: user.avatar || defaultImage,
//       location: user.location,
//       companyName: user.companyName
//     };
//   };

//   // Filter and search users
//   const filteredUsers = React.useMemo(() => {
//     if (!users.length) return [];

//     return users.filter((item) => {
//       // Search filter
//       const matchesSearch = 
//         item.name.toLowerCase().includes(search.toLowerCase()) ||
//         item.email.toLowerCase().includes(search.toLowerCase()) ||
//         item.phoneNumber.toLowerCase().includes(search.toLowerCase());
      
//       // Role filter
//       const matchesRole = selectedRole === "all" || 
//         item.role.toLowerCase() === selectedRole.toLowerCase();
      
//       // Status filter
//       const matchesStatus = selectedStatus === "all" || 
//         item.status.toLowerCase() === selectedStatus.toLowerCase();
      
//       return matchesSearch && matchesRole && matchesStatus;
//     });
//   }, [users, search, selectedRole, selectedStatus]);

//   const handleDropdownToggle = (id: string) => {
//     setOpenDropdownId(openDropdownId === id ? null : id);
//   };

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

//   // Loading state
//   if (loading) {
//     return (
//       <PageLayout>
//         <ToastContainer />
//         <div className="w-full h-screen flex flex-col">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
//             <div className="flex-1 min-w-0">
//               <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
//                 User management: Your farm team
//               </h3>
//               <p className="text-sm text-gray-600 mt-1">
//                 Manage access and roles for all individuals working on your farm.
//               </p>
//             </div>
//           </div>
//           <div className="flex items-center justify-center py-20">
//             <div className="text-center">
//               <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-4"></div>
//               <p className="text-gray-600">Loading users...</p>
//             </div>
//           </div>
//         </div>
//       </PageLayout>
//     );
//   }

//   return (
//     <PageLayout>
//       <ToastContainer />
//       <div className="w-full h-screen flex flex-col">
//         {/* Header Section */}
//         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
//           <div className="flex-1 min-w-0">
//             <h3 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
//               User management: Your farm team
//             </h3>
//             <p className="text-sm text-gray-600 mt-1">
//               Manage access and roles for all individuals working on your farm.
//             </p>
//           </div>

//           <div className="flex flex-row xs:flex-row gap-2 flex-shrink-0">
//             <button className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors whitespace-nowrap">
//               Export CSV
//             </button>
//             <button
//               onClick={() => {
//                 navigate("/user-management/team-members/roleandpermission");
//               }}
//               className="px-3 py-2 bg-green-600 text-white rounded-lg text-xs sm:text-sm hover:bg-green-700 transition-colors whitespace-nowrap"
//             >
//               Assign New Role
//             </button>
//           </div>
//         </div>

//         {/* Search + Filter */}
//         <div className="border border-[#E6E6E6] rounded-lg flex flex-col flex-1">
//           <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
//             <p className="mt-1 text-sm font-medium text-gray-700 px-4 py-3">
//               Total team members: {filteredUsers.length} 
//             </p>

//             <div className="flex gap-2 flex-shrink-0 px-4 py-3">
//               <div className="flex-1 min-w-0">
//                 <input
//                   type="text"
//                   placeholder="Search by name/phone number"
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                   className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
//                 />
//               </div>
//               <select
//                 name="Sort by role"
//                 value={selectedRole}
//                 onChange={(e) => setSelectedRole(e.target.value)}
//                 className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]"
//               >
//                 <option value="all">All Roles</option>
//                 <option value="farm keeper">Farm Keeper</option>
//                 <option value="coworker">Coworker</option>
//                 <option value="admin">Admin</option>
//                 <option value="veterinarian">Veterinarian</option>
//                 <option value="manager">Manager</option>
//               </select>
//               <select
//                 name="Sort by status"
//                 value={selectedStatus}
//                 onChange={(e) => setSelectedStatus(e.target.value)}
//                 className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]"
//               >
//                 <option value="all">All Status</option>
//                 <option value="active">Active</option>
//                 <option value="not active">Not active</option>
//                 <option value="inactive">Inactive</option>
//               </select>
//             </div>
//           </div>

//           {/* Table Container with fixed height */}
//           <div className="flex-1 min-h-0 relative">
//             {filteredUsers.length === 0 ? (
//               <div className="flex items-center justify-center h-full">
//                 <div className="text-center">
//                   <p className="text-gray-600">No users found</p>
//                   {search && (
//                     <button 
//                       onClick={() => setSearch("")}
//                       className="mt-2 text-green-600 hover:text-green-700 text-sm"
//                     >
//                       Clear search
//                     </button>
//                   )}
//                 </div>
//               </div>
//             ) : (
//               <div className="h-full overflow-auto">
//                 <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
//                   <thead className="bg-gray-50 sticky top-0 z-10">
//                     <tr>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Name
//                       </th>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Role
//                       </th>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Phone number
//                       </th>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Status
//                       </th>
//                       <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Last active
//                       </th>
//                       <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
//                         Actions
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody className="bg-white divide-y divide-gray-200">
//                     {filteredUsers.map((item) => (
//                       <React.Fragment key={item.id}>
//                         <tr className="hover:bg-gray-50 transition-colors">
//                           <td className="px-4 py-3 whitespace-nowrap">
//                             <div className="flex items-center gap-3">
//                               {/* Circular Image */}
//                               <div className="flex-shrink-0">
//                                 <img
//                                   src={item.image}
//                                   alt={item.name}
//                                   className="w-10 h-10 rounded-full object-cover"
//                                 />
//                               </div>
//                               {/* Name and Email */}
//                               <div className="flex flex-col">
//                                 <span className="text-sm font-medium text-gray-900">
//                                   {item.name}
//                                 </span>
//                                 <span className="text-xs text-gray-500">
//                                   {item.email}
//                                 </span>
//                               </div>
//                             </div>
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
//                             {item.role}
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
//                             {item.phoneNumber}
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap">
//                             <span
//                               className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                                 item.status === "Active"
//                                   ? "bg-green-100 text-green-800"
//                                   : item.status === "Not active"
//                                   ? "bg-yellow-100 text-yellow-800"
//                                   : "bg-red-100 text-red-800"
//                               }`}
//                             >
//                               {item.status}
//                             </span>
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
//                             {item.lastActive}
//                           </td>
//                           <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
//                             <button
//                               onClick={() => handleDropdownToggle(item.id)}
//                               className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
//                               disabled={deletingUserId === item.id}
//                             >
//                               <MoreVertical className="w-4 h-4 text-gray-600" />
//                             </button>

//                             {openDropdownId === item.id && (
//                               <>
//                                 {/* Backdrop overlay */}
//                                 <div
//                                   className="fixed inset-0 z-40"
//                                   onClick={() => setOpenDropdownId(null)}
//                                 />
//                                 <div
//                                   ref={dropdownRef}
//                                   className="absolute z-50 right-10 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
//                                 >
//                                   <div className="flex flex-col">
//                                     <button
//                                       onClick={() => {
//                                         navigate(`/user-management/team-members/${item.id}`);
//                                         setOpenDropdownId(null);
//                                       }}
//                                       className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
//                                     >
//                                       View details
//                                     </button>

//                                     <button
//                                       onClick={() => {
//                                         navigate(`/user-management/team-members/${item.id}/assign-task`);
//                                         setOpenDropdownId(null);
//                                       }}
//                                       className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
//                                     >
//                                       Assign task
//                                     </button>

//                                     <button
//                                       onClick={() => {
//                                         handleDeleteUser(item.id);
//                                         setOpenDropdownId(null);
//                                       }}
//                                       disabled={deletingUserId === item.id}
//                                       className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-red-700 transition-colors flex items-center gap-2"
//                                     >
//                                       {deletingUserId === item.id ? (
//                                         <>
//                                           <div className="h-2 w-2 animate-spin rounded-full border border-red-700 border-t-transparent"></div>
//                                           Removing...
//                                         </>
//                                       ) : (
//                                         "Remove"
//                                       )}
//                                     </button>
//                                   </div>
//                                 </div>
//                               </>
//                             )}
//                           </td>
//                         </tr>
//                       </React.Fragment>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         </div>
//         <FilterModal
//           open={isFilterOpen}
//           onClose={() => setIsFilterOpen(false)}
//           onApply={(newFilters) => {}}
//         />
//       </div>
//     </PageLayout>
//   );
// };

// export default FarmTeamMember;