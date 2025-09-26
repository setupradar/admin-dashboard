import React, { useState } from "react";
import OnboardButton from "../components/OnboardButton";

type FilterModalProps = {
  open: boolean;
  onClose: () => void;
  onApply: (filters: { type: string; health: string }) => void;
};

const FilterModal: React.FC<FilterModalProps> = ({ open, onClose, onApply }) => {
  const [selectedType, setSelectedType] = useState("all");
  const [selectedHealth, setSelectedHealth] = useState("all");

  if (!open) return null;

  const handleClear = () => {
    setSelectedType("all");
    setSelectedHealth("all");
    onClose();
  };

  const handleApply = () => {
    onApply({ type: selectedType, health: selectedHealth });
    onClose();
  };

  const typeOptions = ["all", "cattle-Bunaji", "goat- Red Sokoto", "sheep-Bunaji"];
  const healthOptions = ["all", "healthy", "sick", "recovering", "deceased"];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-lg p-6">
        {/* Header */}
        <h2 className="text-lg font-semibold text-gray-900">Search Filter</h2>
        <p className="text-sm text-gray-500 mb-6">
          Search by types, breed, status, and more
        </p>

        {/* Filter by Type */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">
            Filter by type
          </p>
          <div className="flex gap-2 overflow-x-auto content-wrapper">
            {typeOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setSelectedType(opt)}
                className={`px-4 py-2 rounded-full border text-sm transition-colors whitespace-nowrap
                  ${selectedType === opt
                    ? "bg-[#1D4D4F] text-white border-[#1D4D4F]"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
              >
                {opt === "all"
                  ? "All types"
                  : opt.charAt(0).toUpperCase() + opt.slice(1) + (opt.endsWith("s") ? "" : "s")}
              </button>
            ))}
          </div>
        </div>

        {/* Filter by Health */}
        <div className="mb-6">
          <p className="text-sm font-medium text-gray-700 mb-2">
            Filter by health status
          </p>
          <div className="flex gap-2 overflow-x-auto content-wrapper">
            {healthOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => setSelectedHealth(opt)}
                className={`px-4 py-2 rounded-full border text-sm transition-colors whitespace-nowrap
                  ${selectedHealth === opt
                    ? "bg-[#1D4D4F] text-white border-[#1D4D4F]"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
                  }`}
              >
                {opt === "all" ? "All status" : opt.charAt(0).toUpperCase() + opt.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between mt-6 gap-3">
          <OnboardButton
            click={handleClear}
            text="  Clear Filters"
            type="button"
           className="flex-1 border border-[#1D4D4F] text-black text-sm font-medium bg-transparent"
          />
          
          <OnboardButton text="Apply Filters" type="button" click={handleApply} className="flex-1 text-white bg-[#1D4D4F]"/>
        </div>
      </div>
    </div>
  );
};

export default FilterModal;
