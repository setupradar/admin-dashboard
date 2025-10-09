import { useState } from "react";
import { ChevronDown, ChevronUp, CheckCircle2, Circle } from "lucide-react";

// Using interface instead of type
interface RadioDropdownProps<T extends string> {
  placeholder: string;
  options: readonly T[];
  value: T | "";
  change: (v: T) => void;
  label?: string;
  error?: string;
}

// Using const instead of function declaration
const RadioDropdown = <T extends string>({
  value,
  change,
  placeholder,
  label,
  error,
  options,
}: RadioDropdownProps<T>) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-6 relative">
      {label && (
        <label className="text-md text-[#000000] font-Montserrat mb-2 block">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        className="flex w-full items-center justify-between rounded-md bg-[#f1f1f1] px-4 py-3 text-sm outline-none"
      >
        <span className="truncate text-[#000000]">
          {value || placeholder}
        </span>
        {open ? (
          <ChevronUp className="h-4 w-4 text-gray-600" />
        ) : (
          <ChevronDown className="h-4 w-4 text-gray-600" />
        )}
      </button>

      {open && (
        // <div className="mt-2 rounded-md border border-gray-200 bg-white shadow-sm">
        <div className="absolute top-full left-0 right-0 mt-1 rounded-md border border-gray-200 bg-white shadow-lg z-50 max-h-60 overflow-y-auto">
          {options.map((opt, i) => (
            <button
              key={opt}
              type="button"
              onClick={() => {
                change(opt);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between px-4 py-3 text-left text-sm ${
                i < options.length - 1 ? "border-b border-gray-200" : ""
              } hover:bg-gray-50`}
            >
              <span className="text-[#000000]">{opt}</span>
              {value === opt ? (
                <CheckCircle2 className="h-4 w-4 text-[#6FB24C]" />
              ) : (
                <Circle className="h-4 w-4 text-gray-400" />
              )}
            </button>
          ))}
        </div>
      )}
      {error && <div className="text-red-600 text-sm mt-1">{error}</div>}
    </div>
  );
};

export default RadioDropdown;