import PageLayout from "../layout/PageLayout"
import React, { useEffect, useRef, useState } from "react";
import InventoryChart, { type ChartSeries } from "../Charts/InventoryChart";
import { Calendar, Info, MoreVertical, Tag, User } from "lucide-react";
import { StatCard } from "../components/StatCard";
import { useNavigate } from "react-router-dom";
import RequestReportModal from "../layout/RequestProgressModal";

const months = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const sicknessTrendData = months.map((m, i) => ({
  month: m,
  sickness: [2, 15, 8, 12, 6, 3, 4, 13, 9, 7, 6, 5][i], // sample
  mortality: [0, 1, 0, 2, 1, 0, 0, 1, 1, 0, 0, 0][i],
}));

const diseaseBreakdown = [
  { label: "Mastitis", value: 44, color: "#0f766e" },
  { label: "Foot rot", value: 14, color: "#537F3D" },
  { label: "Pneumonia", value: 16, color: "#D4A71C" },
  { label: "Bovine viral diarrhea", value: 20, color: "#8B1E21" },
  { label: "Others", value: 6, color: "#9CA3AF" },
];

// const upcomingTasks = [
//   {
//     id: "T-001",
//     name: "FMD Vaccine",
//     animalId: "ATAF123",
//     assignedTo: "Rukky Suleiman",
//     dueDate: "Jun. 14, 2025",
//     status: "In-progress",
//   },
// ];

export type SickAnimal = {
  id: string;
  sickness: string;
  reportedDate: string;
  symptoms: string;
  status: string;
  lastUpdated: string;
  assignedTo: string;
};

export const animalsCurrentlySick: SickAnimal[] = [
  {
    id: "ATAF121",
    sickness: "Mastitis",
    reportedDate: "Jun. 14, 2025",
    symptoms: "Limping, swollen joint",
    status: "Requires vet consultation",
    lastUpdated: "Jun. 14, 2025",
    assignedTo: "Mary Obinnaya",
  },
  {
    id: "ATAF123",
    sickness: "Foot rot",
    reportedDate: "Jun. 14, 2025",
    symptoms: "Diarrhea, lethargic",
    status: "Under treatment",
    lastUpdated: "Jun. 14, 2025",
    assignedTo: "John Chukwuma",
  },
  {
    id: "ATAF127",
    sickness: "Pneumonia",
    reportedDate: "Jun. 14, 2025",
    symptoms: "Loss of appetite",
    status: "Critical condition",
    lastUpdated: "Jun. 14, 2025",
    assignedTo: "Rukky Suleiman",
  },
  {
    id: "ATAF129",
    sickness: "Bovine viral",
    reportedDate: "Jun. 14, 2025",
    symptoms: "High fever, convulsions",
    status: "Requires vet consultation",
    lastUpdated: "Jun. 14, 2025",
    assignedTo: "Dele Odegabmi",
  },
  {
    id: "ATAF132",
    sickness: "Mastitis",
    reportedDate: "Jun. 14, 2025",
    symptoms: "High fever, convulsions",
    status: "Under treatment",
    lastUpdated: "Jun. 14, 2025",
    assignedTo: "Sarah Adewale",
  },
];

