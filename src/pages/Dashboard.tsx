import { useState } from "react";
import InventoryChart, { colors } from "../Charts/InventoryChart";
import PageLayout from "../layout/PageLayout";
import {
  Users,
  Zap,
  Globe,
  Activity,
  TrendingUp,
  FileText,
  Funnel,
  Download,
  ZapIcon,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";


export default function Dashboard() {
    const [activeUserFilter, setActiveUserFilter] = useState<
      "daily" | "weekly" | "monthly"
    >("daily");
    const acquisitionData = [
    { name: "Mon", users: 4000, conversions: 2400 },
    { name: "Tue", users: 3200, conversions: 1500 },
    { name: "Wed", users: 2100, conversions: 9800 },
    { name: "Thu", users: 2600, conversions: 4200 },
    { name: "Fri", users: 1800, conversions: 4800 },
    { name: "Sat", users: 2400, conversions: 3900 },
    { name: "Sun", users: 3500, conversions: 4300 },
  ];

  const signalVolumeData = [
    { name: "00:00", value: 40 },
    { name: "04:00", value: 25 },
    { name: "08:00", value: 75 },
    { name: "12:00", value: 95 },
    { name: "16:00", value: 120 },
    { name: "20:00", value: 65 },
    { name: "23:59", value: 35 },
  ];

  const planDistribution = [
    { name: "Free Tier", value: 45, user: 20},
    { name: "Starter Tier", value: 25, user: 50 },
    { name: "Premium Tier", value: 20, user: 200 },
    { name: "Elite Tier", value: 10, user: 300 },
  ];
const seriesConfig = [
  { key: "users", label: "Total Users" },
  { key: "conversions", label: "Premium Conversions" },
];
  return (
    <PageLayout>
      <div className="min-h-screen bg-[#050505] text-white p-8">
      <div className="flex justify-between items-start mb-10 md:flex-row flex-col gap-5">
        <div>
          <h3 className="text-2xl font-semibold">System Performance</h3>
          <p className="text-sm  mt-1">
            Real-time monitoring of global trading operations and user growth.
          </p>
        </div>

        <div className="flex gap-3 md:flex-row flex-col">
          <div className="relative">
            <select
              value={activeUserFilter}
              onChange={(e) =>
                setActiveUserFilter(e.target.value as "daily" | "weekly" | "monthly")
              }
              className="flex bg-[#050505] gap-3 px-4 py-4 rounded-md text-sm border border-[#E2E2E1] bg-[#050505] text-white outline-none cursor-pointer"
            >
              <option value="daily">Daily Active Users</option>
              <option value="weekly">Weekly Active Users</option>
              <option value="monthly">Monthly Active Users</option>
            </select>
          </div>
          <button className="flex bg-transparent gap-3 px-4 py-2 rounded-md text-sm border border-[#E2E2E1]">
            <Download className="w-5 h-5"/>
            Export Data
          </button>

          <button className="flex bg-[#00f680] text-black gap-3 hover:bg-emerald-600 px-4 py-2 rounded-md text-sm font-medium">
            <ZapIcon className="w-5 h-5"/>
            Refresh Feed
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5 mb-8">
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[
            {
              label: "TOTAL USERS",
              value: "42,892",
              icon: <Users size={18} />,
              badge: "+12.5%",
              badgeColor: "text-white",
            },
            {
              label: "TOTAL PAID USER",
              value: "12,401",
              icon: <TrendingUp size={18} />,
              badge: "+8.2%",
              badgeColor: "text-white",
            },
            {
              label: "TOTAL STRATEGIES",
              value: "156",
              icon: <Zap size={18} />,
              active: false,
            },
            {
              label:
                activeUserFilter === "daily"
                  ? "DAILY ACTIVE USERS"
                  : activeUserFilter === "weekly"
                  ? "WEEKLY ACTIVE USERS"
                  : "MONTHLY ACTIVE USERS",
              value:
                activeUserFilter === "daily"
                  ? "156"
                  : activeUserFilter === "weekly"
                  ? "250"
                  : "500",
              icon: <Zap size={18} />,
              // active: true,
            },
            {
              label: "TOTAL MARKETS",
              value: "89",
              icon: <Globe size={18} />,
              badge: "Stable",
              badgeColor: "text-white",
            },
            {
              label: "DAILY SIGNALS",
              value: "2,491",
              icon: <Activity size={18} />,
              badge: "-3.2%",
              badgeColor: "text-white",
            },
            {
              label: "TOTAL REFERRED USERS",
              value: "2,491",
              icon: <Activity size={18} />,
              badge: "+3.2%",
              badgeColor: "text-white",
            },
            {
              label: "Active Radar Users",
              value: "2,491",
              icon: <Activity size={18} />,
              badge: "+3.2%",
              badgeColor: "text-white",
            },
            {
              label: "Total Alerts & Signals",
              value: "3,491",
              icon: <Activity size={18} />,
              badge: "+3.2%",
              badgeColor: "text-white",
            },
          ].map((item, i) => (
            <div
              key={i}
              className={`rounded-xl p-5 bg-[#141414] border ${
                item.active
                  ? "border-[#E2E2E1]/10 shadow-[0_0_0_1px_#6366F1]"
                  : "border-[#E2E2E1]/10"
              }`}
            >
              <div className="flex justify-between items-center mb-3">
                <div className="flex-row items-center gap-2">
                  <p className="flex w-7 h-7 justify-center items-center text-sm rounded-sm bg-[#E2E2E1]/30 shadow text-[#E2E2E1]">{item.icon}</p>
                 
                </div>
                {item.badge && (
                  <span className={`flex items-center text-xs border border-slate-400 px-2 gap-2 rounded-lg ${item.badgeColor}`}>
                    {item.label === "DAILY SIGNALS" && (
                      <ArrowDownRight className="w-3 h-3 text-red-400" />
                    )}
                    {item.label === "TOTAL MARKETS" && (
                      <span>Stable</span>
                    )}
                    {item.label !== "DAILY SIGNALS" && item.label !== "TOTAL MARKETS" && (
                      <>
                        <ArrowUpRight className="w-3 h-3 text-green-400" />
                        {item.badge}
                      </>
                    )}
                    {item.label === "DAILY SIGNALS" && item.badge}
                    
                  </span>
                )}

              </div>
               <p className="font-bold text-slate-400 text-xs">{item.label}</p> 
              <h2 className="text-2xl font-semibold">{item.value}</h2>
            </div>
          ))}
        </div>

        {/* Plan Distribution Card - Right side of stats row */}
        <div className="lg:col-span-1 bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6">
          <h3 className="text-base font-medium mb-4">
            Plan Distribution
          </h3>

          <InventoryChart
            data={planDistribution}
            type="pie"
            height={200}
          />

          <div className="mt-4 space-y-2">
            {planDistribution.map((plan, i) => (
              <div key={i} className="flex justify-between text-sm text-slate-300">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: colors[i % colors.length] }}
                  />
                  
                  <span className="text-[#E2E2E1]">{plan.name}</span>
                </div>
                <span className="text-[#E2E2E1]">{plan.value}% ({plan.user} users)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area - Charts and System Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Charts */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6">
            <div className="flex justify-between mb-4">
              <div>
                <h3 className="text-base font-medium">
                  User Acquisition Trends
                </h3>
                <p className="text-xs mt-1">
                  Platform growth comparing free vs premium subscribers over the last 7 days
                </p>
              </div>

              <div className="flex items-center gap-6 mt-4 text-sm text-slate-300">
                {seriesConfig.map((item, index) => (
                  <div key={item.key} className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: colors[index] }}
                    />
                    <span>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <InventoryChart
              data={acquisitionData}
              xKey="name"
              preferLine
              legend
              height={320}
              series={[
                { key: "users", type: "line", label: "Total Users" },
                { key: "conversions", type: "line", label: "Premium Conversions" },
              ]}
            />
          </div>

          <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-base font-medium">Signal Volume</h3>
                <p className="text-xs text-slate-400">
                  Hourly automated signal generation frequency.
                </p>
              </div>

              <span className="bg-emerald-500/20 text-emerald-400 text-xs px-3 py-1 rounded-full">
                LIVE
              </span>
            </div>

            <InventoryChart
              data={signalVolumeData}
              xKey="name"
              height={280}
              series={[{ key: "value", label: "Signals" }]}
            />
          </div>
        </div>

        {/* Right Column - System Logs */}
        <div className="flex flex-col gap-6">
          <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6">
            <h3 className="text-base font-medium mb-5">
              Recent System Logs
            </h3>

            <div className="space-y-5 text-sm">
              {[
                "Payout Approved",
                "Strategy Optimized",
                "New User Onboarded",
                "Market Limit Reached",
                "System Audit Export",
              ].map((log, i) => (
                <div
                  key={i}
                  className="flex justify-between border-b border-[#E2E2E1] pb-3 last:border-none"
                >
                  <div className="flex items-center gap-3 text-[#E2E2E1]">
                    <FileText size={16} className="text-[#E2E2E1]" />
                    {log}
                  </div>
                  <span className="text-xs text-[#E2E2E1]">
                    {i + 1}h ago
                  </span>
                </div>
              ))}
            </div>
            <div  className="text-center">
              <button className="text-indigo-400 text-sm mt-5 hover:underline">
                View Detailed Logs
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </PageLayout>
  );
}



// import { useState } from "react";
// import InventoryChart, { colors } from "../Charts/InventoryChart";
// import PageLayout from "../layout/PageLayout";
// import {
//   Users,
//   Zap,
//   Globe,
//   Activity,
//   TrendingUp,
//   FileText,
//   Funnel,
//   Download,
//   ZapIcon,
//   ArrowUpRight,
//   ArrowDownRight,
// } from "lucide-react";


// export default function Dashboard() {
//     const [activeUserFilter, setActiveUserFilter] = useState<
//       "daily" | "weekly" | "monthly"
//     >("daily");
//     const acquisitionData = [
//     { name: "Mon", users: 4000, conversions: 2400 },
//     { name: "Tue", users: 3200, conversions: 1500 },
//     { name: "Wed", users: 2100, conversions: 9800 },
//     { name: "Thu", users: 2600, conversions: 4200 },
//     { name: "Fri", users: 1800, conversions: 4800 },
//     { name: "Sat", users: 2400, conversions: 3900 },
//     { name: "Sun", users: 3500, conversions: 4300 },
//   ];

//   const signalVolumeData = [
//     { name: "00:00", value: 40 },
//     { name: "04:00", value: 25 },
//     { name: "08:00", value: 75 },
//     { name: "12:00", value: 95 },
//     { name: "16:00", value: 120 },
//     { name: "20:00", value: 65 },
//     { name: "23:59", value: 35 },
//   ];

//   const planDistribution = [
//     { name: "Free Tier", value: 45, user: 20},
//     { name: "Starter Tier", value: 25, user: 50 },
//     { name: "Premium Tier", value: 20, user: 200 },
//     { name: "Elite Tier", value: 10, user: 300 },
//   ];
// const seriesConfig = [
//   { key: "users", label: "Total Users" },
//   { key: "conversions", label: "Premium Conversions" },
// ];
//   return (
//     <PageLayout>
//       <div className="min-h-screen bg-[#050505] text-white p-8">
//       <div className="flex justify-between items-start mb-10">
//         <div>
//           <h3 className="text-2xl font-semibold">System Performance</h3>
//           <p className="text-sm  mt-1">
//             Real-time monitoring of global trading operations and user growth.
//           </p>
//         </div>

//         <div className="flex gap-3">
//           <div className="relative">
//             <select
//               value={activeUserFilter}
//               onChange={(e) =>
//                 setActiveUserFilter(e.target.value as "daily" | "weekly" | "monthly")
//               }
//               className="flex bg-[#050505] gap-3 px-4 py-4 rounded-md text-sm border border-[#E2E2E1] bg-[#050505] text-white outline-none cursor-pointer"
//             >
//               <option value="daily">Daily Active Users</option>
//               <option value="weekly">Weekly Active Users</option>
//               <option value="monthly">Monthly Active Users</option>
//             </select>
//           </div>

//           <button className="flex bg-transparent gap-3 px-4 py-2 rounded-md text-sm border border-[#E2E2E1]">
//             <Download className="w-5 h-5"/>
//             Export Data
//           </button>

//           <button className="flex bg-[#00f680] gap-3 hover:bg-emerald-600 px-4 py-2 rounded-md text-sm font-medium">
//             <ZapIcon className="w-5 h-5"/>
//             Refresh Feed
//           </button>
//         </div>
//       </div>

//       <div className="grid grid-cols-1 md:grid-cols-5 gap-5 mb-8">
//         {[
//           {
//             label: "TOTAL USERS",
//             value: "42,892",
//             icon: <Users size={18} />,
//             badge: "+12.5%",
//             badgeColor: "text-white",
//           },
//           {
//             label: "ToTAL PAID USER",
//             value: "12,401",
//             icon: <TrendingUp size={18} />,
//             badge: "+8.2%",
//             badgeColor: "text-white",
//           },
//           {
//             label: "TOTAL STRATEGIES",
//             value: "156",
//             icon: <Zap size={18} />,
//             active: false,
//           },
//           {
//             label:
//               activeUserFilter === "daily"
//                 ? "DAILY ACTIVE USERS"
//                 : activeUserFilter === "weekly"
//                 ? "WEEKLY ACTIVE USERS"
//                 : "MONTHLY ACTIVE USERS",
//             value:
//               activeUserFilter === "daily"
//                 ? "156"
//                 : activeUserFilter === "weekly"
//                 ? "250"
//                 : "500",
//             icon: <Zap size={18} />,
//             // active: true,
//           },
//           {
//             label: "TOTAL MARKETS",
//             value: "89",
//             icon: <Globe size={18} />,
//             badge: "Stable",
//             badgeColor: "text-white",
//           },
//           {
//             label: "DAILY SIGNALS",
//             value: "2,491",
//             icon: <Activity size={18} />,
//             badge: "-3.2%",
//             badgeColor: "text-white",
//           },
//           {
//             label: "TOTAL REFERRED USERS",
//             value: "2,491",
//             icon: <Activity size={18} />,
//             badge: "+3.2%",
//             badgeColor: "text-white",
//           },
//           {
//             label: "Active Radar Users",
//             value: "2,491",
//             icon: <Activity size={18} />,
//             badge: "+3.2%",
//             badgeColor: "text-white",
//           },
//           {
//             label: "Total Alerts & Signals",
//             value: "3,491",
//             icon: <Activity size={18} />,
//             badge: "+3.2%",
//             badgeColor: "text-white",
//           },
//         ].map((item, i) => (
//           <div
//             key={i}
//             className={`rounded-xl p-5 bg-[#141414] border ${
//               item.active
//                 ? "border-[#E2E2E1]/10 shadow-[0_0_0_1px_#6366F1]"
//                 : "border-[#E2E2E1]/10"
//             }`}
//           >
//             <div className="flex justify-between items-center mb-3">
//               <div className="flex-row items-center gap-2">
//                 <p className="flex w-7 h-7 justify-center items-center text-sm rounded-sm bg-[#E2E2E1]/30 shadow text-[#E2E2E1]">{item.icon}</p>
               
//               </div>
//               {item.badge && (
//                 <span className={`flex items-center text-xs border border-slate-400 px-2 gap-2 rounded-lg ${item.badgeColor}`}>
//                   {item.label === "DAILY SIGNALS" && (
//                     <ArrowDownRight className="w-3 h-3 text-red-400" />
//                   )}
//                   {item.label === "TOTAL MARKETS" && (
//                     <span>Stable</span>
//                   )}
//                   {item.label !== "DAILY SIGNALS" && item.label !== "TOTAL MARKETS" && (
//                     <>
//                       <ArrowUpRight className="w-3 h-3 text-green-400" />
//                       {item.badge}
//                     </>
//                   )}
//                   {item.label === "DAILY SIGNALS" && item.badge}
                  
//                 </span>
//               )}

//             </div>
//              <p className="font-bold text-slate-400 text-xs">{item.label}</p> 
//             <h2 className="text-2xl font-semibold">{item.value}</h2>
//           </div>
//         ))}
//       </div>

//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//         <div className="lg:col-span-2 flex flex-col gap-6">
//           <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6">
//             <div className="flex justify-between mb-4">
//               <div>
//                 <h3 className="text-base font-medium">
//                   User Acquisition Trends
//                 </h3>
//                 <p className="text-xs mt-1">
//                   Platform growth comparing free vs premium subscribers over the last 7 days
//                 </p>
//               </div>

//               <div className="flex items-center gap-6 mt-4 text-sm text-slate-300">
//                 {seriesConfig.map((item, index) => (
//                   <div key={item.key} className="flex items-center gap-2">
//                     <span
//                       className="w-2.5 h-2.5 rounded-full"
//                       style={{ backgroundColor: colors[index] }}
//                     />
//                     <span>{item.label}</span>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <InventoryChart
//               data={acquisitionData}
//               xKey="name"
//               preferLine
//               legend
//               height={320}
//               series={[
//                 { key: "users", type: "line", label: "Total Users" },
//                 { key: "conversions", type: "line", label: "Premium Conversions" },
//               ]}
//             />
//           </div>

//           <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6">
//             <div className="flex justify-between items-center mb-4">
//               <div>
//                 <h3 className="text-base font-medium">Signal Volume</h3>
//                 <p className="text-xs text-slate-400">
//                   Hourly automated signal generation frequency.
//                 </p>
//               </div>

//               <span className="bg-emerald-500/20 text-emerald-400 text-xs px-3 py-1 rounded-full">
//                 LIVE
//               </span>
//             </div>

//             <InventoryChart
//               data={signalVolumeData}
//               xKey="name"
//               height={280}
//               series={[{ key: "value", label: "Signals" }]}
//             />
//           </div>
//         </div>

//         <div className="flex flex-col gap-6">
//           <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6">
//             <h3 className="text-base font-medium mb-6">
//               Plan Distribution
//             </h3>

//             <InventoryChart
//               data={planDistribution}
//               type="pie"
//               height={250}
//             />

//             <div className="mt-6 space-y-3">
//               {planDistribution.map((plan, i) => (
//                 <div key={i} className="flex justify-between text-sm text-slate-300">
//                    <div className="flex items-center gap-2">
//                     <span
//                       className="w-2.5 h-2.5 rounded-full"
//                       style={{ backgroundColor: colors[i % colors.length] }}
//                     />
                    
//                     <span className="text-[#E2E2E1]">{plan.name}</span>
//                   </div>
//                   <span className="text-[#E2E2E1]">{plan.value}% ({plan.user} users)</span>
//                 </div>
//               ))}
//             </div>
//           </div>  
//           <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-xl p-6">
//             <h3 className="text-base font-medium mb-5">
//               Recent System Logs
//             </h3>

//             <div className="space-y-5 text-sm">
//               {[
//                 "Payout Approved",
//                 "Strategy Optimized",
//                 "New User Onboarded",
//                 "Market Limit Reached",
//                 "System Audit Export",
//               ].map((log, i) => (
//                 <div
//                   key={i}
//                   className="flex justify-between border-b border-[#E2E2E1] pb-3 last:border-none"
//                 >
//                   <div className="flex items-center gap-3 text-[#E2E2E1]">
//                     <FileText size={16} className="text-[#E2E2E1]" />
//                     {log}
//                   </div>
//                   <span className="text-xs text-[#E2E2E1]">
//                     {i + 1}h ago
//                   </span>
//                 </div>
//               ))}
//             </div>
//             <div  className="text-center">
//               <button className="text-indigo-400 text-sm mt-5 hover:underline">
//                 View Detailed Logs
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//     </PageLayout>
//   );
// }