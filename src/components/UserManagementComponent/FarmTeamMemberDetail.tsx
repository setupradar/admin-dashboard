import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FarmMemberData } from "../../utils/mockData";
import PageLayout from "../../layout/PageLayout";
import OnboardButton from "../OnboardButton";
import InventoryChart from "../../Charts/InventoryChart";

const FarmTeamMemberDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const user = FarmMemberData.find((member) => member.id === id);

  // Mock chart data
  // const expenseData = [
  //   { name: "Animal feeds", value: 64 },
  //   { name: "Medicals", value: 36 },
  // ];

  const [activeTab, setActiveTab] = useState<"overview" | "activity" | "inventory" | "finance">("overview");

  if (!user) {
    return (
      <PageLayout>
        <div className="flex flex-col items-center justify-center h-screen text-center">
          <p className="text-gray-600 mb-4">User not found.</p>
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            Go Back
          </button>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="p-6 bg-[#f9fdfa] min-h-screen">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <img
              src={user.image}
              alt={user.name}
              className="w-16 h-16 rounded-full object-cover"
            />
            <div>
              <h2 className="text-xl font-semibold">{user.name}</h2>
              <p className="text-gray-600">
                Detailed overview of {user.name.split(" ")[0]}'s activities and contributions.
              </p>
            </div>
          </div>
          <div className="flex gap-3 mt-4 md:mt-0">
            <OnboardButton
                className="border border-gray-300 text-gray-700"
                text="Disable account"
                type="button" 
            />
            <OnboardButton 
                text="Remove account"
                type="button"
                className="bg-red-500 text-white hover:bg-red-600"
            />
          </div>
        </div>

        {/* Left info + Tabs */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left info card */}
          <div className="w-full lg:w-1/3 bg-white border border-gray-200 rounded-xl p-4 space-y-4">
            <div>
              <p className="text-gray-500 text-sm">Farm ID</p>
              <p className="font-medium">{user.id}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Full name</p>
              <p className="font-medium">{user.name}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Email</p>
              <p className="font-medium">{user.email}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Phone number</p>
              <p className="font-medium">{user.phoneNumber}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Assigned role</p>
              <p className="font-medium">{user.role}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Status</p>
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  user.status === "Active"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {user.status}
              </span>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Last seen</p>
              <p className="font-medium">{user.lastActive}</p>
            </div>
            <div>
              <p className="text-gray-500 text-sm">Account created</p>
              <p className="font-medium">Jan. 10, 2025</p>
            </div>
          </div>

          {/* Right content */}
          <div className="w-full lg:w-2/3">
            {/* Tabs */}
            <div className="flex border-b border-[#E6E6E6] mb-4 space-x-6 text-sm font-medium">
              {["overview", "activity", "inventory", "finance"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`pb-2 capitalize ${
                    activeTab === tab
                      ? "border-b-2 border-green-700 text-green-700"
                      : "text-gray-500 hover:text-green-600"
                  }`}
                >
                  {tab === "finance" ? "Financial distribution" : tab.replace("_", " ")}
                </button>
              ))}
            </div>

            {/* Overview Tab */}
            {activeTab === "overview" && (
              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Total records created</p>
                  <h2 className="text-2xl font-semibold">5,872</h2>
                  <p className="text-xs text-gray-400">Across all categories</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Animals tagged</p>
                  <h2 className="text-2xl font-semibold">150</h2>
                  <p className="text-xs text-gray-400">New animal profile created</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Sick animals reported</p>
                  <h2 className="text-2xl font-semibold">45</h2>
                  <p className="text-xs text-gray-400">Illness logged and tracked</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Vaccinations logged</p>
                  <h2 className="text-2xl font-semibold">250</h2>
                  <p className="text-xs text-gray-400">Animals vaccinated</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Expenses recorded</p>
                  <h2 className="text-2xl font-semibold">NGN 456,850</h2>
                  <p className="text-xs text-gray-400">Total value of expenses entered</p>
                </div>

                <div className="bg-white rounded-xl p-4 border border-gray-200">
                  <p className="text-sm text-gray-500">Income recorded</p>
                  <h2 className="text-2xl font-semibold">NGN 1,200,000</h2>
                  <p className="text-xs text-gray-400">Total value of income entered</p>
                </div>
              </div>
            )}

            {/* Financial Distribution Tab */}
            {activeTab === "finance" && (
                <div className="space-y-4">
                    {/* Chart 1 */}
                    <div className="bg-white rounded-xl p-4 border border-gray-200">
                        <h3 className="text-base font-semibold mb-4">Expense entry distribution</h3>
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            {/* Pie Chart */}
                            <div className="w-full md:w-1/2 flex justify-center">
                            <InventoryChart
                                type="pie"
                                data={[
                                { name: "Animal feeds", value: 64 },
                                { name: "Medicals", value: 36 },
                                ]}
                                series={[{ key: "value", label: "Percentage" }]}
                                height={250}
                                legend={false}
                            />
                            </div>

                            {/* Labels */}
                            <div className="flex flex-row gap-8 md:w-1/2">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-[3px] bg-[#0f766e] rounded-full"></div>
                                    <div>
                                    <p className="text-gray-700 font-medium">Animal feeds</p>
                                    <p className="text-lg font-semibold text-gray-800">64%</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-[3px] bg-[#6fb24c] rounded-full"></div>
                                    <div>
                                    <p className="text-gray-700 font-medium">Medicals</p>
                                    <p className="text-lg font-semibold text-gray-800">36%</p>
                                    </div>
                                </div>
                            </div>

                        </div>
                    </div>

                    {/* Chart 2 */}
                    <div className="bg-white rounded-xl p-4 border border-gray-200 relative">
                        <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                            Expense entry distribution
                        </h3>
                        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                            {/* Pie Chart */}
                            <div className="w-full md:w-1/2 flex justify-center">
                                <InventoryChart
                                    type="pie"
                                    data={[
                                    { name: "Animal feeds", value: 64 },
                                    { name: "Medicals", value: 36 },
                                    ]}
                                    series={[{ key: "value", label: "Percentage" }]}
                                    height={250}
                                    legend={false}
                                />
                            </div>

                            {/* Labels */}
                            <div className="flex flex-row gap-8 md:w-1/2">
                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-[3px] bg-[#0f766e] rounded-full"></div>
                                    <div>
                                        <p className="text-gray-700 font-medium">Animal feeds</p>
                                        <p className="text-lg font-semibold text-gray-800">64%</p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="h-8 w-[3px] bg-[#6fb24c] rounded-full"></div>
                                    <div>
                                        <p className="text-gray-700 font-medium">Medicals</p>
                                        <p className="text-lg font-semibold text-gray-800">36%</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                )}


                {/* Activity Timeline */}
                {activeTab === "activity" && (
                <div className="bg-white rounded-xl p-4 border border-gray-200">
                    <h3 className="text-base font-semibold mb-4">Recent activity</h3>
                    <div className="divide-y">
                    <div className="py-3 flex justify-between">
                        <p>Jun. 14, 2025 | 09:32 AM</p>
                        <p>Goat GT005 sick</p>
                        <p className="text-green-600 font-medium">Recorded</p>
                    </div>
                    <div className="py-3 flex justify-between">
                        <p>Jun. 14, 2025 | 09:32 AM</p>
                        <p>N50,000 Feed expense</p>
                        <p className="text-green-600 font-medium">Approved</p>
                    </div>
                    <div className="py-3 flex justify-between">
                        <p>Jun. 14, 2025 | 09:32 AM</p>
                        <p>Cow ATAF123 weight to 450kg</p>
                        <p className="text-green-600 font-medium">Updated</p>
                    </div>
                    </div>
                </div>
            )}

            {/* Inventory Management */}
            {activeTab === "inventory" && (
              <div className="bg-white rounded-xl p-4 border border-gray-200">
                <h3 className="text-base font-semibold mb-4">Inventory management contributions</h3>
                <div className="divide-y">
                  <div className="py-3 flex justify-between">
                    <p>Jun. 14, 2025 | 09:32 AM</p>
                    <p>Cow Feed (Sacks)</p>
                  </div>
                  <div className="py-3 flex justify-between">
                    <p>Jun. 14, 2025 | 09:32 AM</p>
                    <p>Antibiotic X (bottles)</p>
                  </div>
                  <div className="py-3 flex justify-between">
                    <p>Jun. 14, 2025 | 09:32 AM</p>
                    <p>Cow ATAF123 weight to 450kg</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default FarmTeamMemberDetail;
