import React from "react";
import { Shield, Settings, AlertTriangle } from "lucide-react";
import PageLayout from "../layout/PageLayout";

const Toggle = ({ enabled }: { enabled?: boolean }) => (
  <div
    className={`w-11 h-6 flex items-center rounded-full p-1 cursor-pointer transition ${
      enabled ? "bg-blue-500" : "bg-gray-600"
    }`}
  >
    <div
      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition ${
        enabled ? "translate-x-5" : ""
      }`}
    />
  </div>
);

const AdminSettingsPage = () => {
  return (
    <PageLayout>
    <div className="min-h-screen text-white p-10">
      <div className="flex justify-between items-start mb-10">
        <div>
          <h3 className="text-2xl font-semibold">System Configuration</h3>
          <p className="text-sm text-white mt-1">
            Manage global platform behaviors, security protocols, and administrative roles.
          </p>
        </div>

        <div className="flex gap-3">
          <button className="px-4 py-2 bg-[#1A1F2B] rounded-md text-sm border border-gray-700">
            Discard
          </button>
          <button className="px-4 py-2 bg-green-500 text-black rounded-md text-sm font-medium">
            Save Changes
          </button>
        </div>
      </div>

      <Section
        icon={<Settings size={18} />}
        title="Platform Control"
        description="Critical toggles affecting public-facing availability and core functionality."
      >
        <SettingRow
          title="Maintenance Mode"
          description="Immediately disables all frontend trading and dashboard access for standard users. Displays a 'Coming Back Soon' page."
        />
        <SettingRow
          title="New User Registration"
          description="When disabled, new signups are blocked. Existing users can still log in and use the platform."
          enabled
        />
        <SettingRow
          title="Public Strategy Listing"
          description="Allow unauthenticated visitors to browse the strategy performance directory."
          enabled
        />
      </Section>

      {/* ================= SECURITY CENTER ================= */}
      <Section
        icon={<Shield size={18} />}
        title="Security Center"
        description="Strengthen administrative access and protect sensitive operational data."
      >
        <div className="grid grid-cols-2 gap-6 mt-6">
          <InputBlock label="Admin Session Timeout (Minutes)" defaultValue="60" />
          <ToggleRow
            title="Force 2FA for Admins"
            description="All accounts with admin privileges must use hardware keys or TOTP."
            enabled
          />
          <InputBlock
            label="IP Access Whitelist (CIDR)"
            defaultValue="192.168.1.0/24, 10.0.0.0/8"
          />
          <ToggleRow
            title="Geo-Fencing"
            description="Restrict admin logins to specific approved geographic regions."
          />
        </div>
      </Section>

      <Section
        icon={<Shield size={18} />}
        title="Role Permissions Audit"
        description="A comparison of capabilities between existing administrative roles."
      >
        <div className="mt-6 overflow-hidden rounded-lg border border-gray-700">
          <table className="w-full text-sm">
            <thead className="bg-[#292B2980] border border-[#E2E2E1]/10 text-gray-400 text-xs uppercase">
              <tr>
                <th className="p-4 text-left">System Capability</th>
                <th className="p-4 text-center">Full Admin</th>
                <th className="p-4 text-center">Strategy Analyst</th>
                <th className="p-4 text-center">Support Staff</th>
              </tr>
            </thead>
            <tbody>
              {[
                "User Management (Delete/Ban)",
                "Payout Approval & Execution",
                "Strategy Log Modification",
                "System Config Access",
                "Marketing Push Notifications",
              ].map((item, i) => (
                <tr key={i} className="border-t border-gray-700">
                  <td className="p-4">{item}</td>
                  <td className="p-4 text-center">
                    <Badge label="Granted" />
                  </td>
                  <td className="p-4 text-center">
                    <Badge label={i === 2 ? "Granted" : "Denied"} />
                  </td>
                  <td className="p-4 text-center">
                    <Badge label="Denied" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between items-center p-4 bg-[#292B2980]  text-xs text-gray-400">
            <span>Permissions are currently hardcoded for system stability.</span>
            <button className="text-blue-400 hover:underline">Manage Roles</button>
          </div>
        </div>
      </Section>

      <Section
        icon={<Settings size={18} />}
        title="System Notifications"
        description="Configure how the system communicates with admins and users."
      >
        <ToggleRow
          title="Email Alerts for Large Payouts"
          description="Notify the Super Admin whenever a payout request exceeds $5,000."
          enabled
        />

        <div className="grid grid-cols-2 gap-6 mt-6">
          <InputBlock label="Alert Email Destination" defaultValue="admin-alerts@apextrade.io" />
          <InputBlock label="Slack Webhook URL" defaultValue="https://hooks.slack.com/services/..." />
        </div>
      </Section>

      <div className="mt-12 border border-red-500/40 bg-red-900/10 rounded-lg p-8 text-center">
        <div className="flex justify-center mb-3 text-red-400">
          <AlertTriangle />
        </div>
        <h3 className="text-red-400 font-semibold mb-2">Danger Zone</h3>
        <p className="text-sm text-gray-400 mb-6">
          Actions here are irreversible. Please ensure you have backed up current platform logs before performing any database wipes or log resets.
        </p>
        <div className="flex justify-center gap-4">
          <button className="px-4 py-2 border border-red-500 text-red-400 rounded-md text-sm">
            Reset System Config
          </button>
          <button className="px-4 py-2 border border-red-500 text-red-400 rounded-md text-sm">
            Wipe Strategy Logs
          </button>
        </div>
      </div>

    </div>
    </PageLayout>
  );
};

export default AdminSettingsPage;

const Section = ({ icon, title, description, children }: any) => (
  <div className="mb-12 border-b border-[#e2e2e1]/10">
    <div className="flex items-center gap-3 mb-2">
      <div className="text-green-400">{icon}</div>
      <h2 className="font-semibold">{title}</h2>
    </div>
    <p className="text-sm text-white">{description}</p>
    <div className="mt-6 bg-[#141414] border-b border-[#e2e2e1]/10 rounded-lg p-6">
      {children}
    </div>
  </div>
);

const SettingRow = ({ title, description, enabled }: any) => (
  <div className="flex justify-between items-start py-4  border-b border-[#E2E2E1]/10 last:border-none">
    <div>
      <p className="font-medium text-white">{title}</p>
      <p className="text-sm text-white">{description}</p>
    </div>
    <Toggle enabled={enabled} />
  </div>
);

const ToggleRow = ({ title, description, enabled }: any) => (
  <div className="flex justify-between items-start">
    <div>
      <p className="font-medium text-white">{title}</p>
      <p className="text-sm text-gray-400">{description}</p>
    </div>
    <Toggle enabled={enabled} />
  </div>
);

const InputBlock = ({ label, defaultValue }: any) => (
  <div>
    <p className="text-sm mb-2 text-gray-400">{label}</p>
    <input
      defaultValue={defaultValue}
      className="w-full bg-[#292B2980] border border-[#E2E2E1]/10 rounded-md px-3 py-2 text-sm"
    />
  </div>
);

const Badge = ({ label }: { label: string }) => (
  <span
    className={`px-3 py-1 text-xs rounded-full ${
      label === "Granted"
        ? "bg-green-500/10 text-green-400"
        : "bg-gray-600/20 text-gray-400"
    }`}
  >
    {label}
  </span>
);