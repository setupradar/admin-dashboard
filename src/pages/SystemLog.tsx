import React, { useState } from "react";
import { FaFilter, FaDownload, FaSyncAlt } from "react-icons/fa";
import PageLayout from "../layout/PageLayout";

interface LogEntry {
  id: string;
  timestamp: string;
  initiator: string;
  action: string;
  category: string;
  status: "Success" | "Failed" | "Warning";
  metadata: string;
}

const dummyLogs: LogEntry[] = [
  {
    id: "LOG-8842",
    timestamp: "2024-05-22 14:30:05",
    initiator: "Alex Vance",
    action: "Updated Global Payout Threshold",
    category: "Admin",
    status: "Success",
    metadata: "IP: 192.168.1.45",
  },
  {
    id: "LOG-8841",
    timestamp: "2024-05-22 14:28:12",
    initiator: "System Auth",
    action: "Failed login attempt detected",
    category: "Security",
    status: "Warning",
    metadata: "Source: Lagos, NG",
  },
  {
    id: "LOG-8840",
    timestamp: "2024-05-22 13:55:40",
    initiator: "Alex Vance",
    action: "Sent 'Weekly Digest' Notification",
    category: "Notification",
    status: "Success",
    metadata: "Audience: Elite Users",
  },
  {
    id: "LOG-8839",
    timestamp: "2024-05-22 12:40:22",
    initiator: "Sarah Chen",
    action: "Approved Payout #PX-902",
    category: "Payout",
    status: "Success",
    metadata: "Amount: $12,450.00",
  },
  {
    id: "LOG-8838",
    timestamp: "2024-05-22 11:15:01",
    initiator: "System Bot",
    action: "Auto-disabled User #9921 (Suspicious)",
    category: "Security",
    status: "Failed",
    metadata: "Trigger: API Rate Limit",
  },
];

const statusColors: Record<string, string> = {
  Success: "bg-green-100 text-green-800",
  Warning: "bg-yellow-100 text-yellow-800",
  Failed: "bg-red-100 text-red-800",
};

const SystemLogPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>("All Logs");

  return (
    <PageLayout>
        <div className="p-6  min-h-screen text-white">
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-[#141414] border border-[#E2E2E1]/10 p-4 rounded-lg flex flex-col justify-between">
            <div>System Events</div>
            <div className="text-2xl font-bold">1,284</div>
            <div className="text-green-400 text-sm">+12% from yesterday</div>
            </div>
            <div className="bg-[#141414] border border-[#E2E2E1]/10 p-4 rounded-lg flex flex-col justify-between">
            <div>Security Alerts</div>
            <div className="text-2xl font-bold">14</div>
            <div className="text-yellow-400 text-sm">Requires review</div>
            </div>
            <div className="bg-[#141414] border border-[#E2E2E1]/10 p-4 rounded-lg flex flex-col justify-between">
            <div>Push Deliveries</div>
            <div className="text-2xl font-bold">98.2%</div>
            </div>
            <div className="bg-[#141414] border border-[#E2E2E1]/10 p-4 rounded-lg flex flex-col justify-between">
            <div>Active Sessions</div>
            <div className="text-2xl font-bold">42</div>
            </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-2 mb-4">
            <input
                type="text"
                placeholder="Filter by admin or action..."
                className="p-2 rounded-lg bg-[#292B2980] border border-[#E2E2E1]/10 flex-1"
            />
            <div className="flex gap-2 mt-2 md:mt-0">
            {["All Logs", "Admins", "Security", "Payouts"].map((tab) => (
                <button
                key={tab}
                className={`bg-[#292B2980] border border-[#E2E2E1]/10 px-4 py-2 rounded-lg ${
                    activeTab === tab ? "bg-[#292B2980] border border-[#E2E2E1]/10 text-white" : "bg-[#292B2980] border border-[#E2E2E1]/10"
                }`}
                onClick={() => setActiveTab(tab)}
                >
                {tab}
                </button>
            ))}
            </div>
            <div className="flex gap-2 ml-auto">
            <button className="bg-[#292B2980] border border-[#E2E2E1]/10 px-4 py-2 rounded-lg flex items-center gap-1">
                Last 24 Hours <FaFilter />
            </button>
            <button className="text-black bg-green-500 px-4 py-2 rounded-lg flex items-center gap-1">
                Export Logs <FaDownload />
            </button>
            </div>
        </div>

        <div className="mt-4 bg-[#292B2980] border border-[#E2E2E1]/10 rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
            <div className="font-semibold text-lg">Audit Trail</div>
            <div className="flex items-center gap-2 text-sm">
                <FaSyncAlt /> Live Updating
            </div>
            </div>

            <table className="w-full text-left text-sm">
            <thead>
                <tr className="border-b border-gray-700">
                <th className="py-2">LOG ID</th>
                <th className="py-2">TIMESTAMP</th>
                <th className="py-2">INITIATOR</th>
                <th className="py-2">ACTION DESCRIPTION</th>
                <th className="py-2">CATEGORY</th>
                <th className="py-2">STATUS</th>
                <th className="py-2">METADATA</th>
                </tr>
            </thead>
            <tbody>
                {dummyLogs.map((log) => (
                <tr key={log.id} className="border-b border-gray-700">
                    <td className="py-2">{log.id}</td>
                    <td className="py-2">{log.timestamp}</td>
                    <td className="py-2">{log.initiator}</td>
                    <td className="py-2">{log.action}</td>
                    <td className="py-2">{log.category}</td>
                    <td className="py-2">
                    <span
                        className={`px-2 py-1 rounded-full text-xs ${statusColors[log.status]}`}
                    >
                        {log.status}
                    </span>
                    </td>
                    <td className="py-2">{log.metadata}</td>
                </tr>
                ))}
            </tbody>
            </table>

            <div className="flex justify-between items-center mt-4 text-sm">
            <div>
                Showing 1 to 5 of {dummyLogs.length} entries
            </div>
            <div className="flex gap-1">
                <button className="px-2 py-1 bg-[#292B2980] border border-[#E2E2E1]/10 rounded">Previous</button>
                <button className="px-3 py-1 bg-green-500 rounded text-white">1</button>
                <button className="px-3 py-1 bg-gray-700 rounded">2</button>
                <button className="px-3 py-1 bg-gray-700 rounded">3</button>
                <span className="px-2 py-1">...</span>
                <button className="px-3 py-1 bg-gray-700 rounded">Next</button>
            </div>
            </div>
        </div>

        {/* Footer Info */}
        <div className="mt-6 p-4 border-l-4 bg-[#292B2980] border border-[#E2E2E1]/10 rounded-lg text-sm text-gray-300">
            <p>
            <span className="font-semibold">Advanced Auditing Enabled</span>
            </p>
            <p>
            System logs are immutable and stored for 365 days. All admin actions
            are timestamped and IP-logged to ensure compliance with Fintech
            regulations. For detailed security inquiries, contact the{" "}
            <span className="text-blue-400 underline cursor-pointer">
                IT Security department
            </span>.
            </p>
        </div>
        </div>
    </PageLayout>
  );
};

export default SystemLogPage;