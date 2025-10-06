export const StatCard: React.FC<{
  title: string;
  value: string;
  caption: string;
}> = ({ title, value, caption }) => (
  <div className="rounded-xl border border-gray-200 bg-white p-5">
    <div className="text-sm text-gray-600 flex items-center gap-2">
      <span className="inline-block h-5 w-5 rounded-md bg-gray-100" />
      {title}
    </div>
    <div className="mt-4 text-2xl font-semibold">{value}</div>
    <div className="mt-2 text-xs text-gray-500 flex items-center gap-1">
      <span className="inline-flex items-center gap-1 rounded-md bg-[#E5F3E0] px-1.5 py-0.5 text-[11px] text-[#2e7d32]">
        ▴
        <span>2%</span>
      </span>
      <span>{caption}</span>
    </div>
  </div>
);
