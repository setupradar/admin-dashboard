import React, { useEffect, useRef, useState } from "react";
import { Search, Filter, MoreVertical } from "lucide-react";
import PageLayout from "../layout/PageLayout";
import { useNavigate } from "react-router-dom";
import TasksDetailsModal, { type Task } from "../layout/TaksDetailModal";
import TaskFilterModal from "../layout/TaskFliterModal";
import { getRequest } from "../utils/request.utils";
import SectionLoader from "../components/SectionLoader";

interface ApiTask {
  id: string;
  name: string;
  description: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  companyId: string;
  dueDate: string;
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "OVERDUE";
  assignedToId: string;
  assignedById: string;
  livestockId: string | null;
  createdAt: string;
  updatedAt: string;
  assignedTo: {
    id: string;
    fullName: string;
    role: string;
  };
  assignedBy: {
    id: string;
    fullName: string;
    role: string;
  };
  livestock: {
    id: string;
    tagId: string;
    type: string;
    breed: string;
    birthDate: string;
    healthStatus: string;
    weight: number;
    gender: string;
  } | null;
}

interface ApiResponse {
  success: boolean;
  message: string;
  data: {
    tasks: ApiTask[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      pages: number;
    };
  };
}

// Format date for display
const formatDate = (isoString: string): string => {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Format date with time
const formatDateTime = (isoString: string): string => {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const TaskManagement = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<ApiTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({
    status: "all",
    team: "all",
    priority: 'all',
    startDate: '',
    endDate: ''
  });

  // Summary counts
  const [summary, setSummary] = useState({
    total: 0,
    overdue: 0,
    completed: 0
  });

  // Get unique team members from tasks
  const teamOptions = React.useMemo(() => {
    const uniqueTeams = new Set<string>();
    tasks.forEach(task => {
      if (task.assignedTo?.fullName) {
        uniqueTeams.add(task.assignedTo.fullName);
      }
    });
    return ['all', ...Array.from(uniqueTeams)];
  }, [tasks]);

  // Fetch tasks on component mount
  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      try {
        const response = await getRequest("/tasks/assigned/all") as ApiResponse;
        if (response.success) {
          setTasks(response.data.tasks);

          // Calculate summary counts
          const tasksData = response.data.tasks;
          const now = new Date();

          const overdueCount = tasksData.filter(task => {
            const dueDate = new Date(task.dueDate);
            return task.status !== "COMPLETED" && dueDate < now;
          }).length;

          const completedCount = tasksData.filter(task =>
            task.status === "COMPLETED"
          ).length;

          setSummary({
            total: tasksData.length,
            overdue: overdueCount,
            completed: completedCount
          });
        }
      } catch (error) {
        console.error("Error fetching tasks:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // Convert API task to TaskDetailsModal format
  const convertToTaskModalFormat = (apiTask: ApiTask): Task => {
    const dueDate = new Date(apiTask.dueDate);
    const now = new Date();
    const isOverdue = dueDate < now && apiTask.status !== "COMPLETED";

    // Determine status for display
    let displayStatus = apiTask.status;
    if (isOverdue) {
      displayStatus = "OVERDUE";
    }

    return {
      id: apiTask.id,
      description: apiTask.description,
      assignedTo: apiTask.assignedTo?.fullName || "Unassigned",
      role: apiTask.assignedTo?.role || "Unknown",
      dateCreated: formatDateTime(apiTask.createdAt),
      status: displayStatus,
      priority: apiTask.priority,
      dueDate: formatDate(apiTask.dueDate),
      lastUpdated: apiTask.updatedAt ? formatDateTime(apiTask.updatedAt) : "Nil",
      reoccurrence: "None",
      createdBy: apiTask.assignedBy?.fullName || "Unknown",
      taskName: apiTask.name,
      livestock: apiTask.livestock ? {
        tagId: apiTask.livestock.tagId,
        type: apiTask.livestock.type
      } : null
    };
  };

  // Filter logic
  const filteredTasks = tasks.filter((task) => {
    // Active filter for summary cards
    if (activeFilter === "overdue") {
      const dueDate = new Date(task.dueDate);
      const now = new Date();
      return task.status !== "COMPLETED" && dueDate < now;
    }
    if (activeFilter === "completed") return task.status === "COMPLETED";

    const matchesSearch =
      task.name.toLowerCase().includes(search.toLowerCase()) ||
      task.description.toLowerCase().includes(search.toLowerCase()) ||
      task.assignedTo?.fullName?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      filters.status === "all" || task.status === filters.status.toUpperCase();

    const matchesTeam =
      filters.team === "all" ||
      task.assignedTo?.fullName?.toLowerCase() === filters.team.toLowerCase();

    const matchesPriority =
      filters.priority === "all" ||
      task.priority.toLowerCase() === filters.priority.toLowerCase();

    const matchesDate =
      (!filters.startDate || new Date(task.dueDate) >= new Date(filters.startDate)) &&
      (!filters.endDate || new Date(task.dueDate) <= new Date(filters.endDate));

    return matchesSearch && matchesStatus && matchesTeam && matchesPriority && matchesDate;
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

  // const handleNavigation = (id: string, action: string) => {
  //   navigate(`/livestock/livestockdetails/${id}/${action}`);
  // };

  const handleViewDetails = (task: ApiTask) => {
    setSelectedTask(convertToTaskModalFormat(task));
    setIsModalOpen(true);
  };

  //   if (loading) {
  //     return (
  //       <PageLayout>
  //         <div className="p-6">
  //           <SectionLoader />
  //         </div>
  //       </PageLayout>
  //     );
  //   }

  return (
    <PageLayout>
      <div className="p-6 bg-gray-50 min-h-screen">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900">
              Task management
            </h2>
            <p className="text-gray-500 text-sm">
              Manage and track all farm-wide activities and assignments.
            </p>
          </div>
          <button
            onClick={() => navigate('/tasks/addtask')}
            className="bg-green-900 text-white px-4 py-2 rounded-lg hover:bg-green-800"
          >
            + Add New Task
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div
            onClick={() => setActiveFilter("all")}
            className={`p-4 rounded-lg border cursor-pointer ${activeFilter === "all"
                ? "border-green-900 shadow-md"
                : "border-gray-200"
              }`}
          >
            <h2 className="text-lg font-semibold">Total active tasks</h2>
            <p className="text-2xl font-bold">{summary.total}</p>
            <p className="text-sm text-gray-500">
              Tasks currently open or in progress
            </p>
          </div>

          <div
            onClick={() => setActiveFilter("overdue")}
            className={`p-4 rounded-lg border cursor-pointer ${activeFilter === "overdue"
                ? "border-green-900 shadow-md"
                : "border-gray-200"
              }`}
          >
            <h2 className="text-lg font-semibold">Overdue tasks</h2>
            <p className="text-2xl font-bold">{summary.overdue}</p>
            <p className="text-sm text-gray-500">Tasks past their due date.</p>
          </div>

          <div
            onClick={() => setActiveFilter("completed")}
            className={`p-4 rounded-lg border cursor-pointer ${activeFilter === "completed"
                ? "border-green-900 shadow-md"
                : "border-gray-200"
              }`}
          >
            <h2 className="text-lg font-semibold">Tasks completed</h2>
            <p className="text-2xl font-bold">{summary.completed}</p>
            <p className="text-sm text-gray-500">
              Activities successfully finished by the team.
            </p>
          </div>
        </div>

        {/* Search + Filter */}
        <div className="overflow-x-auto bg-white rounded-lg shadow content-wrapper">
          <div className="flex justify-end items-center mb-4 p-4">
            <div className="flex items-center bg-white px-3 py-2 rounded-lg shadow-sm border w-auto">
              <Search className="text-gray-400 mr-2" size={18} />
              <input
                type="text"
                placeholder="Search by task or description"
                className="w-full outline-none text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button
              onClick={() => setIsFilterOpen(true)}
              className="ml-4 flex items-center bg-white px-3 py-2 rounded-lg border shadow-sm hover:bg-gray-50"
            >
              <Filter size={16} className="mr-2" /> Filter
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
              <SectionLoader />
            </div>
          ) : (
            <>
              <table className="w-full border-collapse">
                <thead className="bg-gray-100 text-left text-sm font-semibold text-gray-600">
                  <tr>
                    <th className="px-4 py-3">Task description</th>
                    <th className="px-4 py-3">Assigned to</th>
                    <th className="px-4 py-3">Date created</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Priority level</th>
                    <th className="px-4 py-3">Due date</th>
                    <th className="px-4 py-3">Last updated</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="text-sm text-gray-700">
                  {filteredTasks.map((task) => {
                    const dueDate = new Date(task.dueDate);
                    const now = new Date();
                    const isOverdue = dueDate < now && task.status !== "COMPLETED";
                    const displayStatus = isOverdue ? "OVERDUE" : task.status;

                    return (
                      <tr
                        key={task.id}
                        className="border-t border-[#E6E6E6] hover:bg-gray-50 transition"
                      >
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium">{task.name}</p>
                            <p className="text-xs text-gray-500">{task.description}</p>
                            {task.livestock && (
                              <p className="text-xs text-gray-400 mt-1">
                                Livestock: {task.livestock.tagId} ({task.livestock.type})
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div>
                            <p className="font-medium">{task.assignedTo?.fullName || "Unassigned"}</p>
                            <p className="text-xs text-gray-500">{task.assignedTo?.role || "Unknown"}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3">{formatDateTime(task.createdAt)}</td>
                        <td
                          className={`px-4 py-3 font-medium ${displayStatus === "OVERDUE"
                              ? "text-red-600"
                              : displayStatus === "COMPLETED"
                                ? "text-green-600"
                                : "text-yellow-600"
                            }`}
                        >
                          {displayStatus.replace("_", " ")}
                        </td>
                        <td
                          className={`px-4 py-3 font-medium ${task.priority === "HIGH"
                              ? "text-red-600"
                              : task.priority === "MEDIUM"
                                ? "text-yellow-600"
                                : "text-green-600"
                            }`}
                        >
                          {task.priority}
                        </td>
                        <td className="px-4 py-3">{formatDate(task.dueDate)}</td>
                        <td className="px-4 py-3">
                          {task.updatedAt ? formatDateTime(task.updatedAt) : "Nil"}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
                          <button
                            onClick={() => handleDropdownToggle(task.id)}
                            className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-600" />
                          </button>

                          {openDropdownId === task.id && (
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
                                {/* Dropdown items */}
                                <div className="flex flex-col">
                                  <button
                                    onClick={() => handleViewDetails(task)}
                                    className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                  >
                                    View task details
                                  </button>

                                  {/* <button
                                onClick={() => handleNavigation(task.id, "notification")}
                                className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                              >
                                Resend notification
                              </button> */}

                                  {/* <button
                                onClick={() => handleNavigation(task.id, "health")}
                                className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                              >
                                Edit task
                              </button> */}

                                  <button
                                    onClick={() => navigate('/tasks/addtask')}
                                    className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                  >
                                    Reassign task
                                  </button>

                                  {/* <button
                                onClick={() => handleNavigation(task.id, "assign")}
                                className="w-full px-4 py-3 text-red-700 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors"
                              >
                                Delete task
                              </button> */}
                                </div>
                              </div>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {filteredTasks.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-gray-500">
                        {loading ? "Loading tasks..." : "No tasks found"}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>

      <TasksDetailsModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        task={selectedTask}
        onEdit={(id) => console.log("Edit task", id)}
        onDelete={(id) => console.log("Delete task", id)}
      />

      <TaskFilterModal
        open={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApply={(newFilters) => setFilters(newFilters)}
        teamOptions={teamOptions}
      />
    </PageLayout>
  );
};

export default TaskManagement;