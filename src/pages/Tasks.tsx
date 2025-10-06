import React, { useEffect, useRef, useState } from "react";
import { Search, Filter, MoreVertical } from "lucide-react";
import PageLayout from "../layout/PageLayout";
import { useNavigate } from "react-router-dom";
import TasksDetailsModal, { type Task } from "../layout/TaksDetailModal";
import TaskFilterModal from "../layout/TaskFliterModal";

export const tasks = [
    {
      id: 1,
      description: "Administer FMD vaccine to cattle",
      assignedTo: "Mary Obinnaya",
      role: "Field data collector",
      dateCreated: "Jun. 14, 2025 09:32 AM",
      status: "Overdue",
      priority: "High",
      dueDate: "Jun. 14, 2025",
      lastUpdated: "Nil",
      reoccurrence: "Weekly",
      createdBy: "Admin",
    },
    {
      id: 2,
      description: "Thoroughly clean the poultry house",
      assignedTo: "John Chukwuma",
      role: "Farm keeper",
      dateCreated: "Jun. 14, 2025 09:32 AM",
      status: "Overdue",
      priority: "Low",
      dueDate: "Jun. 14, 2025",
      lastUpdated: "Jun. 14, 2025 09:32 AM",
      reoccurrence: "Monthly",
      createdBy: "Admin",
    },
    {
      id: 3,
      description: "Move ATAF 1233 to main pen",
      assignedTo: "Rukky Suleiman",
      role: "Farm keeper",
      dateCreated: "Jun. 14, 2025 09:32 AM",
      status: "Overdue",
      priority: "Medium",
      dueDate: "Jun. 14, 2025",
      lastUpdated: "Jun. 14, 2025 09:32 AM",
      reoccurrence: "none",
      createdBy: "Admin",
    },
    {
      id: 4,
      description: "Apply unique ID tag to calves",
      assignedTo: "Dele Odegabmi",
      role: "Field data collector",
      dateCreated: "Jun. 14, 2025 09:32 AM",
      status: "Completed",
      priority: "Low",
      dueDate: "Jun. 14, 2025",
      lastUpdated: "Jun. 14, 2025 09:32 AM",
      reoccurrence: "None",
      createdBy: "Admin",
    },
    {
      id: 5,
      description: "Prepare a special feed mix for dairy cows",
      assignedTo: "Sarah Adewale",
      role: "Field data collector",
      dateCreated: "Jun. 14, 2025 09:32 AM",
      status: "Completed",
      priority: "Medium",
      dueDate: "Jun. 14, 2025",
      lastUpdated: "Jun. 14, 2025 09:32 AM",
      reoccurrence: "Weekly",
      createdBy: "Admin",
    },
];

