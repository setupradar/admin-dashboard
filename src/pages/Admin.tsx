// AdminPage.tsx
import React, { useState } from "react";
import { FaUser } from "react-icons/fa";
import PageLayout from "../layout/PageLayout";

type Admin = {
  name: string;
  email: string;
  role: "Super Admin" | "Editor" | "Read-only";
  lastActive: string;
  status: "Active" | "Disabled";
};

const initialAdmins: Admin[] = [
  { name: "Alex Vance", email: "alex.v@apextrade.com", role: "Super Admin", lastActive: "2 mins ago", status: "Active" },
  { name: "Sarah Connor", email: "s.connor@apextrade.com", role: "Editor", lastActive: "1 hour ago", status: "Active" },
  { name: "Marcus Wright", email: "m.wright@apextrade.com", role: "Read-only", lastActive: "3 days ago", status: "Disabled" },
  { name: "Kyle Reese", email: "k.reese@apextrade.com", role: "Editor", lastActive: "5 mins ago", status: "Active" },
  { name: "Elena Fisher", email: "e.fisher@apextrade.com", role: "Super Admin", lastActive: "12 mins ago", status: "Active" },
];

const AdminPage: React.FC = () => {
  const [admins, setAdmins] = useState<Admin[]>(initialAdmins);
  // const [isModalOpen, setIsModalOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [newAdmin, setNewAdmin] = useState({
    name: "",
    email: "",
    role: "Editor",
    permissions: {
      viewDashboard: true,
      manageUsers: true,
      approvePayouts: false,
      editStrategies: false,
      systemLogs: true,
    },
  });

  const handleCreateAdmin = () => {
    setAdmins([
      ...admins,
      {
        name: newAdmin.name,
        email: newAdmin.email,
        role: newAdmin.role as Admin["role"],
        lastActive: "Just now",
        status: "Active",
      },
    ]);
    setOpenModal(false);
    setNewAdmin({
      name: "",
      email: "",
      role: "Editor",
      permissions: {
        viewDashboard: true,
        manageUsers: true,
        approvePayouts: false,
        editStrategies: false,
        systemLogs: true,
      },
    });
  };

  return (
    <PageLayout>
      <div className="p-6 min-h-screen text-white">
        <div className="flex gap-4 mb-6">
          <div className="bg-[#141414] border border-[#E2E2E1]/10 p-4 rounded-lg flex-1">
            <div className="text-gray-400">Total Admins</div>
            <div className="text-2xl font-bold">{admins.length}</div>
          </div>
          <div className="bg-[#141414] border border-[#E2E2E1]/10 p-4 rounded-lg flex-1">
            <div className="text-gray-400">Active Sessions</div>
            <div className="text-2xl font-bold">{5}</div>
          </div>
          <div className="bg-[#141414] border border-[#E2E2E1]/10 p-4 rounded-lg flex-1">
            <div className="text-gray-400">Pending Invites</div>
            <div className="text-2xl font-bold">{2}</div>
          </div>
          <button
            className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg"
             onClick={() => setOpenModal(true)}
          >
            Create Admin
          </button>
        </div>

        {openModal && (
          <CreateAdminModal
            onClose={() => setOpenModal(false)}
            onCreate={(data) => {
              console.log(data);
              setOpenModal(false);
            }}
          />
        )}
        {/* Administrator Directory Table */}
        <div className="bg-[#141414] border border-[#E2E2E1]/10 rounded-lg p-4">
          <div className="mb-4 flex justify-between items-center">
            <h2 className="font-bold text-lg">Administrator Directory ({admins.length} Total)</h2>
            <input
              type="text"
              placeholder="Filter admins..."
              className="px-3 py-1 rounded bg-[#141414] border border-[#E2E2E1]/10 text-white placeholder-white"
            />
          </div>
          <table className="w-full text-left">
            <thead className="text-gray-400 text-sm border-b border-gray-700">
              <tr>
                <th className="py-2">Administrator</th>
                <th>Role</th>
                <th>Last Active</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) => (
                <tr key={admin.email} className="border-b border-gray-700">
                  <td className="py-2 flex items-center gap-2">
                    <FaUser className="text-gray-400" />
                    <div>
                      <div>{admin.name}</div>
                      <div className="text-gray-500 text-sm">{admin.email}</div>
                    </div>
                  </td>
                  <td>{admin.role}</td>
                  <td>{admin.lastActive}</td>
                  <td>
                    <span
                      className={`px-2 py-1 rounded-full text-sm ${
                        admin.status === "Active" ? "bg-green-600" : "bg-red-600"
                      }`}
                    >
                      {admin.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageLayout>
  );
};

export default AdminPage;




import { X } from "lucide-react";

interface Props {
  onClose: () => void;
  onCreate: (data: any) => void;
}

