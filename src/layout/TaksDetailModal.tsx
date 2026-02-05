import React from "react";
import {
  Calendar,
  ClipboardList,
  User,
  Tag,
  RefreshCcw,
  Clock,
  Pencil,
  Trash2,
} from "lucide-react";
import PageLayout from "./PageLayout";

export interface Task {
  id: string | number;
  description: string;
  assignedTo: string;
  role: string;
  dateCreated: string;
  status: string;
  priority: string;
  dueDate: string;
  lastUpdated: string;
  reoccurrence: string;
  createdBy: string;
  taskName?: string;
  livestock?: {
    tagId: string;
    type: string;
  } | null;
}

interface TaskDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
  onEdit?: (taskId: number) => void;
  onDelete?: (taskId: number) => void;
}

const TasksDetailsModal: React.FC<TaskDetailsModalProps> = ({
  isOpen,
  onClose,
  task,
  onEdit,
  onDelete,
}) => {
  if (!isOpen || !task) return null;

  return (
    <PageLayout>
        <div  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-8">
            <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6 max-h-[90vh] flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center pb-3 mb-4">
                <h2 className="text-lg font-semibold text-gray-800">Task details</h2>
                <button
                    onClick={onClose}
                    className="text-gray-500 hover:text-gray-700 text-4xl leading-none"
                >
                    &times;
                </button>
                </div>

                {/* Content */}
                <div className="overflow-y-auto space-y-4 text-sm border border-[#E6E6E6] rounded-lg divide-y divide-[#E6E6E6] flex-1 content-wrapper">
                <div className="p-3">
                    <p className="text-xs text-gray-500">Task name</p>
                    <p className="font-medium text-gray-800">{task.role}</p>
                </div>

                <div className="p-3 flex items-start space-x-2">
                    <ClipboardList className="w-4 h-4 text-gray-500 mt-0.5" />
                    <div>
                    <p className="text-xs text-gray-500">Task description</p>
                    <p className="text-gray-800">{task.description}</p>
                    </div>
                </div>

                <div className="p-3 flex items-center space-x-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <div>
                    <p className="text-xs text-gray-500">Assigned to</p>
                    <p className="text-gray-800">{task.assignedTo}</p>
                    </div>
                </div>

                <div className="p-3 flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <div>
                    <p className="text-xs text-gray-500">Due date</p>
                    <p className="text-gray-800">{task.dueDate}</p>
                    </div>
                </div>

                <div className="p-3 flex items-center space-x-2">
                    <Tag className="w-4 h-4 text-gray-500" />
                    <div>
                    <p className="text-xs text-gray-500">Status</p>
                    <p className="text-yellow-600 font-medium">{task.status}</p>
                    </div>
                </div>

                <div className="p-3 flex items-center space-x-2">
                    <Tag className="w-4 h-4 text-gray-500" />
                    <div>
                    <p className="text-xs text-gray-500">Priority level</p>
                    <p className="text-gray-800">{task.priority}</p>
                    </div>
                </div>

                <div className="p-3 flex items-center space-x-2">
                    <RefreshCcw className="w-4 h-4 text-gray-500" />
                    <div>
                    <p className="text-xs text-gray-500">Reoccurrence</p>
                    <p className="text-gray-800">{task.reoccurrence}</p>
                    </div>
                </div>

                <div className="p-3 flex items-center space-x-2">
                    <User className="w-4 h-4 text-gray-500" />
                    <div>
                    <p className="text-xs text-gray-500">Created by</p>
                    <p className="text-gray-800">{task.createdBy}</p>
                    </div>
                </div>

                <div className="p-3 flex items-center space-x-2">
                    <Calendar className="w-4 h-4 text-gray-500" />
                    <div>
                    <p className="text-xs text-gray-500">Date created</p>
                    <p className="text-gray-800">{task.dateCreated}</p>
                    </div>
                </div>

                <div className="p-3 flex items-center space-x-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <div>
                    <p className="text-xs text-gray-500">Last updated</p>
                    <p className="text-gray-800">{task.lastUpdated}</p>
                    </div>
                </div>
                </div>

                {/* Footer */}
                {/* <div className="flex justify-between mt-6">
                <button
                    onClick={() => onEdit && typeof task.id === 'number' && onEdit(task.id)}
                    className="flex items-center justify-center w-1/2 mr-2 py-2 border rounded-lg hover:bg-gray-50 text-gray-800"
                >
                    <Pencil className="w-4 h-4 mr-2" /> Edit task
                </button>
                <button
                    onClick={() => onDelete && typeof task.id === 'number' && onDelete(task.id)}
                    className="flex items-center justify-center w-1/2 ml-2 py-2 border rounded-lg text-red-600 hover:bg-red-50"
                >
                    <Trash2 className="w-4 h-4 mr-2" /> Delete task
                </button>
                </div> */}
            </div>
        </div>
    </PageLayout>
  );
};

export default TasksDetailsModal;
