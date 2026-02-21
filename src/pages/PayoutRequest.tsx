import React, { useMemo, useState, useEffect } from "react";
import { Download, Filter, Eye, TrendingUp, Clock } from "lucide-react";
import { mockUsers, type User } from "../utils/mockData.utils";
import PageLayout from "../layout/PageLayout";

const PayoutRequestPage = () => {
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [rows] = useState(5);
  const [activeTab, setActiveTab] = useState("All Requests");

  useEffect(() => {
    setPage(1);
  }, [activeTab]);

   const filteredUsers = useMemo(() => {
    if (activeTab === "Pending")
      return mockUsers.filter((u) => u.status === "Pending");

    if (activeTab === "Approved")
      return mockUsers.filter((u) => u.status === "Active");

    return mockUsers;
  }, [activeTab]);

  const totalPages = Math.ceil(filteredUsers.length / rows);

  const paginatedUsers = filteredUsers.slice(
    (page - 1) * rows,
    page * rows
  );

  const isAllSelected =
    paginatedUsers.length > 0 &&
    paginatedUsers.every((u) => selectedUsers.includes(u.id));

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedUsers((prev) =>
        prev.filter((id) => !paginatedUsers.some((u) => u.id === id))
      );
    } else {
      setSelectedUsers((prev) => [
        ...prev,
        ...paginatedUsers
          .filter((u) => !prev.includes(u.id))
          .map((u) => u.id),
      ]);
    }
  };

  const toggleSelectUser = (id: number) => {
    setSelectedUsers((prev) =>
      prev.includes(id)
        ? prev.filter((uid) => uid !== id)
        : [...prev, id]
    );
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case "Approved":
        return "bg-emerald-500/10 text-emerald-400";
      case "Pending":
        return "bg-yellow-500/10 text-yellow-400";
      case "Rejected":
        return "bg-red-500/10 text-red-400";
      default:
        return "bg-gray-500/10 text-gray-400";
    }
  };

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#050505] text-white p-8 space-y-6">
         <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { 
              label: "Pending Amount", 
              value: "$37,450.00", 
              growth: "+12% from yesterday", 
              icon: <Clock />,
              growthColor: "text-emerald-400"
            },
            { 
              label: "Approved Today", 
              value: "$8,800.50", 
              growth: "94% success rate",  
              icon: <Clock />,
              growthColor: "text-blue-400"
            },
            { 
              label: "Daily Volume", 
              value: "$428.5K", 
              growth: "+12.5%",  
              icon: <TrendingUp />,
              growthColor: "text-purple-400"
            },
            { 
              label: "Security Flags", 
              value: "2", 
              growth: "Manual review needed",  
              icon: <Clock />,
              growthColor: "text-red-400"
            },
          ].map((card, i) => (
            <div
              key={i}
              className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6"
            >
              {/* Top Section */}
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-[#E2E2E1]">{card.label}</p>
                  <h2 className="text-xl font-semibold">{card.value}</h2>
                </div>

                <div className="p-2">
                  <div className="flex justify-center items-center w-10 h-10 text-blue-500 bg-[#E2E2E1]/30 rounded-lg shadow">
                    {card.icon}
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <span
                  className={`flex items-center gap-2 text-xs ${card.growthColor}`}
                >
                  <TrendingUp className={`w-3 h-3 ${card.growthColor}`} />
                  {card.growth}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6">
          <div className="flex justify-between items-center">

            <div className="flex items-center gap-3">
              {["All Requests", "Pending", "Approved"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm rounded-md transition ${
                    activeTab === tab
                      ? "bg-[#00F680] text-black font-medium"
                      : "bg-[#1C1F1C] text-[#E2E2E1] hover:bg-[#2A2D2A]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* RIGHT: Filter + Export */}
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 border border-[#E2E2E1]/20 text-sm rounded-md flex items-center gap-2 hover:bg-[#1C1F1C]">
                <Filter size={16} />
                Filter
              </button>

              <button className="px-4 py-2 border border-[#E2E2E1]/20 text-sm rounded-md flex items-center gap-2 hover:bg-[#1C1F1C]">
                <Download size={16} />
                Export
              </button>
            </div>

          </div>
        </div>

        <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs uppercase tracking-wide text-[#A1A1AA] border-b border-[#E2E2E1]/10">
                <tr>
                  <th className="p-4">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="p-4 text-left">User / Identity</th>
                  <th className="p-4 text-left">Amount</th>
                  <th className="p-4 text-left">Method</th>
                  <th className="p-4 text-left">Request Date</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginatedUsers.map((user: User) => (
                  <tr
                    key={user.id}
                    className="border-b border-[#E2E2E1]/5 hover:bg-[#1C1F1C] transition"
                  >
                    <td className="p-4">
                      <input
                        type="checkbox"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => toggleSelectUser(user.id)}
                      />
                    </td>

                    <td className="p-4 flex items-center gap-3">
                      <img
                        src={user.avatar}
                        className="w-10 h-10 rounded-full object-cover"
                        alt=""
                      />
                      <div>
                        <p className="text-white font-medium">
                          {user.name}
                        </p>
                        <p className="text-xs text-[#A1A1AA]">
                          {user.email}
                        </p>
                      </div>
                    </td>

                    <td className="p-4">
                      <p className="text-[#00F680] font-semibold">
                        ${user.referralEarning.toLocaleString()}
                      </p>
                      <p className="text-xs text-[#A1A1AA]">
                        TXN-{user.id.toString().padStart(4, "0")}
                      </p>
                    </td>

                    <td className="p-4 text-[#E2E2E1]">
                      {user.plan === "Elite"
                        ? "USDT (ERC-20)"
                        : "Wire Transfer"}
                    </td>

                    <td className="p-4 text-[#A1A1AA]">
                      Oct 24, 2023, 14:20
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 text-xs rounded-full font-medium ${statusBadge(
                          user.status
                        )}`}
                      >
                        {user.status}
                      </span>
                    </td>

                    <td className="p-4">
                      <Eye
                        size={18}
                        className="text-[#A1A1AA] hover:text-white cursor-pointer"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center p-4 border-t border-[#E2E2E1]/10">
            <p className="text-xs text-[#A1A1AA]">
              Showing{" "}
              <span className="text-white font-semibold">
                {(page - 1) * rows + 1}–
                {Math.min(page * rows, filteredUsers.length)} of{" "}
                {filteredUsers.length}
              </span>{" "}
              requests
            </p>

            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 bg-[#1C1F1C] rounded disabled:opacity-50"
              >
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`px-3 py-1 rounded ${
                    page === i + 1
                      ? "bg-[#00F680] text-black"
                      : "bg-[#1C1F1C]"
                  }`}
                >
                  {i + 1}
                </button>
              ))}

              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 bg-[#1C1F1C] rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>

        </div>
      </div>
    </PageLayout>
  );
};

export default PayoutRequestPage;