export const CreateAdminModal: React.FC<Props> = ({ onClose, onCreate }) => {
  const [selectedRole, setSelectedRole] = useState("Editor");

  const [permissions, setPermissions] = useState({
    dashboard: true,
    manageUsers: true,
    approvePayouts: false,
    editStrategies: false,
    systemLogs: true,
  });

  const togglePermission = (key: string) => {
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev],
    }));
  };

  return (
    <PageLayout>
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[#111827] w-[820px] rounded-xl shadow-2xl border border-gray-700">
        
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-700">
          <div className="flex items-center gap-3">
            <div className="bg-green-500/20 p-2 rounded-full">
              <div className="w-5 h-5 bg-green-500 rounded-full" />
            </div>
            <div>
              <h2 className="text-white font-semibold text-lg">
                Create New Admin
              </h2>
              <p className="text-gray-400 text-sm">
                Configure team member access and granular permissions.
              </p>
            </div>
          </div>

          <button onClick={onClose}>
            <X className="text-gray-400 hover:text-white" />
          </button>
        </div>

        {/* Body */}
        <div className="grid grid-cols-2 gap-10 p-6">
          
          {/* LEFT SIDE */}
          <div>
            <h3 className="text-gray-400 text-xs tracking-widest mb-4">
              IDENTITY DETAILS
            </h3>

            <div className="space-y-4">
              <div>
                <label className="text-gray-400 text-sm">Full Name</label>
                <input
                  type="text"
                  placeholder="Enter name..."
                  className="w-full mt-1 bg-[#1F2937] border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <div>
                <label className="text-gray-400 text-sm">
                  Email Address
                </label>
                <input
                  type="email"
                  defaultValue="admin@apextrade.com"
                  className="w-full mt-1 bg-[#1F2937] border border-gray-600 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
            </div>

            {/* Role Selection */}
            <div className="mt-6">
              <label className="text-gray-400 text-sm">Initial Role</label>

              <div className="space-y-3 mt-2">
                {["Super Admin", "Editor", "Read-only"].map((role) => (
                  <div
                    key={role}
                    onClick={() => setSelectedRole(role)}
                    className={`cursor-pointer border rounded-lg px-4 py-3 flex justify-between items-center ${
                      selectedRole === role
                        ? "border-green-500 bg-green-500/10"
                        : "border-gray-600 bg-[#1F2937]"
                    }`}
                  >
                    <span className="text-white">{role}</span>
                    {selectedRole === role && (
                      <div className="w-4 h-4 bg-green-500 rounded-full" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT SIDE */}
          <div>
            <h3 className="text-gray-400 text-xs tracking-widest mb-4">
              GRANULAR PERMISSIONS
            </h3>

            <div className="space-y-5">
              {[
                {
                  key: "dashboard",
                  title: "View Dashboard Analytics",
                  desc: "Access to overview and insights.",
                },
                {
                  key: "manageUsers",
                  title: "Manage User Accounts",
                  desc: "Can delete or upgrade users.",
                },
                {
                  key: "approvePayouts",
                  title: "Approve Payouts",
                  desc: "Financial transaction authority.",
                },
                {
                  key: "editStrategies",
                  title: "Edit Strategies",
                  desc: "Modify system trading logic.",
                },
                {
                  key: "systemLogs",
                  title: "System Logs Access",
                  desc: "View administrative audit trail.",
                },
              ].map((perm) => (
                <div
                  key={perm.key}
                  className="flex justify-between items-center"
                >
                  <div>
                    <p className="text-white text-sm font-medium">
                      {perm.title}
                    </p>
                    <p className="text-gray-500 text-xs">
                      {perm.desc}
                    </p>
                  </div>

                  {/* Toggle Switch */}
                  <button
                    onClick={() => togglePermission(perm.key)}
                    className={`w-11 h-6 flex items-center rounded-full p-1 transition ${
                      permissions[
                        perm.key as keyof typeof permissions
                      ]
                        ? "bg-green-500"
                        : "bg-gray-600"
                    }`}
                  >
                    <div
                      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
                        permissions[
                          perm.key as keyof typeof permissions
                        ]
                          ? "translate-x-5"
                          : ""
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center px-6 py-4 border-t border-gray-700">
          <p className="text-gray-500 text-xs">
            Security protocols will be updated instantly.
          </p>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-[#1F2937] border border-gray-600 text-gray-300 rounded-lg hover:bg-gray-700"
            >
              Cancel
            </button>

            <button
              onClick={() => onCreate({ selectedRole, permissions })}
              className="px-5 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 font-medium"
            >
              Confirm & Create
            </button>
          </div>
        </div>
      </div>
    </div>
    </PageLayout>
  );
};

// export default CreateAdminModal;