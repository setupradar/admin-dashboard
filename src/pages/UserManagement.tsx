import React, { useMemo, useState } from "react";
import { Download, Plus, MoreVertical, UserPlus, ArrowDownRight, ArrowUpRight, Eye, Globe, Edit, Trash } from "lucide-react";
import { mockUsers, type User } from "../utils/mockData.utils";
import PageLayout from "../layout/PageLayout";

const UserManagementPage = () => {
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState(200);
  const [showUpgrade, setShowUpgrade] = useState(false);
  const [upgradeUser, setUpgradeUser] = useState<User | null>(null);
  const [showDelete, setShowDelete] = useState(false);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [selectedPlan, setSelectedPlan] = useState("All Plans");
  const [selectedCountry, setSelectedCountry] = useState("All Countries");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [sortOrder, setSortOrder] = useState<"A-Z" | "Z-A">("Z-A");

  const countries = useMemo(
    () => Array.from(new Set(mockUsers.map((u) => u.country))),
    []
  );

  const filteredUsers = useMemo(() => {
    let filtered = mockUsers.filter((user) => {
      const planMatch =
        selectedPlan === "All Plans" || user.plan === selectedPlan;

      const countryMatch =
        selectedCountry === "All Countries" ||
        user.country === selectedCountry;

      const statusMatch =
        selectedStatus === "All" || user.status === selectedStatus;

      return planMatch && countryMatch && statusMatch;
    });

    // Apply sorting
    filtered = [...filtered].sort((a, b) => {
      if (sortOrder === "A-Z") {
        return a.name.localeCompare(b.name);
      } else {
        return b.name.localeCompare(a.name);
      }
    });

    return filtered;
  }, [selectedPlan, selectedCountry, selectedStatus, sortOrder]);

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

  const planColor = (plan: string) => {
    switch (plan) {
      case "Elite":
        return "bg-[#00F680] text-white";
      case "Premium":
        return "bg-[#0000FF] text-white";
      case "Starter":
        return "bg-[#676664] text-white border border-[#E2E2E1]";
      default:
        return "bg-[#676664] text-white border border-[#E2E2E1]";
    }
  };

  const statusColor = (status: string) => {
    switch (status) {
      case "Active":
        return "text-emerald-400";
      case "Inactive":
        return "text-red-400";
      default:
        return "text-yellow-400";
    }
  };

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#050505] text-white p-8">
        {/* <div className="mb-8">
          <h3 className="text-2xl font-semibold">Platform User Base</h3>
          <p className="text-sm mt-2 max-w-2xl">
            Comprehensive overview of all traders registered on ApexTrade.
            Manage subscription tiers, audit trading performance, and oversee account security status.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: "TOTAL USERS", value: "12,842", growth: "+4.2%" },
            { label: "ACTIVE TRADERS", value: "8,102", growth: "+1.8%" },
            { label: "SUBSCRIPTION REVENUE", value: "$428.5K", growth: "+12.5%" },
            { label: "CHURN RATE", value: "0.82%", growth: "-0.1%" },
          ].map((card, i) => (
            <div
              key={i}
              className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6"
            >
              <p className="text-xs text-[#E2E2E1]">{card.label}</p>
              <div className="flex justify-between items-center mt-3">
                <h2 className="text-xl font-semibold">{card.value}</h2>
                <span
                  className={`flex items-center text-xs border border-slate-400 px-2 gap-2 rounded-lg ${
                    card.growth.includes("-")
                      ? "text-red-400"
                      : "text-emerald-400"
                  }`}
                >
                  {card.growth.includes("-") ? (
                    <ArrowDownRight className="w-3 h-3 text-red-400" />
                  ) : (
                    <ArrowUpRight className="w-3 h-3 text-emerald-400" />
                  )}

                  {card.growth}
                </span>
              </div>
            </div>
          ))}
        </div> */}

        <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl">
          <div className="flex justify-between items-center p-6 border-b border-[#E2E2E1]/10">
            <h3 className="font-medium">
              User Directory{" "}
              <span className="bg-transparent text-xs text-[#E2E2E1] ml-2">
                {filteredUsers.length} Total Users
              </span>
            </h3>

            <div className="flex gap-3">
              <button className="px-4 py-2 bg-[#050505] border border-[#E2E2E1] rounded-md text-sm flex items-center gap-2">
                <Download size={16} /> Export
              </button>
              <button className="px-4 py-2 text-black bg-[#00F680] hover:bg-emerald-600 rounded-md text-sm flex items-center gap-2">
                <UserPlus size={16} /> Add New User
              </button>
            </div>
          </div>
          <div className="flex flex-wrap justify-between items-center gap-4 p-6 border-b border-[#E2E2E1]/10 text-sm">

            <div className="flex gap-3 items-center">
              <span className="text-slate-400">FILTER BY:</span>
              <select
                value={selectedPlan}
                onChange={(e) => {
                  setSelectedPlan(e.target.value);
                  setPage(1);
                }}
                className="bg-[#050505] border border-[#E2E2E1] rounded-md px-3 py-2"
              >
                <option>All Plans</option>
                <option>Elite</option>
                <option>Premium</option>
                <option>Starter</option>
                <option>Free</option>
              </select>

              <select
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setPage(1);
                }}
                className="bg-[#050505] border border-[#E2E2E1] rounded-md px-3 py-2"
              >
                <option>All Countries</option>
                {countries.map((country) => (
                  <option key={country}>{country}</option>
                ))}
              </select>
              <select
                value={selectedStatus}
                onChange={(e) => {
                  setSelectedStatus(e.target.value);
                  setPage(1);
                }}
                className="bg-[#050505] border border-[#E2E2E1] rounded-md px-3 py-2"
              >
                <option value="All">All Status</option>
                <option value="Active">Active Only</option>
                <option value="Inactive">Inactive Only</option>
                <option value="Pending">Pending Only</option>
              </select>
              <select
                value={sortOrder}
                onChange={(e) => {
                  setSortOrder(e.target.value as "A-Z" | "Z-A");
                  setPage(1);
                }}
                className="bg-[#050505] border border-[#E2E2E1] rounded-md px-3 py-2"
              >
                <option value="A-Z">Sort by A-Z</option>
                <option value="Z-A">Sort by Z-A</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[#E2E2E1]">Rows:</span>
              <select
                value={rows}
                onChange={(e) => {
                  setRows(Number(e.target.value));
                  setPage(1);
                }}
                className="bg-[#1C2434] border border-slate-700 rounded-md px-3 py-2"
              >
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={150}>150</option>
                <option value={200}>200</option>
              </select>
            </div>
          </div>
          <div className="overflow-x-auto max-h-[700px] overflow-y-auto scrollbar-hidden ">
            <table className="w-full text-sm">
              <thead className="text-[#E2E2E1] border-b border-[#E2E2E1]/10">
                <tr>
                  <th className="p-4">
                    <input
                      type="checkbox"
                      checked={isAllSelected}
                      onChange={toggleSelectAll}
                    />
                  </th>
                  <th className="p-4 text-left">User Details</th>
                  <th className="p-4 text-left">Plan</th>
                  <th className="p-4 text-left">Country</th>
                  <th className="p-4 text-left">Strategies</th>
                  <th className="p-4 text-left">Markets</th>
                  <th className="p-4 text-left">Log Wins / Losses</th>
                  <th className="p-4 text-left">Most Logged Market </th>
                  <th className="p-4 text-left">Paid Earning</th>
                  <th className="p-4 text-left">Total Referred Earnings</th>
                  <th className="p-4 text-left">Registration</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {paginatedUsers.map((user: User) => {
                  const totalTrades = user.wins + user.losses;
                  const winPercent = totalTrades
                    ? (user.wins / totalTrades) * 100
                    : 0;

                  return (
                    <tr
                      key={user.id}
                      className="border-b border-[#E2E2E1]/10 hover:bg-[#1C2434]"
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
                          className="w-9 h-9 rounded-full"
                        />
                        <div>
                          <p className="text-white">{user.name}</p>
                          <p className="text-xs text-[#E2E2E1">{user.email}</p>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className={`px-3 py-1 rounded-full text-xs ${planColor(user.plan)}`}>
                            {user.plan}
                          </span>
                          <Edit
                            size={14}
                            className="cursor-pointer hover:text-[#00F680]"
                            onClick={() => {
                              setUpgradeUser(user);
                              setShowUpgrade(true);
                            }}
                          />
                        </div>
                      </td>
                        <td className="text-white p-4 font-medium">
                        <p className="flex items-center gap-2 text-xs text-[#E2E2E1]">
                         <Globe className="w-3 h-3" /> {user.country}
                        </p>
                      </td>
                      {/* <td className="p-4">
                      <span
                        className="cursor-pointer underline"
                        title={user.strategyList.join(", ")}
                      >
                        {user.strategies}
                      </span>
                    </td> */}
                    <td className="p-4">
                      <div className="relative group inline-block">
                        <span className="cursor-pointer underline">
                          {user.strategies}
                        </span>

                        <div className="absolute hidden group-hover:block bg-[#141414] border border-[#E2E2E1]/20 text-xs text-white p-3 rounded-md shadow-lg z-50 w-max max-w-[250px] top-6 left-0">
                          {user.strategyList.join(", ")}
                        </div>
                      </div>
                    </td>
                      <td className="p-4">
                        <div className="relative group inline-block">
                          <span className="cursor-pointer underline">
                            {user.markets[0]}{user.markets.length > 1 ? ` +${user.markets.length - 1} more` : ""}
                          </span>

                          {user.markets.length > 1 && (
                            <div className="absolute hidden group-hover:block bg-[#141414] border border-[#E2E2E1]/20 text-xs text-white p-3 rounded-md shadow-lg z-50 w-max max-w-[250px] top-6 left-0">
                              {user.markets.join(", ")}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="text-xs mb-1">
                          {user.wins} Wins / {user.losses} Losses
                        </div>
                        <div className="w-32 bg-slate-700 h-1 rounded-full">
                          <div
                            className="bg-emerald-400 h-1 rounded-full"
                            style={{ width: `${winPercent}%` }}
                          />
                        </div>
                      </td>
                      <td className="p-4">{user.mostLoggedMarket}</td>
                      <td className="p-4">
                        ${user.paidEarning.toLocaleString()}
                      </td>
                      <td className="text-white p-4 font-medium">
                        ${user.referralEarning.toLocaleString()}
                      </td>

                      <td className="p-4 text-xs text-[#E2E2E1]">
                        {user.registration}
                      </td>

                      <td className="p-4">
                        <Trash
                          size={16}
                          className="text-red-500 cursor-pointer"
                          onClick={() => {
                            setDeleteUser(user);
                            setShowDelete(true);
                          }}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between items-center p-4 border-t border-slate-700">
            <p className="text-xs text-[#E2E2E1]">
              Showing <span className="text-white font-bold">{(page - 1) * rows + 1}–
              {Math.min(page * rows, filteredUsers.length)} of{" "}
              {filteredUsers.length}</span> users
            </p>
            <div className="flex justify-end mt-4 gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1 bg-[#1e293b] rounded disabled:opacity-50"
              >
                &lt;
              </button>
              {/* {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`px-3 py-1 rounded ${
                    page === i + 1
                      ? "bg-green-500 text-black"
                      : "bg-[#1e293b]"
                  }`}
                >
                  {i + 1}
                </button>
              ))} */}
              {(() => {
                const pages = [];

                if (totalPages <= 10) {
                  for (let i = 1; i <= totalPages; i++) {
                    pages.push(i);
                  }
                } else {
                  for (let i = 1; i <= 10; i++) {
                    pages.push(i);
                  }

                  pages.push("dots");

                  for (let i = totalPages - 2; i <= totalPages; i++) {
                    pages.push(i);
                  }
                }

                return pages.map((p, index) =>
                  p === "dots" ? (
                    <span key={index} className="px-3 py-1 text-white">
                      ...
                    </span>
                  ) : (
                    <button
                      key={index}
                      onClick={() => setPage(p as number)}
                      className={`px-3 py-1 rounded ${
                        page === p
                          ? "bg-green-500 text-black"
                          : "bg-[#1e293b]"
                      }`}
                    >
                      {p}
                    </button>
                  )
                );
              })()}
              <button
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1 bg-[#1e293b] rounded disabled:opacity-50"
              >
                &gt;
              </button>
            </div>
          </div>
        </div>
        {showUpgrade && upgradeUser && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-8 w-[400px]">
              <h3 className="text-lg font-semibold mb-4">Upgrade Plan</h3>
              <p className="text-sm text-[#E2E2E1] mb-6">
                Select a new subscription plan to upgrade this user.
              </p>

              <select
                className="w-full bg-[#050505] border border-[#E2E2E1] rounded-md px-3 py-2 mb-6"
                defaultValue={upgradeUser.plan}
              >
                <option>Free</option>
                <option>Starter</option>
                <option>Premium</option>
                <option>Elite</option>
              </select>

              <div className="flex justify-between gap-4">
                <button
                  onClick={() => setShowUpgrade(false)}
                  className="w-full border border-[#E2E2E1] rounded-md py-2"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setShowUpgrade(false)}
                  className="w-full bg-[#00F680] hover:bg-emerald-600 text-black rounded-md py-2"
                >
                  Upgrade
                </button>
              </div>
            </div>
          </div>
        )}

        {showDelete && deleteUser && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
            <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-8 w-[420px]">
              <h3 className="text-lg font-semibold mb-4 text-red-500">
                Confirm Deletion
              </h3>
              <p className="text-sm text-[#E2E2E1] mb-6">
                Are you sure you want to delete this user?
                <br />
                <span className="text-white font-medium">
                  {deleteUser.name}
                </span>{" "}
                ({deleteUser.email})
              </p>

              <div className="flex justify-between gap-4">
                <button
                  onClick={() => setShowDelete(false)}
                  className="w-full border border-[#E2E2E1] rounded-md py-2"
                >
                  No
                </button>
                <button
                  onClick={() => {
                    setShowDelete(false);
                  }}
                  className="w-full bg-red-600 hover:bg-red-700 text-white rounded-md py-2"
                >
                  Yes
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
};

export default UserManagementPage;



// import React, { useMemo, useState } from "react";
// import { Download, Plus, MoreVertical, UserPlus, ArrowDownRight, ArrowUpRight, Eye, Globe, Edit, Trash } from "lucide-react";
// import { mockUsers, type User } from "../utils/mockData.utils";
// import PageLayout from "../layout/PageLayout";

// const UserManagementPage = () => {
//   const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
//   const [page, setPage] = useState(1);
//   const [rows, setRows] = useState(200);
//   const [showUpgrade, setShowUpgrade] = useState(false);
//   const [upgradeUser, setUpgradeUser] = useState<User | null>(null);
//   const [showDelete, setShowDelete] = useState(false);
//   const [deleteUser, setDeleteUser] = useState<User | null>(null);
//   const [selectedPlan, setSelectedPlan] = useState("All Plans");
//   const [selectedCountry, setSelectedCountry] = useState("All Countries");
//   const [selectedStatus, setSelectedStatus] = useState("All");

//   const countries = useMemo(
//     () => Array.from(new Set(mockUsers.map((u) => u.country))),
//     []
//   );

//   const filteredUsers = useMemo(() => {
//     return mockUsers.filter((user) => {
//       const planMatch =
//         selectedPlan === "All Plans" || user.plan === selectedPlan;

//       const countryMatch =
//         selectedCountry === "All Countries" ||
//         user.country === selectedCountry;

//       const statusMatch =
//         selectedStatus === "All" || user.status === selectedStatus;

//       return planMatch && countryMatch && statusMatch;
//     });
//   }, [selectedPlan, selectedCountry, selectedStatus]);

//   const totalPages = Math.ceil(filteredUsers.length / rows);

//   const paginatedUsers = filteredUsers.slice(
//     (page - 1) * rows,
//     page * rows
//   );

//   const isAllSelected =
//     paginatedUsers.length > 0 &&
//     paginatedUsers.every((u) => selectedUsers.includes(u.id));

//   const toggleSelectAll = () => {
//     if (isAllSelected) {
//       setSelectedUsers((prev) =>
//         prev.filter((id) => !paginatedUsers.some((u) => u.id === id))
//       );
//     } else {
//       setSelectedUsers((prev) => [
//         ...prev,
//         ...paginatedUsers
//           .filter((u) => !prev.includes(u.id))
//           .map((u) => u.id),
//       ]);
//     }
//   };

//   const toggleSelectUser = (id: number) => {
//     setSelectedUsers((prev) =>
//       prev.includes(id)
//         ? prev.filter((uid) => uid !== id)
//         : [...prev, id]
//     );
//   };

//   const planColor = (plan: string) => {
//     switch (plan) {
//       case "Elite":
//         return "bg-[#00F680] text-white";
//       case "Premium":
//         return "bg-[#0000FF] text-white";
//       case "Starter":
//         return "bg-[#676664] text-white border border-[#E2E2E1]";
//       default:
//         return "bg-[#676664] text-white border border-[#E2E2E1]";
//     }
//   };

//   const statusColor = (status: string) => {
//     switch (status) {
//       case "Active":
//         return "text-emerald-400";
//       case "Inactive":
//         return "text-red-400";
//       default:
//         return "text-yellow-400";
//     }
//   };

//   return (
//     <PageLayout>
//       <div className="min-h-screen bg-[#050505] text-white p-8">
//         {/* <div className="mb-8">
//           <h3 className="text-2xl font-semibold">Platform User Base</h3>
//           <p className="text-sm mt-2 max-w-2xl">
//             Comprehensive overview of all traders registered on ApexTrade.
//             Manage subscription tiers, audit trading performance, and oversee account security status.
//           </p>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
//           {[
//             { label: "TOTAL USERS", value: "12,842", growth: "+4.2%" },
//             { label: "ACTIVE TRADERS", value: "8,102", growth: "+1.8%" },
//             { label: "SUBSCRIPTION REVENUE", value: "$428.5K", growth: "+12.5%" },
//             { label: "CHURN RATE", value: "0.82%", growth: "-0.1%" },
//           ].map((card, i) => (
//             <div
//               key={i}
//               className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6"
//             >
//               <p className="text-xs text-[#E2E2E1]">{card.label}</p>
//               <div className="flex justify-between items-center mt-3">
//                 <h2 className="text-xl font-semibold">{card.value}</h2>
//                 <span
//                   className={`flex items-center text-xs border border-slate-400 px-2 gap-2 rounded-lg ${
//                     card.growth.includes("-")
//                       ? "text-red-400"
//                       : "text-emerald-400"
//                   }`}
//                 >
//                   {card.growth.includes("-") ? (
//                     <ArrowDownRight className="w-3 h-3 text-red-400" />
//                   ) : (
//                     <ArrowUpRight className="w-3 h-3 text-emerald-400" />
//                   )}

//                   {card.growth}
//                 </span>
//               </div>
//             </div>
//           ))}
//         </div> */}

//         <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl">
//           <div className="flex justify-between items-center p-6 border-b border-[#E2E2E1]/10">
//             <h3 className="font-medium">
//               User Directory{" "}
//               <span className="bg-transparent text-xs text-[#E2E2E1] ml-2">
//                 {filteredUsers.length} Total Users
//               </span>
//             </h3>

//             <div className="flex gap-3">
//               <button className="px-4 py-2 bg-[#050505] border border-[#E2E2E1] rounded-md text-sm flex items-center gap-2">
//                 <Download size={16} /> Export
//               </button>
//               <button className="px-4 py-2 bg-[#00F680] hover:bg-emerald-600 rounded-md text-sm flex items-center gap-2">
//                 <UserPlus size={16} /> Add New User
//               </button>
//             </div>
//           </div>
//           <div className="flex flex-wrap justify-between items-center gap-4 p-6 border-b border-[#E2E2E1]/10 text-sm">

//             <div className="flex gap-3 items-center">
//               <span className="text-slate-400">FILTER BY:</span>
//               <select
//                 value={selectedPlan}
//                 onChange={(e) => {
//                   setSelectedPlan(e.target.value);
//                   setPage(1);
//                 }}
//                 className="bg-[#050505] border border-[#E2E2E1] rounded-md px-3 py-2"
//               >
//                 <option>All Plans</option>
//                 <option>Elite</option>
//                 <option>Premium</option>
//                 <option>Starter</option>
//                 <option>Free</option>
//               </select>

//               <select
//                 value={selectedCountry}
//                 onChange={(e) => {
//                   setSelectedCountry(e.target.value);
//                   setPage(1);
//                 }}
//                 className="bg-[#050505] border border-[#E2E2E1] rounded-md px-3 py-2"
//               >
//                 <option>All Countries</option>
//                 {countries.map((country) => (
//                   <option key={country}>{country}</option>
//                 ))}
//               </select>
//               <select
//                 value={selectedStatus}
//                 onChange={(e) => {
//                   setSelectedStatus(e.target.value);
//                   setPage(1);
//                 }}
//                 className="bg-[#050505] border border-[#E2E2E1] rounded-md px-3 py-2"
//               >
//                 <option value="All">Active Only</option>
//                 <option value="Active">Active Only</option>
//                 <option value="Inactive">Inactive Only</option>
//                 <option value="Pending">Pending Only</option>
//               </select>
//             </div>
//             <div className="flex items-center gap-2">
//               <span className="text-[#E2E2E1]">Rows:</span>
//               <select
//                 value={rows}
//                 onChange={(e) => {
//                   setRows(Number(e.target.value));
//                   setPage(1);
//                 }}
//                 className="bg-[#1C2434] border border-slate-700 rounded-md px-3 py-2"
//               >
//                 <option value={50}>50</option>
//                 <option value={100}>100</option>
//                 <option value={150}>150</option>
//                 <option value={200}>200</option>
//               </select>
//             </div>
//           </div>
//           <div className="overflow-x-auto max-h-[700px] overflow-y-auto scrollbar-hidden ">
//             <table className="w-full text-sm">
//               <thead className="text-[#E2E2E1] border-b border-[#E2E2E1]/10">
//                 <tr>
//                   <th className="p-4">
//                     <input
//                       type="checkbox"
//                       checked={isAllSelected}
//                       onChange={toggleSelectAll}
//                     />
//                   </th>
//                   <th className="p-4 text-left">User Details</th>
//                   <th className="p-4 text-left">Plan</th>
//                   <th className="p-4 text-left">Country</th>
//                   <th className="p-4 text-left">Strategies</th>
//                   <th className="p-4 text-left">Markets</th>
//                   <th className="p-4 text-left">Log Wins / Losses</th>
//                   <th className="p-4 text-left">Most Logged Marker</th>
//                   <th className="p-4 text-left">Paid Earning</th>
//                   <th className="p-4 text-left">Total Referred Earnings</th>
//                   <th className="p-4 text-left">Registration</th>
//                   <th></th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {paginatedUsers.map((user: User) => {
//                   const totalTrades = user.wins + user.losses;
//                   const winPercent = totalTrades
//                     ? (user.wins / totalTrades) * 100
//                     : 0;

//                   return (
//                     <tr
//                       key={user.id}
//                       className="border-b border-[#E2E2E1]/10 hover:bg-[#1C2434]"
//                     >
//                       <td className="p-4">
//                         <input
//                           type="checkbox"
//                           checked={selectedUsers.includes(user.id)}
//                           onChange={() => toggleSelectUser(user.id)}
//                         />
//                       </td>

//                       <td className="p-4 flex items-center gap-3">
//                         <img
//                           src={user.avatar}
//                           className="w-9 h-9 rounded-full"
//                         />
//                         <div>
//                           <p className="text-white">{user.name}</p>
//                           <p className="text-xs text-[#E2E2E1">{user.email}</p>
//                         </div>
//                       </td>

//                       <td className="p-4">
//                         <div className="flex items-center gap-2">
//                           <span className={`px-3 py-1 rounded-full text-xs ${planColor(user.plan)}`}>
//                             {user.plan}
//                           </span>
//                           <Edit
//                             size={14}
//                             className="cursor-pointer hover:text-[#00F680]"
//                             onClick={() => {
//                               setUpgradeUser(user);
//                               setShowUpgrade(true);
//                             }}
//                           />
//                         </div>
//                       </td>
//                         <td className="text-white p-4 font-medium">
//                         <p className="flex items-center gap-2 text-xs text-[#E2E2E1]">
//                          <Globe className="w-3 h-3" /> {user.country}
//                         </p>
//                       </td>
//                       {/* <td className="p-4">
//                       <span
//                         className="cursor-pointer underline"
//                         title={user.strategyList.join(", ")}
//                       >
//                         {user.strategies}
//                       </span>
//                     </td> */}
//                     <td className="p-4">
//                       <div className="relative group inline-block">
//                         <span className="cursor-pointer underline">
//                           {user.strategies}
//                         </span>

//                         <div className="absolute hidden group-hover:block bg-[#141414] border border-[#E2E2E1]/20 text-xs text-white p-3 rounded-md shadow-lg z-50 w-max max-w-[250px] top-6 left-0">
//                           {user.strategyList.join(", ")}
//                         </div>
//                       </div>
//                     </td>
//                       <td className="p-4">
//                         <div className="flex flex-wrap gap-1">
//                           {user.markets.map((m, i) => (
//                             <span
//                               key={i}
//                               className="text-xs px-2 py-1 rounded"
//                             >
//                               {m}
//                             </span>
//                           ))}
//                         </div>
//                       </td>
//                       <td className="p-4">
//                         <div className="text-xs mb-1">
//                           {user.wins} Wins / {user.losses} Losses
//                         </div>
//                         <div className="w-32 bg-slate-700 h-1 rounded-full">
//                           <div
//                             className="bg-emerald-400 h-1 rounded-full"
//                             style={{ width: `${winPercent}%` }}
//                           />
//                         </div>
//                       </td>
//                       <td className="p-4">{user.mostLoggedMarket}</td>
//                       <td className="p-4">
//                         ${user.paidEarning.toLocaleString()}
//                       </td>
//                       <td className="text-white p-4 font-medium">
//                         ${user.referralEarning.toLocaleString()}
//                       </td>

//                       <td className="p-4 text-xs text-[#E2E2E1]">
//                         {user.registration}
//                       </td>

//                       <td className="p-4">
//                         <Trash
//                           size={16}
//                           className="text-red-500 cursor-pointer"
//                           onClick={() => {
//                             setDeleteUser(user);
//                             setShowDelete(true);
//                           }}
//                         />
//                       </td>
//                     </tr>
//                   );
//                 })}
//               </tbody>
//             </table>
//           </div>
//           <div className="flex justify-between items-center p-4 border-t border-slate-700">
//             <p className="text-xs text-[#E2E2E1]">
//               Showing <span className="text-white font-bold">{(page - 1) * rows + 1}–
//               {Math.min(page * rows, filteredUsers.length)} of{" "}
//               {filteredUsers.length}</span> users
//             </p>
//             <div className="flex justify-end mt-4 gap-2">
//               <button
//                 disabled={page === 1}
//                 onClick={() => setPage((p) => p - 1)}
//                 className="px-3 py-1 bg-[#1e293b] rounded disabled:opacity-50"
//               >
//                 &lt;
//               </button>
//               {/* {Array.from({ length: totalPages }, (_, i) => (
//                 <button
//                   key={i}
//                   onClick={() => setPage(i + 1)}
//                   className={`px-3 py-1 rounded ${
//                     page === i + 1
//                       ? "bg-green-500 text-black"
//                       : "bg-[#1e293b]"
//                   }`}
//                 >
//                   {i + 1}
//                 </button>
//               ))} */}
//               {(() => {
//                 const pages = [];

//                 if (totalPages <= 10) {
//                   for (let i = 1; i <= totalPages; i++) {
//                     pages.push(i);
//                   }
//                 } else {
//                   for (let i = 1; i <= 10; i++) {
//                     pages.push(i);
//                   }

//                   pages.push("dots");

//                   for (let i = totalPages - 2; i <= totalPages; i++) {
//                     pages.push(i);
//                   }
//                 }

//                 return pages.map((p, index) =>
//                   p === "dots" ? (
//                     <span key={index} className="px-3 py-1 text-white">
//                       ...
//                     </span>
//                   ) : (
//                     <button
//                       key={index}
//                       onClick={() => setPage(p as number)}
//                       className={`px-3 py-1 rounded ${
//                         page === p
//                           ? "bg-green-500 text-black"
//                           : "bg-[#1e293b]"
//                       }`}
//                     >
//                       {p}
//                     </button>
//                   )
//                 );
//               })()}
//               <button
//                 disabled={page === totalPages}
//                 onClick={() => setPage((p) => p + 1)}
//                 className="px-3 py-1 bg-[#1e293b] rounded disabled:opacity-50"
//               >
//                 &gt;
//               </button>
//             </div>
//           </div>
//         </div>
//         {showUpgrade && upgradeUser && (
//           <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
//             <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-8 w-[400px]">
//               <h3 className="text-lg font-semibold mb-4">Upgrade Plan</h3>
//               <p className="text-sm text-[#E2E2E1] mb-6">
//                 Select a new subscription plan to upgrade this user.
//               </p>

//               <select
//                 className="w-full bg-[#050505] border border-[#E2E2E1] rounded-md px-3 py-2 mb-6"
//                 defaultValue={upgradeUser.plan}
//               >
//                 <option>Free</option>
//                 <option>Starter</option>
//                 <option>Premium</option>
//                 <option>Elite</option>
//               </select>

//               <div className="flex justify-between gap-4">
//                 <button
//                   onClick={() => setShowUpgrade(false)}
//                   className="w-full border border-[#E2E2E1] rounded-md py-2"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   onClick={() => setShowUpgrade(false)}
//                   className="w-full bg-[#00F680] hover:bg-emerald-600 text-black rounded-md py-2"
//                 >
//                   Upgrade
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}

//         {showDelete && deleteUser && (
//           <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
//             <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-8 w-[420px]">
//               <h3 className="text-lg font-semibold mb-4 text-red-500">
//                 Confirm Deletion
//               </h3>
//               <p className="text-sm text-[#E2E2E1] mb-6">
//                 Are you sure you want to delete this user?
//                 <br />
//                 <span className="text-white font-medium">
//                   {deleteUser.name}
//                 </span>{" "}
//                 ({deleteUser.email})
//               </p>

//               <div className="flex justify-between gap-4">
//                 <button
//                   onClick={() => setShowDelete(false)}
//                   className="w-full border border-[#E2E2E1] rounded-md py-2"
//                 >
//                   No
//                 </button>
//                 <button
//                   onClick={() => {
//                     setShowDelete(false);
//                   }}
//                   className="w-full bg-red-600 hover:bg-red-700 text-white rounded-md py-2"
//                 >
//                   Yes
//                 </button>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </PageLayout>
//   );
// };

// export default UserManagementPage;