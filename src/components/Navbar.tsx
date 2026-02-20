import { useStore } from "zustand";
import store from "../state/store";
import profilpic from '../assets/profile.png'
import { HiMenuAlt2, HiMenuAlt3 } from "react-icons/hi";
import Notifications from "./NavbarComponents/Notifications";
import {
  DashboardIcon,
  MessagesIcon,
  LivestockIcon,
  TasksIcon,
  InventoryIcon,
  ReportsIcon,
  FinanceIcon,
  HealthIcon,
  UserIcon,
  SettingsIcon,
  OverallHealthIcon,
  VeterinaryIcon,
  HelpIcon,
} from "./Sidebar"; 
import { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom"; 
import { ChevronRight, ChevronLeft } from "lucide-react"; 

interface Breadcrumb {
  path: string;
  name: string;
}

type PageInfo = {
  name: string;
  subpages: Record<string, string>;
};

type PageHierarchy = {
  [key: string]: string | PageInfo;
};


export default function Navbar() {
  const { setOpenNav, openNav, user } = useStore(store);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // Use React Router's hooks
  const location = useLocation();
  const navigate = useNavigate();
  const pathName = location.pathname;

  const pageHierarchy: PageHierarchy = {
    "/user-management": {
      name: "User Management",
      subpages: {
        "/user-management/addlivestock": "Add Livestock",
        "/user-management/:id/": "Livestock Details",
      }
    },
    "/tasks": {
      name: "Tasks",
      subpages: {
        "/tasks/addtask": "Add Task",
      }
    },
    "/chat": {
      name: "Messages",
      subpages: {
        "/chat": "Messages",
      }
    },
    "/inventory": {
      name: "Inventory",
      subpages: {
        "/inventory/addinventory": "Add Inventory",
        "/inventory/inventorymovement": "Inventory Movement",
        "/inventory/restockinventory": "Restock Inventory",
        "/inventory/:id": "Inventory Details",
      }
    },
    "/health": {
      name: "Health",
      subpages: {
        "/health/overall": "Overall Health Record",
        "/health/veterinary": "Veterinary Service",
      }
    },
    // "/user-management": {
    //   name: "User Management",
    //   subpages: {
    //     "/user-management/team-members": "Farm Team Members",
    //     "/user-management/team-members/:id": "Team Member Details",
    //     "/user-management/farm-activity": "General Farm Activity",
    //     "/user-management/team-members/roleandpermission": "Role & Permissions",
    //   }
    // },
    "/finance": {
      name: "Finance",
      subpages: {
        "/finance/log-transaction": "Log Transaction",
      }
    },
    "/dashboard": "Dashboard",
    "/reports": "Reports",
    "/AccountSettings": "Settings",
    "/help": "Help & Support",
  };


  const getPageName = (path: string): string => {
    if (path.match(/\/user-managementdetails\/.+\/profile/)) {
      return "Livestock Details";
    }
    if (path.match(/\/inventorydetails\/.+/)) {
      return "Inventory Details";
    }
    if (path.match(/\/team-members\/[^\/]+/)) {
      return "Team Member Details";
    }
   const hierarchyItem = pageHierarchy[path];
    if (hierarchyItem) {
      if (typeof hierarchyItem === "string") {
        return hierarchyItem;
      }
      return hierarchyItem.name;
    }
    
    // Check subpages
    for (const [mainRoute, info] of Object.entries(pageHierarchy)) {
      if (typeof info === "object" && "subpages" in info) {
        if (info.subpages[path]) {
          return info.subpages[path];
        }
        
        for (const [subRoutePattern, subPageName] of Object.entries(info.subpages)) {
          if (subRoutePattern.includes(":id")) {
            const pattern = subRoutePattern.replace(":id", "[^\/]+");
            if (new RegExp(pattern).test(path)) {
              return subPageName;
            }
          }
        }
      }
    }

    const segments = path.split("/").filter(segment => segment);
    return segments.length > 0 
      ? segments[segments.length - 1].replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase())
      : "Dashboard";
  };

const generateBreadcrumbs = (): Breadcrumb[] => {
  const segments = pathName.split("/").filter(segment => segment);
  const breadcrumbs: Breadcrumb[] = [];
  if (pathName == "/dashboard" && pathName !== "/dashboard") {
    breadcrumbs.push({ path: "/dashboard", name: "Dashboard" });
  }
  
  // If we're on dashboard, return just dashboard
  if (pathName === "/dashboard") {
    breadcrumbs.push({ path: "/dashboard", name: "Dashboard" });
    return breadcrumbs;
  }
  
  // Build breadcrumb trail for other pages
  let currentPath = "";
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i];
    currentPath += `/${segment}`;
    
    // Get page name using helper function
    let pageName = getPageName(currentPath);
    pageName = pageName.replace(/-/g, " ").replace(/\b\w/g, l => l.toUpperCase());
    
    // Don't add duplicate breadcrumbs
    if (!breadcrumbs.some(b => b.path === currentPath)) {
      breadcrumbs.push({ path: currentPath, name: pageName });
    }
  }
  
  return breadcrumbs;
};
  // Check if we should show back button
  const shouldShowBackButton = () => {
    if (pathName === "/dashboard") return false;
    
    const mainPages = ["/dashboard", "/reports", "/AccountSettings", "/help"];
    if (mainPages.includes(pathName)) return false;
    
    const segments = pathName.split("/").filter(segment => segment);
    return segments.length > 1;
  };

  const handleBack = () => {
    navigate(-1);
  };

  const breadcrumbs = generateBreadcrumbs();

  const navItems = {
    "/dashboard": { icon: <DashboardIcon />, text: "Dashboard" },
    "/chat": { icon: <MessagesIcon />, text: "Messages" },
    "/user-management": { icon: <LivestockIcon />, text: "Livestock" },
    "/tasks": { icon: <TasksIcon />, text: "Tasks" },
    "/inventory": { icon: <InventoryIcon />, text: "Inventory" },
    "/reports": { icon: <ReportsIcon />, text: "Reports" },
    "/finance": { icon: <FinanceIcon />, text: "Finance" },
    "/health": { icon: <HealthIcon />, text: "Health" },
    "/health/overall": { icon: <OverallHealthIcon />, text: "Overall health record" },
    "/health/veterinary": { icon: <VeterinaryIcon />, text: "Veterinary service" },
    // "/user-management": { icon: <UserIcon />, text: "User management" },
    "/help": { icon: <HelpIcon />, text: "Help & support" },
    "/AccountSettings": { icon: <SettingsIcon />, text: "Settings" },
  };


  const getCurrentIcon = () => {
    if (pathName in navItems) {
      return navItems[pathName as keyof typeof navItems].icon;
    }
    
    const segments = pathName.split("/").filter(segment => segment);
    if (segments.length > 0) {
      const parentRoute = `/${segments[0]}`;
      if (parentRoute in navItems) {
        return navItems[parentRoute as keyof typeof navItems].icon;
      }
    }
    

    return <DashboardIcon />;
  };

  const currentPageName = breadcrumbs.length > 0 ? breadcrumbs[breadcrumbs.length - 1].name : "Dashboard";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/';
    setShowDropdown(false);
  };

  return (
    <header className="navbar h-16 bg-[#050505] shadow-sm flex items-center justify-between px-6 border-b border-[#292B29]">
      <div className="flex items-center gap-2 w-1/2">
        {shouldShowBackButton() && (
          <button
            onClick={handleBack}
            className="flex items-center gap-1 text-gray-600 hover:text-gray-900 mr-2 p-1.5 rounded hover:bg-gray-100 transition-colors"
            title="Go back"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
        
        <div className="lg:block text-2xl text-[#E2E2E1]">
          {getCurrentIcon()}
        </div>
        
        <div className="flex items-center text-sm">
          {breadcrumbs.map((crumb, index) => (
            <div key={crumb.path} className="flex items-center">
              {index > 0 && <ChevronRight className="w-3 h-3 text-[#E2E2E1] mx-1" />}
              {index === breadcrumbs.length - 1 ? (
                <span className="font-semibold text-xl text-[#E2E2E1]">
                  {crumb.name}
                </span>
              ) : (
                <button
                  onClick={() => navigate(crumb.path)}
                  className="text-[#E2E2E1] hover:text-[#00F680] hover:underline transition-colors"
                >
                  {crumb.name}
                </button>
              )}
            </div>
          ))}
        </div>
        <div className="hidden flex-1 max-w-lg mx-4 lg:block">
          <div className="relative">
            <input
              type="text"
              placeholder="Search users, strategies, or logs..."
              className="text-white border border-[#292B29] bg-[#292B29] pl-10 pr-4 py-2 rounded-lg w-full text-sm focus:outline-none focus:border-[#00f680] placeholder-[#A19FA0]"
            />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-[#A19FA0]"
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
      </div>
      <div className="flex items-end gap-4 ml-auto">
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
        
        <div className="gap-4 border-r border-gray-600 pr-4 ">
          <Notifications />
        </div>
        
        <div>
          <div className="flex-row pl-4">
            <h3 className="font-bold text-md">Admin name</h3>
            <p className="">Super Admin</p>
          </div>
        </div>
        <div className="relative" ref={dropdownRef}>
          <div 
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <img
              src={profilpic}
              alt="Profile"
              className="w-10 h-10 rounded-full"
            />
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-4 w-4 text-gray-500 transition-transform ${showDropdown ? 'rotate-180' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
              <div className="text-[#1D4D4F]">
                <a
                  href="/help"
                  className="block px-4 py-2 text-sm text-[#1D4D4F] !important hover:bg-gray-100"
                  onClick={() => setShowDropdown(false)}
                >
                  Help & Support
                </a>
              </div>
              
              <a
                href="/AccountSettings"
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => setShowDropdown(false)}
              >
                Settings
              </a>
              
              <div className="border-t border-gray-100">
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                >
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-4 w-4" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" 
                    />
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
