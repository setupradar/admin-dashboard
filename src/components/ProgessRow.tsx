export const ProgressRow: React.FC<{
  label: string;
  percent: number;
  barClass?: string;
  rightNote?: string;
}> = ({ label, percent, barClass = "bg-[#154F52]", rightNote }) => (
  <div className="mb-6">
    <div className="mb-2 flex items-center justify-between">
      <span className="text-sm text-gray-700">{label}</span>
      {rightNote ? (
        <span className="text-xs text-gray-500">{rightNote}</span>
      ) : null}
    </div>
    <div className="h-3 w-full rounded-full bg-gray-100">
      <div
        className={`h-3 rounded-full ${barClass}`}
        style={{ width: `${percent}%` }}
      />
    </div>
    <div className="mt-1 text-xs text-gray-500">{percent}%</div>
  </div>
);
