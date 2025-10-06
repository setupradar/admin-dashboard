export const TabButton: React.FC<{
  active: boolean;
  label: string;
  onClick: () => void;
}> = ({ active, label, onClick }) => (
  <div className="border-b border-[#E6E6E6] overflow-x-auto whitespace-nowrap">
    <button
      onClick={onClick}
      className={`relative -mb-px pb-3 text-sm ${
        active ? "text-[#0f3b37] font-medium after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:bg-[#0f3b37]" : "text-gray-600 hover:text-gray-800"
      }`}
    >
      {label}
      <span
        className={`absolute left-0 bottom-0 h-[3px] w-full rounded-full transition-all ${
          active ? "bg-[#1d4d4f]" : "bg-[#F1F1F1]"
        }`}
      />
    </button>
  </div>
);



// export const TabButton: React.FC<{
//   active: boolean;
//   label: string;
//   onClick: () => void;
// }> = ({ active, label, onClick }) => (
//   <button
//     onClick={onClick}
//     className={`rounded-md px-4 py-2 text-sm transition ${
//       active
//         ? "bg-white shadow border border-gray-200"
//         : "bg-transparent text-gray-700 hover:bg-white hover:shadow border border-transparent"
//     }`}
//   >
//     {label}
//   </button>
// );