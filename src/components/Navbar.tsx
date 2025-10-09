import { useStore } from "zustand";
import store from "../state/store";
import profilpic from '../assets/profile.png'
import { HiMenuAlt2, HiMenuAlt3 } from "react-icons/hi";
import Notifications from "./NavbarComponents/Notifications";
import {
  DashboardIcon,
  LivestockIcon,
  TasksIcon,
  InventoryIcon,
  ReportsIcon,
  FinanceIcon,
  HealthIcon,
  UserIcon,
  HelpIcon,
  SettingsIcon,
  OverallHealthIcon,
  VeterinaryIcon,
} from "./Sidebar"; 

export default function Navbar() {
  const { setOpenNav, openNav } = useStore(store);
  const pathName = window.location.pathname;

  // Define a mapping of routes to their corresponding icons and text
  const navItems = {
    "/dashboard": { icon: <DashboardIcon />, text: "Dashboard" },
    "/livestock": { icon: <LivestockIcon />, text: "Livestock" },
    "/tasks": { icon: <TasksIcon />, text: "Tasks" },
    "/inventory": { icon: <InventoryIcon />, text: "Inventory" },
    "/reports": { icon: <ReportsIcon />, text: "Reports" },
    "/finance": { icon: <FinanceIcon />, text: "Finance" },
    "/health": { icon: <HealthIcon />, text: "Health" },
    "/health/overall": { icon: <OverallHealthIcon />, text: "Overall health record" },
    "/health/veterinary": { icon: <VeterinaryIcon />, text: "Veterinary service" },
    "/user-management": { icon: <UserIcon />, text: "User management" },
    "/help": { icon: <HelpIcon />, text: "Help & support" },
    "/AccountSettings": { icon: <SettingsIcon />, text: "Settings" },
  };

  // Find the current active item based on the pathname
  let activeItem = { icon: <DashboardIcon />, text: "Dashboard" };
  if (pathName in navItems) {
    activeItem = navItems[pathName as keyof typeof navItems];
  } else {
    const pathSegments = pathName.split("/").filter(segment => segment);
    if (pathSegments[0] === 'health') {
      if (pathSegments[1] === 'overall') {
        activeItem = navItems["/health/overall"];
      } else if (pathSegments[1] === 'veterinary') {
        activeItem = navItems["/health/veterinary"];
      } else {
        activeItem = navItems["/health"];
      } 
    } else {
      const mainRoute = `/${pathSegments[0]}`;
      if (mainRoute in navItems) {
        activeItem = navItems[mainRoute as keyof typeof navItems];
      }
    }
  }

  return (
    <header className="navbar h-16 bg-white shadow-sm flex items-center justify-between px-6 border-b border-gray-200">
      {/* left side */}
      <div className="flex items-center gap-2 w-1/2">
        <div className="lg:block text-2xl text-gray-700">
          {activeItem.icon}
        </div>
        <div className="font-semibold text-lg text-gray-800">
          {activeItem.text}
        </div>
      </div>

      {/* Right Side */}
      <div className="flex items-center gap-4 w-1/2">
        {/* Mobile menu toggle */}
              {/* Search Bar */}
      <div className="hidden flex-1 max-w-lg mx-4 lg:block">
        <div className="relative">
          <input
            type="text"
            placeholder="Search activity"
            className="border border-gray-300 bg-[#f1f1f1] pl-10 pr-4 py-2 rounded-lg w-full text-sm focus:outline-none focus:border-blue-500"
          />
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>
        <div className="lg:hidden cursor-pointer">
          {openNav ? (
            <div
              className="w-12 h-12 text-black bg-gray-100 flex items-center justify-center rounded-md"
              onClick={() => setOpenNav(false)}
            >
              <HiMenuAlt3 className="text-3xl" />
            </div>
          ) : (
            <div
              className="w-12 h-12 text-black bg-[#F1F1F1] flex items-center justify-center rounded-md"
              onClick={() => setOpenNav(true)}
            >
              <HiMenuAlt2 className="text-3xl" />
            </div>
          )}
        </div>
        
        <div className="">
          <Notifications />
        </div>
        
        <img
          src={profilpic}
          alt="Profile"
          className="w-10 h-10 rounded-full cursor-pointer"
        />
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 text-gray-500 cursor-pointer"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </header>
  );
}