const TaskManagement = () => {
    const navigate = useNavigate()
    const [activeFilter, setActiveFilter] = useState("all");
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
    const [selectedTask, setSelectedTask] = React.useState<Task | null>(null);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState({ status: "all", team: "all", priority: 'all', startDate: '', endDate: '' });

    // filter logic
    const filteredTasks = tasks.filter((item) => {
        if (activeFilter === "overdue") return item.status === "Overdue";
        if (activeFilter === "completed") return item.status === "Completed";
   
        const matchesSearch =
            item.description.toLowerCase().includes(search.toLowerCase()) ||
            item.assignedTo.toLowerCase().includes(search.toLowerCase());

        const matchesStatus =
            filters.status === "all" || item.status.toLowerCase() === filters.status.toLowerCase();

        const matchesTeam =
            filters.team === "all" || item.assignedTo.toLowerCase() === filters.team.toLowerCase();

        const matchesPriority =
            filters.priority === "all" || item.priority.toLowerCase() === filters.priority.toLowerCase();

        const matchesDate =
            (!filters.startDate || new Date(item.dueDate) >= new Date(filters.startDate)) &&
            (!filters.endDate || new Date(item.dueDate) <= new Date(filters.endDate));

        return matchesSearch && matchesStatus && matchesTeam && matchesPriority && matchesDate;
    });


        const handleDropdownToggle = (id: number) => {
            setOpenDropdownId(openDropdownId === id.toString() ? null : id.toString());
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

    const handleViewDetails = (task: Task) => {
        setSelectedTask(task);
        setIsModalOpen(true);
    };

  return (
    <PageLayout>
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                <h1 className="text-2xl font-semibold text-gray-900">
                    Task management
                </h1>
                <p className="text-gray-500 text-sm">
                    Manage and track all farm-wide activities and assignments.
                </p>
                </div>
                <button 
                    onClick={() => navigate('/tasks/addtask')}
                    className="bg-green-900 text-white px-4 py-2 rounded-lg hover:bg-green-800">
                + Add New Task
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div
                onClick={() => setActiveFilter("all")}
                className={`p-4 rounded-lg border cursor-pointer ${
                    activeFilter === "all"
                    ? "border-green-900 shadow-md"
                    : "border-gray-200"
                }`}
                >
                <h2 className="text-lg font-semibold">Total active tasks</h2>
                <p className="text-2xl font-bold">28</p>
                <p className="text-sm text-gray-500">
                    Tasks currently open or in progress
                </p>
                </div>

                <div
                onClick={() => setActiveFilter("overdue")}
                className={`p-4 rounded-lg border cursor-pointer ${
                    activeFilter === "overdue"
                    ? "border-green-900 shadow-md"
                    : "border-gray-200"
                }`}
                >
                <h2 className="text-lg font-semibold">Overdue tasks</h2>
                <p className="text-2xl font-bold">5</p>
                <p className="text-sm text-gray-500">Tasks past their due date.</p>
                </div>

                <div
                onClick={() => setActiveFilter("completed")}
                className={`p-4 rounded-lg border cursor-pointer ${
                    activeFilter === "completed"
                    ? "border-green-900 shadow-md"
                    : "border-gray-200"
                }`}
                >
                <h2 className="text-lg font-semibold">Tasks completed</h2>
                <p className="text-2xl font-bold">45</p>
                <p className="text-sm text-gray-500">
                    Activities successfully finished by the team.
                </p>
                </div>
            </div>

            {/* Search + Filter */}
           

            {/* Table */}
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
                        className="ml-4 flex items-center bg-white px-3 py-2 rounded-lg border shadow-sm hover:bg-gray-50">
                        <Filter size={16} className="mr-2" /> Filter
                    </button>
                </div>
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
                    {filteredTasks.map((task) => (
                    <tr
                        key={task.id}
                        className="border-t border-[#E6E6E6]  hover:bg-gray-50 transition"
                    >
                        <td className="px-4 py-3">{task.description}</td>
                        <td className="px-4 py-3">
                        <div>
                            <p className="font-medium">{task.assignedTo}</p>
                            <p className="text-xs text-gray-500">{task.role}</p>
                        </div>
                        </td>
                        <td className="px-4 py-3">{task.dateCreated}</td>
                        <td
                        className={`px-4 py-3 font-medium ${
                            task.status === "Overdue"
                            ? "text-red-600"
                            : task.status === "Completed"
                            ? "text-green-600"
                            : "text-yellow-600"
                        }`}
                        >
                        {task.status}
                        </td>
                        <td
                        className={`px-4 py-3 font-medium ${
                            task.priority === "High"
                            ? "text-red-600"
                            : task.priority === "Medium"
                            ? "text-yellow-600"
                            : "text-green-600"
                        }`}
                        >
                        {task.priority}
                        </td>
                        <td className="px-4 py-3">{task.dueDate}</td>
                        <td className="px-4 py-3">{task.lastUpdated}</td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
                            <button 
                                onClick={() => handleDropdownToggle(task.id)}
                                className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
                            >
                                <MoreVertical className="w-4 h-4 text-gray-600" />
                            </button>

                            {openDropdownId === task.id.toString() && (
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
                                        onClick={() => handleViewDetails(task)}
                                        className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                    >
                                        View task details
                                    </button>
                                    
                                    <button
                                        onClick={() => handleNavigation(task.id.toString(), "notification")}
                                        className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                    >
                                        Resend notification
                                    </button>
                                    
                                    <button
                                        onClick={() => handleNavigation(task.id.toString(), "health")}
                                        className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                    >
                                        Edit task
                                    </button>
                                    
                                    <button
                                        onClick={() => handleNavigation(task.id.toString(), "treatment")}
                                        className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                                    >
                                        Reassign task
                                    </button>
                                    
                                    <button
                                        onClick={() => handleNavigation(task.id.toString(), "assign")}
                                        className="w-full px-4 py-3 text-red-700 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors"
                                    >
                                        Delete task
                                    </button>
                                    </div>
                                </div>
                                </>
                            )}
                        </td>
                    </tr>
                    ))}
                </tbody>
                </table>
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
        />
    </PageLayout>
  );
};

export default TaskManagement;