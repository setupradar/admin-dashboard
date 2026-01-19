import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import SignIn from "./pages/onboarding/SignIn";
import AccountSecurity from "./components/AuthComponent/AccountSecurity";
import SignUp from "./pages/onboarding/SignUp";
import Dashboard from "./pages/Dashboard";
import Livestock from "./pages/Livestock";
import AddLivestock from "./components/LivestockComponent/AddLivestock";
import LivestockDetails from "./components/LivestockComponent/LivestockDetails";
import TaskManagement from "./pages/Tasks";
import AddTask from "./components/TasksComponent/AddTask";
import Inventory from "./pages/Inventory";
import AddNewInventoryItem from "./components/InventoryComponent/AddInventory";
import InventoryMovement from "./components/InventoryComponent/InventoryMovement";
import RestockInventory from "./components/InventoryComponent/RestockInventory";
import InventoryDetails from "./components/InventoryComponent/InventoryDetail";
import Report from "./pages/Report";
import Finance from "./pages/Finance";
import OverallHealthRecord from "./pages/OverallHealthRecord";
import VetService from "./pages/VetService";
import FarmTeamMember from "./pages/FarmMember";
import ManageFarmTeam from "./components/UserManagementComponent/TeamRoleAndPermissions";
import FarmActivity from "./pages/FarmActivity";
import FarmTeamMemberDetail from "./components/UserManagementComponent/FarmTeamMemberDetail";
import AccountSettings from "./pages/AccountSettings";
import HelpSupport from "./pages/Help";

// Create a wrapper component for pages that need navbar/sidebar
// const WithLayout = ({ children }: { children: React.ReactNode }) => {
//   return (
//     <div className="flex h-screen">
//       {children}
//     </div>
//   );
// };

function App() {
  return (
    <Router>
      <div>
        <ToastContainer />
      </div>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<SignIn />} />
        <Route path="/AccountSecurity" element={<AccountSecurity />} />
        <Route path="/Signup" element={<SignUp />} />
        
        {/* Protected routes - Each page will handle its own layout */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/livestock" element={<Livestock />} />
        <Route path="/livestock/addlivestock" element={<AddLivestock />} />
        <Route path="/livestock/:id/" element={<LivestockDetails />} />
        <Route path="/tasks" element={<TaskManagement />} />
        <Route path="/tasks/addtask" element={<AddTask />} />
        <Route path="/inventory" element={<Inventory />} />
        <Route path="/inventory/addinventory" element={<AddNewInventoryItem />} />
        <Route path="/inventory/inventorymovement" element={<InventoryMovement />} />
        <Route path="/inventory/restockinventory" element={<RestockInventory />} />
        <Route path="/inventory/:id" element={<InventoryDetails />} />
        <Route path="/reports" element={<Report />} />
        <Route path="/finance" element={<Finance />} />
        <Route path="/health/overall" element={<OverallHealthRecord />} />
        <Route path="/health/veterinary" element={<VetService />} />
        <Route path="/user-management/team-members" element={<FarmTeamMember />} />
        <Route path="/user-management/team-members/:id" element={<FarmTeamMemberDetail />} />
        <Route path="/user-management/farm-activity" element={<FarmActivity />} />
        <Route path="/user-management/team-members/roleandpermission" element={<ManageFarmTeam />} />
        <Route path="/AccountSettings" element={<AccountSettings />} />
        <Route path="/help" element={<HelpSupport />} />
      </Routes>
    </Router>
  );
}

export default App;



// import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
// // import Loader from './components/Loader';
// // import { lazy, Suspense } from 'react';
// import { ToastContainer } from "react-toastify";
// import SignIn from "./pages/onboarding/SignIn";
// // import EmailComponent from "./components/AuthComponent/EmailPackage";
// import AccountSecurity from "./components/AuthComponent/AccountSecurity";
// import SignUp from "./pages/onboarding/SignUp";
// import Dashboard from "./pages/Dashboard";
// import Livestock from "./pages/Livestock";
// import AddLivestock from "./components/LivestockComponent/AddLivestock";
// import LivestockDetails from "./components/LivestockComponent/LivestockDetails";
// import TaskManagement from "./pages/Tasks";
// import AddTask from "./components/TasksComponent/AddTask";

// import Inventory from "./pages/Inventory";
// import AddNewInventoryItem from "./components/InventoryComponent/AddInventory";
// import InventoryMovement from "./components/InventoryComponent/InventoryMovement";
// import RestockInventory from "./components/InventoryComponent/RestockInventory";
// import InventoryDetails from "./components/InventoryComponent/InventoryDetail";
// import Report from "./pages/Report";
// import Finance from "./pages/Finance";
// import OverallHealthRecord from "./pages/OverallHealthRecord";
// import VetService from "./pages/VetService";
// import FarmTeamMember from "./pages/FarmMember";
// import ManageFarmTeam from "./components/UserManagementComponent/TeamRoleAndPermissions";
// import FarmActivity from "./pages/FarmActivity";
// import FarmTeamMemberDetail from "./components/UserManagementComponent/FarmTeamMemberDetail";
// import AccountSettings from "./pages/AccountSettings";
// import HelpSupport from "./pages/Help";
// // import LogTransaction from "./components/FinanceComponents/LogTransaction";



// function App() {

//   return (
//     <Router>
//       <div>
//         <ToastContainer />
//       </div>
//       <Routes>
//         {/* <Route path="/" element={<EmailComponent />} /> */}
//         <Route path="/AccountSecurity" element={<AccountSecurity />} />
//         <Route path="/Signup" element={<SignUp />} />
//         {/* <Route path="/SignIn" element={<SignIn />} /> */}
//         <Route path="/" element={<SignIn />} />

//         {/* USERS PAGE */}
//         <Route path="/dashboard" element={<Dashboard />} />
//         <Route path="/livestock" element={<Livestock />} />
//         <Route path="/livestock/addlivestock" element={<AddLivestock />} />
//         <Route path="/livestock/livestockdetails/:id/profile" element={<LivestockDetails />} />
//         <Route path="/tasks" element={<TaskManagement />} />
//         <Route path="/tasks/addtask" element={<AddTask />} />
//         <Route path="/inventory" element={<Inventory />} />
//         <Route path="/inventory/addinventory" element={<AddNewInventoryItem />} />
//         <Route path="/inventory/inventorymovement" element={<InventoryMovement />} />
//         <Route path="/inventory/restockinventory" element={<RestockInventory />} />
//         <Route path="/inventory/inventorydetails/:id" element={<InventoryDetails />} />
//         <Route path="/reports" element={<Report />} />
//         <Route path="/finance" element={<Finance />} />
//         {/* <Route path="/finance/log-transaction" element={<LogTransaction />} /> */}
//         <Route path="/health/overall" element={<OverallHealthRecord />} />
//         <Route path="/health/veterinary" element={<VetService />} />
//         <Route path="/user-management/team-members" element={<FarmTeamMember />} />
//         <Route path="/user-management/team-members/:id" element={<FarmTeamMemberDetail />} />
//         <Route path="/user-management/farm-activity" element={<FarmActivity />} />
//         <Route path="/user-management/team-members/roleandpermission" element={<ManageFarmTeam />} />
//         <Route path="/AccountSettings" element={<AccountSettings />} />
//         <Route path="/help" element={<HelpSupport />} />

//       </Routes>
//     </Router>

//   )
// }

// export default App
