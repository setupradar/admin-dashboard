import React, { useState } from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

interface DatePickerProps {
  label?: string;
  value?: Date | null;
  onChange: (date: Date | null) => void;
}

const DatePicker: React.FC<DatePickerProps> = ({ label, value, onChange }) => {
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(value || null);

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    onChange(date);
    setShowCalendar(false);
  };

  const renderDays = () => {
    const today = new Date();
    // const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const days = [];
    for (let i = 1; i <= endOfMonth.getDate(); i++) {
      const currentDate = new Date(today.getFullYear(), today.getMonth(), i);
      const isSelected =
        selectedDate &&
        currentDate.toDateString() === selectedDate.toDateString();

      days.push(
        <button
          key={i}
          className={`w-10 h-10 rounded-full flex items-center justify-center text-sm
            ${
              isSelected
                ? "bg-[#1d4d4f] text-white"
                : "hover:bg-gray-200 text-gray-700"
            }`}
          onClick={() => handleDateClick(currentDate)}
        >
          {i}
        </button>
      );
    }
    return days;
  };

  return (
    <div className="w-full relative">
      {label && <label className="block text-sm font-medium mb-1">{label}</label>}
      <div
        className="relative"
        onClick={() => setShowCalendar(!showCalendar)}
      >
        <input
          type="text"
          readOnly
          value={selectedDate ? format(selectedDate, "dd/MM/yyyy") : ""}
          placeholder="DD/MM/YYYY"
          className="w-full bg-gray-100 border border-gray-300 rounded-lg px-3 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-[#1d4d4f]"
        />
        <CalendarIcon
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 cursor-pointer"
          size={18}
        />
      </div>

      {showCalendar && (
        <div className="absolute mt-2 bg-white shadow-lg border rounded-lg p-3 z-10">
          <div className="grid grid-cols-7 gap-1">{renderDays()}</div>
        </div>
      )}
    </div>
  );
};

export default DatePicker;
