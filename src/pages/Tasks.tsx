import React, { useState } from "react";
import { Search, Filter } from "lucide-react";
import PageLayout from "../layout/PageLayout";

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
    },
];

const TaskManagement = () => {
  const [activeFilter, setActiveFilter] = useState("all");

  // filter logic
  const filteredTasks = tasks.filter((task) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "overdue") return task.status === "Overdue";
    if (activeFilter === "completed") return task.status === "Completed";
    return true;
  });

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
                <button className="bg-green-900 text-white px-4 py-2 rounded-lg hover:bg-green-800">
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
            <div className="flex justify-between items-center mb-4">
                <div className="flex items-center bg-white px-3 py-2 rounded-lg shadow-sm border w-full max-w-md">
                <Search className="text-gray-400 mr-2" size={18} />
                <input
                    type="text"
                    placeholder="Search by task or description"
                    className="w-full outline-none text-sm"
                />
                </div>
                <button className="ml-4 flex items-center bg-white px-3 py-2 rounded-lg border shadow-sm hover:bg-gray-50">
                <Filter size={16} className="mr-2" /> Filter
                </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto bg-white rounded-lg shadow">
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
                    </tr>
                </thead>
                <tbody className="text-sm text-gray-700">
                    {filteredTasks.map((task) => (
                    <tr
                        key={task.id}
                        className="border-t hover:bg-gray-50 transition"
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
                    </tr>
                    ))}
                </tbody>
                </table>
            </div>
        </div>
    </PageLayout>
  );
};

export default TaskManagement;