const OverallHealthRecord: React.FC = () => {
    const navigate = useNavigate();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTask, setSelectedTask] = useState<SickAnimal | null>(null);
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);


   const handleDropdownToggle = (id: string) => {
              setOpenDropdownId(openDropdownId === id ? null : id);
          };
          const dropdownRef = useRef<HTMLDivElement | null>(null);
  
          useEffect(() => {
          const handleClickOutside = (event: MouseEvent) => {
              if (
              dropdownRef.current &&
              !dropdownRef.current.contains(event.target as Node)
              ) {
              setOpenDropdownId(null);
              }
          };
          document.addEventListener("mousedown", handleClickOutside);
          return () => {
              document.removeEventListener("mousedown", handleClickOutside);
          };
          }, []);
    
      const handleNavigation = (id: string, action: string) => {
        navigate(`/livestock/livestockdetails/${id}/${action}`);
      };
  
      // const handleViewDetails = (message: SickAnimal) => {
      //     setSelectedTask(message);
      //     setIsModalOpen(true);
      // };
  return (
    <PageLayout>
      <div className="min-h-screen bg-[#F6FBF5] px-6 py-6">
        {/* Header */}
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-[#111827]">Overall farm health</h1>
            <p className="text-sm text-gray-600 mt-1">
              Monitor the well-being of your herd, track disease trends, and manage health interventions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button className="rounded-md border border-gray-200 bg-white px-4 py-2 text-sm">
              Export CSV
            </button>
            <div className="relative">
              <button className="rounded-md bg-[#163636] text-white px-4 py-2 text-sm">Quick action</button>
            </div>
          </div>
        </div>

        {/* Top stat cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-3 mb-6">
          <StatCard
            title="Animals currently sick"
            value="5"
            caption="Animals reported vs last quarter"
          />
          <StatCard title="Total treatments administered" value="48" caption="No. of treatments logged" />
          <StatCard title="Mortality rate" value="2.0%" caption="% of animals deceased vs last quarter" />
        </div>

        {/* Sickness & mortality trend chart - moved immediately after stat cards */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 mb-6">
          <div className="mb-3 text-sm font-medium text-gray-800">Sickness & mortality trend</div>
          <InventoryChart
            data={sicknessTrendData}
            xKey="month"
            series={[
              { key: "sickness", label: "Sickness", type: "line", color: "#10b981" },
              { key: "mortality", label: "Mortality", type: "line", stroke: "#ef4444" },
            ] as ChartSeries[]}
            height={260}
            legend
            grid
            preferLine
            margin={{ top: 10, right: 20, bottom: 0, left: 0 }}
          />
          <div className="mt-2 text-center text-xs text-gray-500">Time (months)</div>
        </div>

        {/* Main grid - Most common diseases and Upcoming health task side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Most common diseases - left side */}
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="space-y-3">
              <div className="text-sm font-semibold text-gray-700">Most common diseases</div>

              <div className="space-y-3 mt-3">
                {diseaseBreakdown.map((d) => (
                  <div key={d.label} className="flex items-center gap-4">
                    <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                    <div className="flex-1">
                      <div className="text-sm text-gray-700">{d.label}</div>
                      <div className="mt-2 bg-gray-100 h-3 rounded-full relative overflow-hidden">
                        <div
                          className="h-3 rounded-full"
                          style={{ width: `${d.value}%`, background: d.color }}
                        />
                        <div className="absolute right-2 top-0 text-xs font-bold text-white">{d.value}%</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Upcoming health task - right side */}
      <div className="rounded-xl border border-gray-200 bg-white p-6">
      {/* Header */}
      <h2 className="text-base font-semibold text-gray-800 mb-4">
        Upcoming health task
      </h2>

      {/* Task rows */}
      <div className="divide-y divide-gray-200">
        {/* Task name */}
        <div className="flex items-center gap-3 py-3">
          <Tag className="w-5 h-5 text-gray-500" />
          <div>
            <p className="text-sm font-medium text-gray-800">Task name</p>
            <p className="text-sm text-gray-600">FMD Vaccine</p>
          </div>
        </div>

        {/* Animal ID */}
        <div className="flex items-center gap-3 py-3">
          <Info className="w-5 h-5 text-gray-500" />
          <div>
            <p className="text-sm font-medium text-gray-800">Animal ID</p>
            <p className="text-sm text-gray-600">ATAFI233</p>
          </div>
        </div>

        {/* Assigned to */}
        <div className="flex items-center gap-3 py-3">
          <User className="w-5 h-5 text-gray-500" />
          <div>
            <p className="text-sm font-medium text-gray-800">Assigned to:</p>
            <p className="text-sm text-gray-600">Rukky Suleiman</p>
          </div>
        </div>

        {/* Due date */}
        <div className="flex items-center gap-3 py-3">
          <Calendar className="w-5 h-5 text-red-500" />
          <div>
            <p className="text-sm font-medium text-gray-800">Due date</p>
            <p className="text-sm text-gray-600">Jun. 14, 2025</p>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center gap-3 py-3">
          <Info className="w-5 h-5 text-gray-500" />
          <div>
            <p className="text-sm font-medium text-gray-800">Status</p>
            <p className="text-sm font-medium text-yellow-500">In-progress</p>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-3 pt-3 text-sm text-gray-600 flex items-center justify-between border-t border-gray-200">
        <span>View task details</span>
        <span className="text-gray-400">{">"}</span>
      </div>
    </div>
        </div>

        {/* Animals currently sick - full width underneath */}
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="mb-4 text-sm font-semibold text-gray-800">Animals currently sick</div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 bg-gray-50">
                <tr>
                  <th className="px-4 py-3">Animal ID</th>
                  <th className="px-4 py-3">Sickness type</th>
                  <th className="px-4 py-3">Reported date</th>
                  <th className="px-4 py-3">Symptoms</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last updated</th>
                  <th className="px-4 py-3">Assigned to</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>

              <tbody className="text-gray-700">
                {animalsCurrentlySick.map((a) => (
                  <tr key={a.id} className="border-t border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3">{a.id}</td>
                    <td className="px-4 py-3">{a.sickness}</td>
                    <td className="px-4 py-3">{a.reportedDate}</td>
                    <td className="px-4 py-3">{a.symptoms}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-1 text-xs rounded-md ${
                          a.status === "Critical condition"
                            ? "bg-red-100 text-red-700"
                            : a.status.includes("Requires")
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {a.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">{a.lastUpdated}</td>
                    <td className="px-4 py-3">{a.assignedTo}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-center relative">
                      <button 
                        onClick={() => handleDropdownToggle(a.id.toString())}
                        className="inline-flex items-center p-1 hover:bg-gray-200 rounded transition-colors"
                      >
                        <MoreVertical className="w-4 h-4 text-gray-600" />
                      </button>
                    
                      {openDropdownId === a.id.toString() && (
                        <>
                            {/* Backdrop overlay */}
                          <div 
                            className="fixed inset-0 z-40"
                            onClick={() => setOpenDropdownId(null)}
                          />
                                                    
                            {/* Dropdown container - moved left with left-4 */}
                            <div 
                              ref={dropdownRef}
                              className="absolute z-50 right-10 mt-1 w-48 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden"
                            >
                              {/* Dropdown items with left-aligned text */}
                            <div className="flex flex-col">
                              <button
                              onClick={() => handleNavigation(a.id.toString(), "profile")}
                              className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                            >
                              View Profile
                            </button>
                                                        
                            <button
                              onClick={() => handleNavigation(a.id.toString(), "notification")}
                              className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                            >
                              Message vet
                            </button>
                                                        
                            <button
                              onClick={() => {
                                setSelectedTask(a);
                                setIsModalOpen(true);
                                setOpenDropdownId(null);
                              }}
                              className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-gray-700 transition-colors border-b border-gray-100"
                            >
                              Request report
                            </button>
                                                        
                            <button
                              onClick={() => handleNavigation(a.id.toString(), "treatment")}
                              className="w-full px-4 py-3 hover:bg-gray-50 text-left text-sm text-red-700 transition-colors border-b border-gray-100"
                            >
                              Remove 
                            </button>                                                     
                          </div>
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <RequestReportModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSend={(message) => {
          console.log("Report requested:", {
            animalId: selectedTask?.id,
            recipient: selectedTask?.assignedTo,
            message,
          });
          setIsModalOpen(false);
        }}
      reportId={selectedTask?.id || ""}
      recipientName={selectedTask?.assignedTo || ""}
      />
  </PageLayout>
  );
};

export default OverallHealthRecord;