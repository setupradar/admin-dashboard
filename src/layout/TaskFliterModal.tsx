import React, { useState } from "react";

interface TaskFilterModalProps {
  open: boolean;
  onClose: () => void;
  onApply: (filters: {
    status: string;
    team: string;
    priority: string;
    startDate: string;
    endDate: string;
  }) => void;
  teamOptions: string[];
}

const TaskFilterModal: React.FC<TaskFilterModalProps> = ({
  open,
  onClose,
  onApply,
  teamOptions,
}) => {
  const [status, setStatus] = useState("all");
  const [team, setTeam] = useState("all");
  const [priority, setPriority] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  if (!open) return null;

  const handleClear = () => {
    setStatus("all");
    setTeam("all");
    setPriority("all");
    setStartDate("");
    setEndDate("");
  };

  const handleApply = () => {
    onApply({ status, team, priority, startDate, endDate });
    onClose();
  };

  const statusOptions = ["all", "PENDING", "IN_PROGRESS", "COMPLETED", "OVERDUE"];
  const priorityOptions = ["all", "HIGH", "MEDIUM", "LOW"];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-xl p-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <h2 className="text-lg font-semibold text-gray-900">Search Filter</h2>
        <p className="text-sm text-gray-500 mb-6">
          Search by status, priority, due date and more
        </p>

        {/* Filter by Status */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">Filter by status</p>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hidden">
            {statusOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setStatus(opt)}
                className={`px-4 py-2 rounded-full border text-sm transition-colors whitespace-nowrap flex-shrink-0 ${
                  status === opt
                    ? "bg-green-600 text-white border-green-600"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {opt === "all" ? "All status" : opt.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Filter by Assigned To */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">
            Filter by assigned to
          </p>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hidden">
            {teamOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setTeam(opt)}
                className={`px-4 py-2 rounded-full border text-sm transition-colors whitespace-nowrap flex-shrink-0 ${
                  team === opt
                    ? "bg-green-600 text-white border-green-600"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {opt === "all" ? "All team" : opt}
              </button>
            ))}
          </div>
        </div>

        {/* Filter by Priority */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">
            Filter by priority
          </p>
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hidden">
            {priorityOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setPriority(opt)}
                className={`px-4 py-2 rounded-full border text-sm transition-colors whitespace-nowrap flex-shrink-0 ${
                  priority === opt
                    ? "bg-green-600 text-white border-green-600"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                }`}
              >
                {opt === "all" ? "All status" : opt}
              </button>
            ))}
          </div>
        </div>
        {/* Filter by Date */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">Filter by date</p>
          <div className="flex items-center gap-4">

            {/* Start Date */}
            <div className="flex-1">
              <label className="text-xs text-gray-500">Start date:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                onFocus={(e) => {
                  const input = e.target as HTMLInputElement;
                  input.showPicker?.();
                }}
                onClick={(e) => {
                  const input = e.target as HTMLInputElement;
                  input.showPicker?.();
                }}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full cursor-pointer"
              />
            </div>

            <span className="text-gray-500">—</span>

            {/* End Date */}
            <div className="flex-1">
              <label className="text-xs text-gray-500">End date:</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                onFocus={(e) => {
                  const input = e.target as HTMLInputElement;
                  input.showPicker?.();
                }}
                onClick={(e) => {
                  const input = e.target as HTMLInputElement;
                  input.showPicker?.();
                }}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm w-full cursor-pointer"
              />
            </div>

          </div>
        </div>



        {/* Footer */}
        <div className="flex justify-between mt-6 gap-3">
          <button
            onClick={handleClear}
            className="flex-1 py-2 border border-gray-400 rounded-lg text-gray-700 font-medium hover:bg-gray-100"
          >
            Clear Filters
          </button>
          <button
            onClick={handleApply}
            className="flex-1 py-2 rounded-lg text-white bg-[#1D4D4F] hover:bg-green-700 font-medium"
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskFilterModal;