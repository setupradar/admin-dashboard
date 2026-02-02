import React, { useEffect, useRef, useState } from "react";
import PageLayout from "../layout/PageLayout";
// import FilterModal from "../layout/FilterModal";
import { getRequest } from "../utils/request.utils";
import { toast, ToastContainer } from "react-toastify";

// Interface for task data from API
interface Task {
  id: string;
  name: string;
  description: string;
  priority: string;
  status: string;
  dueDate: string;
  createdAt: string;
  assignedBy: {
    fullName: string;
    role: string;
  };
  assignedTo: {
    fullName: string;
    role: string;
  };
  livestock: {
    tagId: string;
    type: string;
  } | null;
}

interface TasksResponse {
  success: boolean;
  message: string;
  data: {
    tasks: Task[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

// Display task interface
interface DisplayTask {
  id: string;
  loggedBy: string;
  taskDescription: string; 
  dateCreated: string; 
  assignedToName: string; 
  assignedToRole: string; 
  status: string; 
  priority: string; 
  dueDate: string; 
  livestockInfo: string; 
}

const FarmActivity: React.FC = () => {
  const [_openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<DisplayTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  // const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filters, setFilters] = useState({ 
    status: "all", 
    priority: "all",
    role: "all" 
  });
  const [_totalTasks, setTotalTasks] = useState(0);

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Fetch tasks on component mount
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log("Fetching tasks...");
      
      const response = await getRequest('tasks/assigned/all') as TasksResponse;
      console.log("Tasks response:", response);
      
      if (response.success) {
        const displayTasks = response.data.tasks.map(convertToDisplayTask);
        setTasks(displayTasks);
        setTotalTasks(response.data.pagination.total);
      } else {
        setError(response.message || "Failed to fetch tasks");
        toast.error(response.message || "Failed to fetch tasks");
      }
    } catch (err: any) {
      console.error("Error fetching tasks:", err);
      setError(err.message || "An error occurred while fetching tasks");
      toast.error(err.message || "An error occurred while fetching tasks");
    } finally {
      setLoading(false);
    }
  };

