import { Link } from "react-router-dom";
import logo from "../assets/setuplog-removebg-preview.png";
import profPic from "../assets/profile.png";
import { useStore } from "zustand";
import store from "../state/store";
import { LiaTimesSolid } from "react-icons/lia";
import { ChevronDown, MessageSquareMore, Tag } from "lucide-react";
import { useState } from "react";

const Linker = ({
  text,
  icon,
  path,
  route,
  hasDropdown = false,
  isDropdownOpen = false,
  onToggleDropdown = () => {},
}: {
  text: string;
  icon: any;
  path: string;
  route: string;
  hasDropdown?: boolean;
  isDropdownOpen?: boolean;
  onToggleDropdown?: () => void;
}) => {
  const isActive = path.includes(route);
  const pathName = window.location.pathname;
  
  if (hasDropdown) {
    return (
      <div className="link-container">
        <div
          className={`link text-13 ${isActive ? "active" : ""} cursor-pointer`}
          onClick={onToggleDropdown}
        >
          <div>{icon}</div>
          <div className="text">{text}</div>
          <div>
            {isDropdownOpen ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </div>
        {isDropdownOpen && (
          <div className="dropdown-menu ml-4 mt-1">
            {text === "Health" && (
              <>
                <Linker
                  path={pathName}
                  text="Overall health record"
                  route={`${route}/overall`}
                  icon={ <OverallHealthIcon /> }
                />
                <Linker
                  path={pathName}
                  text="Veterinary service"
                  route={`${route}/veterinary`}
                  icon={ <VeterinaryIcon /> }
                />              
              </>
            )}
            {text === "User management" && (
              <>
                <Linker
                  path={pathName}
                  text="Farm team members"
                  route={`${route}/team-members`}
                  icon={ <TeamMembersIcon /> }
                />
                <Linker
                  path={pathName}
                  text="General farm activity"
                  route={`${route}/farm-activity`}
                  icon={ <FarmActivityIcon  /> }
                />              
              </>
            )}
          </div>
        )}
      </div>
    );
  }
  return (
    <Link to={route}>
      <div className={`link text-13 ${path.includes(route) ? "active" : ""}`}>
        <div>{icon}</div>
        <div className="text">{text}</div>
      </div>
    </Link>
  );
};

export  const DashboardIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-layout-dashboard-icon lucide-layout-dashboard"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>
);


export const MessagesIcon = () => (
 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-send-icon lucide-send"><path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/></svg>
);

export const LivestockIcon = () => (
 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-users-icon lucide-users"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/></svg>
);

export const TasksIcon = () => (
 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-credit-card-icon lucide-credit-card"><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>
);

export const InventoryIcon = () => (
 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-chart-column-icon lucide-chart-column"><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>
);

export const ReportsIcon = () => (
 <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-clipboard-list-icon lucide-clipboard-list"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/></svg>
)

export const FinanceIcon = () => (
   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-history-icon lucide-history"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>
)
export const HealthIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-shield-check-icon lucide-shield-check"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
)

export const OverallHealthIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.5 1.25C4.05 1.25 1.25 4.05 1.25 7.5C1.25 10.95 4.05 13.75 7.5 13.75C10.95 13.75 13.75 10.95 13.75 7.5C13.75 4.05 10.95 1.25 7.5 1.25Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5.625 7.5H9.375" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.5 5.625V9.375" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
);

export const VeterinaryIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.25 5.625L8.125 2.5L5 5.625L8.125 8.75L11.25 5.625Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M8.125 8.75V13.75" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5.625 11.25H10.625" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
);

export const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-settings-icon lucide-settings"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/></svg>
)

export const HelpIcon = () => (
   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-settings-icon lucide-settings"><path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/></svg>
)

export const SettingsIcon = () => (
   <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" className="lucide lucide-shield-check-icon lucide-shield-check"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>
)

export const TeamMembersIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5 11.875V10.625C5 9.69674 5.36875 8.8065 6.02513 8.15013C6.6815 7.49375 7.57174 7.125 8.5 7.125H11.5C12.4283 7.125 13.3185 7.49375 13.9749 8.15013C14.6313 8.8065 15 9.69674 15 10.625V11.875" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 6.25C11.3807 6.25 12.5 5.13071 12.5 3.75C12.5 2.36929 11.3807 1.25 10 1.25C8.61929 1.25 7.5 2.36929 7.5 3.75C7.5 5.13071 8.61929 6.25 10 6.25Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M2.5 13.75V12.5C2.5 11.837 2.76339 11.2011 3.23223 10.7322C3.70107 10.2634 4.33696 10 5 10H6.25" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.375 6.25C5.75571 6.25 6.875 5.13071 6.875 3.75C6.875 2.36929 5.75571 1.25 4.375 1.25C2.99429 1.25 1.875 2.36929 1.875 3.75C1.875 5.13071 2.99429 6.25 4.375 6.25Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
);


