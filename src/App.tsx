import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import SignIn from "./pages/onboarding/SignIn";
import AccountSecurity from "./components/AuthComponent/AccountSecurity";
import SignUp from "./pages/onboarding/SignUp";
import Dashboard from "./pages/Dashboard";
import AddTask from "./components/TasksComponent/AddTask";
import AddNewInventoryItem from "./components/InventoryComponent/AddInventory";
import InventoryMovement from "./components/InventoryComponent/InventoryMovement";
import RestockInventory from "./components/InventoryComponent/RestockInventory";
import InventoryDetails from "./components/InventoryComponent/InventoryDetail";

import OverallHealthRecord from "./pages/OverallHealthRecord";
import VetService from "./pages/VetService";
import FarmTeamMember from "./pages/FarmMember";
import ManageFarmTeam from "./components/UserManagementComponent/TeamRoleAndPermissions";
import FarmActivity from "./pages/FarmActivity";
import FarmTeamMemberDetail from "./components/UserManagementComponent/FarmTeamMemberDetail";
import HelpSupport from "./pages/AdminSettings";
import LogTransaction from "./components/FinanceComponents/LogTransaction";
import ErrorBoundary from "./components/ErrorBoundary";
import UserManagementPage from "./pages/UserManagement";
import PushNotificationPage from "./pages/PushNotification";
import PayoutRequestPage from "./pages/PayoutRequest";
import StrategyInsightPage from "./pages/StrategyInsight";
import StrategyLogsPage from "./pages/StrategyLogs";
import SystemLogPage from "./pages/SystemLog";
import AdminPage from "./pages/Admin";
import AdminSettingsPage from "./pages/AdminSettings";




function App() {
  return (
    <Router>
      <div>
        <ToastContainer />
      </div>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Dashboard />} />
        <Route path="/AccountSecurity" element={<AccountSecurity />} />
        <Route path="/Signup" element={<SignUp />} />
        
        {/* Protected routes - Each page will handle its own layout */}
        {/* <Route path="/dashboard" element={<Dashboard />} /> */}
        <Route path="/user-management" element={<UserManagementPage />} />
        {/* <Route path="/user-management/addlivestock" element={<AddLivestock />} />
        <Route path="/user-management/:slug" element={<LivestockDetails />} /> */}
        <Route path="/payout-request" element={<PayoutRequestPage />} />
        <Route path="/tasks/addtask" element={<AddTask />} />
        <Route path="/strategy-insight" element={<StrategyInsightPage />} />
        <Route path="/inventory/addinventory" element={<AddNewInventoryItem />} />
        <Route path="/inventory/inventorymovement" element={<InventoryMovement />} />
        <Route path="/inventory/restockinventory" element={<RestockInventory />} />
        <Route path="/inventory/:slug" element={<InventoryDetails />} />
        <Route path="/strategy-log" element={<StrategyLogsPage />} />
        <Route path="/system-log" element={<SystemLogPage />} />
        <Route path="/finance/log-transaction" element={<LogTransaction />} />
        <Route path="/health/overall" element={<OverallHealthRecord />} />
        <Route path="/health/veterinary" element={<VetService onSelectVet={() => {}} />} />
        <Route path="/user-management/team-members" element={<FarmTeamMember />} />
        <Route path="/user-management/team-members/:id" element={<FarmTeamMemberDetail />} />
        <Route path="/user-management/farm-activity" element={<FarmActivity />} />
        <Route path="/user-management/team-members/roleandpermission" element={<ManageFarmTeam />} />
        <Route path="/admin-mgt" element={<AdminPage />} />
        <Route path="/admin-settings" element={<AdminSettingsPage />} />
        <Route path="/push-notification" element={<PushNotificationPage />} />
        {/* <Route path="/chat" element={
          <ErrorBoundary>
          <MessagesPage />
          </ErrorBoundary>} /> */}
      </Routes>
    </Router>
  );
}

export default App;