  // Convert API task to display format
  const convertToDisplayTask = (task: Task): DisplayTask => {
    // Format date
    const formatDate = (dateString: string) => {
      try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric'
        });
      } catch {
        return 'Invalid date';
      }
    };

    // Map role to display name
    const roleDisplayMap: Record<string, string> = {
      'COWORKER': 'Coworker',
      'FARM_KEEPER': 'Farm Keeper',
      'ADMIN': 'Admin',
      'VET': 'Veterinarian',
      'MANAGER': 'Manager'
    };

    // Get livestock info
    const livestockInfo = task.livestock 
      ? `${task.livestock.tagId} - ${task.livestock.type}`
      : "General farm task";

    // Map priority to display
    const priorityMap: Record<string, string> = {
      'HIGH': 'High',
      'MEDIUM': 'Medium',
      'LOW': 'Low'
    };

    // Map status to display
    const statusMap: Record<string, string> = {
      'PENDING': 'Pending',
      'IN_PROGRESS': 'In Progress',
      'COMPLETED': 'Completed'
    };

    return {
      id: task.id,
      loggedBy: task.assignedBy.fullName,
      taskDescription: task.name,
      dateCreated: formatDate(task.createdAt),
      assignedToName: task.assignedTo.fullName,
      assignedToRole: roleDisplayMap[task.assignedTo.role] || task.assignedTo.role,
      status: statusMap[task.status] || task.status,
      priority: priorityMap[task.priority] || task.priority,
      dueDate: formatDate(task.dueDate),
      livestockInfo: livestockInfo
    };
  };

  // Filter and search tasks
  const filteredTasks = tasks.filter((task) => {
    // Search filter
    const matchesSearch = 
      task.loggedBy.toLowerCase().includes(search.toLowerCase()) ||
      task.taskDescription.toLowerCase().includes(search.toLowerCase()) ||
      task.assignedToName.toLowerCase().includes(search.toLowerCase()) ||
      task.livestockInfo.toLowerCase().includes(search.toLowerCase());

    // Status filter
    const matchesStatus = filters.status === "all" || 
      task.status.toLowerCase() === filters.status.toLowerCase();

    // Role filter
    const matchesRole = filters.role === "all" || 
      task.assignedToRole.toLowerCase() === filters.role.toLowerCase();

    // Priority filter
    const matchesPriority = filters.priority === "all" || 
      task.priority.toLowerCase() === filters.priority.toLowerCase();

    return matchesSearch && matchesStatus && matchesRole && matchesPriority;
  });

  // const handleDropdownToggle = (id: string) => {
  //   setOpenDropdownId(openDropdownId === id ? null : id);
  // };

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

  // Get status badge color
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'in progress':
        return 'bg-blue-100 text-blue-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get priority badge color
  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-orange-100 text-orange-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <ToastContainer />
        <div className="w-full min-h-screen flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl sm:text-xl font-bold text-gray-900 truncate">
                Farm activity log
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Manage all farm activity carried out in your farm 
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mb-4"></div>
              <p className="text-gray-600">Loading farm activities...</p>
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (error) {
    return (
      <PageLayout>
        <ToastContainer />
        <div className="w-full min-h-screen flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl sm:text-xl font-bold text-gray-900 truncate">
                Farm activity log
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Manage all farm activity carried out in your farm 
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <button 
                onClick={fetchTasks}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <ToastContainer />
      <div className="w-full min-h-screen flex flex-col">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl sm:text-2xl font-bold text-gray-900 truncate">
              Farm activity log
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Manage all farm activity carried out in your farm 
            </p>
          </div>

          <div className="flex flex-row xs:flex-row gap-2 flex-shrink-0">
            <button className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm hover:bg-gray-50 transition-colors whitespace-nowrap">
              Export CSV
            </button>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="border border-[#E6E6E6] rounded-lg">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
            <p className="mt-1 text-sm font-medium text-gray-700 px-4 py-3">
              Total activities: {filteredTasks.length}
            </p>

            <div className="flex gap-2 flex-shrink-0 px-4 py-3">
              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  placeholder="Search by task/assigned to/livestock"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <select
                name="Sort by role"
                value={filters.role}
                onChange={(e) => setFilters({...filters, role: e.target.value})}
                className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]"
              >
                <option value="all">All Roles</option>
                <option value="farm keeper">Farm Keeper</option>
                <option value="coworker">Coworker</option>
                <option value="veterinarian">Veterinarian</option>
                <option value="admin">Admin</option>
              </select>
              <select
                name="Sort by status"
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
                className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="in progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
              <select
                name="Sort by priority"
                value={filters.priority}
                onChange={(e) => setFilters({...filters, priority: e.target.value})}
                className="px-3 py-2 border border-[#1D4D4F] rounded-lg text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent min-w-[140px]"
              >
                <option value="all">All Priority</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="w-full overflow-x-auto content-wrapper">
            {filteredTasks.length === 0 ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <p className="text-gray-600">No farm activities found</p>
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
              <table className="min-w-full border border-gray-200 rounded-lg shadow-sm bg-white">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Logged by
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Task description
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assigned to (Role)
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Livestock
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Priority
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Due Date
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date Created
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredTasks.map((task) => (
                    <React.Fragment key={task.id}>
                      <tr className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-900">
                              {task.loggedBy}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-sm text-gray-900 font-medium">
                            {task.taskDescription}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            ID: {task.id}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-gray-900">
                              {task.assignedToName}
                            </span>
                            <span className="text-xs text-gray-500">
                              {task.assignedToRole}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                          {task.livestockInfo}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}
                          >
                            {task.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}
                          >
                            {task.priority}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                          {task.dueDate}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                          {task.dateCreated}
                        </td>
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        {/* <FilterModal
          open={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
          onApply={(newFilters) => setFilters(newFilters)}
        /> */}
      </div>
    </PageLayout>
  );
};

export default FarmActivity;