export const FarmActivityIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.5 3.75H2.5C1.80964 3.75 1.25 4.30964 1.25 5V11.25C1.25 11.9404 1.80964 12.5 2.5 12.5H12.5C13.1904 12.5 13.75 11.9404 13.75 11.25V5C13.75 4.30964 13.1904 3.75 12.5 3.75Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M10 1.25V3.75" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5 1.25V3.75" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M1.25 6.25H13.75" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5.625 9.375H7.5V11.25H5.625V9.375Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
);


const Sidebar = () => {
  const pathName = window.location.pathname;
  const { openNav, setOpenNav } = useStore(store);
  const [healthDropdownOpen, setHealthDropdownOpen] = useState(false);
  const [userManagementDropdownOpen, setUserManagementDropdownOpen] = useState(false);

  const handleHealthToggle = () => {
    setHealthDropdownOpen(!healthDropdownOpen);
     // Close other dropdown when opening this one
    if (!healthDropdownOpen) {
      setUserManagementDropdownOpen(false);
    }
  }

  const handleUserManagementToggle = () => {
    setUserManagementDropdownOpen(!userManagementDropdownOpen);
    // Close other dropdown when opening this one
    if (!userManagementDropdownOpen) {
      setHealthDropdownOpen(false);
    }
  }

  return (
    <div className="sidebar-container border-r border-[#292B29] content-wrapper">
      <div
        className={`sidebar bg-[#050505] sm:bg-blueGradient px-3 py-4 h-screen fixed lg:relative top-0 w-screen sm:w-[15rem] lg:w-full duration-500 z-30 overflow-y-auto ${
          openNav ? "left-0" : "-left-[50rem] lg:left-0"
        }`}
      >
        <div className="flex justify-between items-center mb-4 sm:hidden">
          <div className="flex-start gap-4">
            <img src={profPic} alt="" className="w-10 h-10 rounded-md" />
            {/* <div className="text-13 font-semibold">Muhammad Bashir</div> */}
          </div>

          <LiaTimesSolid onClick={() => setOpenNav(false)} />
        </div>

        <img src={logo} alt="" className="w-50 mb-6 mx-auto hidden sm:block" />

        <Linker
          path={pathName}
          text="Dashboard"
          route="/"
          icon={ <DashboardIcon /> }
        />
        <Linker
          path={pathName}
          route="/user-management"
          text="User mgt"
          icon={ <LivestockIcon /> }
        />
        <Linker
          path={pathName}
          route="/push-notification"
          text="Push notification"
          icon={ <MessagesIcon /> }
        />
        <Linker
          path={pathName}
          route="/payout-request"
          text="Payout Request"
          icon={ <TasksIcon /> }
        />
        <Linker
          path={pathName}
          route="/strategy-insight"
          text="Strategy Insight"
          icon={<InventoryIcon />}
        />

        <img src="img/line.svg" alt="" className="my-2" />

        <Linker
          path={pathName}
          route="/strategy-log"
          text="Strategy Logs"
          icon={<ReportsIcon />}
        />

        <Linker
          path={pathName}
          route="/system-log"
          text="System Log"
          icon={ <FinanceIcon /> }
        />

        <img src="img/line.svg" alt="" className="my-2" />

        <Linker
          path={pathName}
          route="/admin-mgt"
          text="Admin mgt"
          icon={ <SettingsIcon /> }
        />

        {/* <Linker
          path={pathName}
          route="/health"
          text="Health"
          icon={ <HealthIcon />}
          hasDropdown={true}
          isDropdownOpen={healthDropdownOpen}
          onToggleDropdown={handleHealthToggle}
        /> */}

        {/* <Linker
          path={pathName}
          route="/user-management"
          text="User management"
          icon={ <UserIcon />}
          hasDropdown={true}
          isDropdownOpen={userManagementDropdownOpen}
          onToggleDropdown={handleUserManagementToggle}
        />
        <img src="img/line.svg" alt="" className="my-2" /> */}

        <Linker
          path={pathName}
          route="/admin-settings"
          text="Admin settings"
          icon={ <HelpIcon /> }
        />
        {/* <Linker
          path={pathName}
          route="/AccountSettings"
          text="Settings"
          icon={ <SettingsIcon /> }
        />

        <div className="sm:hidden">
          <img src="img/line.svg" alt="" className="my-2" />

          <div className="flex-between p-2 cursor-pointer text-13 my-1">
            <div>Help Canter</div>
          </div>

          <div
            className="text-redDanger font-semibold cursor-pointer  text-13 p-2 my-1"
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("userId");
              window.location.replace("/signin");
            }}
          >
            Sign Out
          </div>
        </div> */}
      </div>

      {openNav && (
        <div
          className="fixed w-screen h-screen bg-black/20 left-0 top-0 z-[2] lg:hidden"
          onClick={() => setOpenNav(false)}
        />
      )}
    </div>
  );
};

export default Sidebar;