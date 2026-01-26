import { Link } from "react-router-dom";
import logo from "../assets/logo_inner.png";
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
  <svg width="15" height="15" viewBox="0 0 15 15" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.8375 1.25H4.95C5.83125 1.25 6.5375 1.96875 6.5375 2.85063V4.98125C6.5375 5.86875 5.83125 6.58125 4.95 6.58125H2.8375C1.9625 6.58125 1.25 5.86875 1.25 4.98125V2.85063C1.25 1.96875 1.9625 1.25 2.8375 1.25ZM2.8375 8.41856H4.95C5.83125 8.41856 6.5375 9.13169 6.5375 10.0192V12.1498C6.5375 13.0311 5.83125 13.7498 4.95 13.7498H2.8375C1.9625 13.7498 1.25 13.0311 1.25 12.1498V10.0192C1.25 9.13169 1.9625 8.41856 2.8375 8.41856ZM12.1626 1.25H10.0501C9.16881 1.25 8.46256 1.96875 8.46256 2.85063V4.98125C8.46256 5.86875 9.16881 6.58125 10.0501 6.58125H12.1626C13.0376 6.58125 13.7501 5.86875 13.7501 4.98125V2.85063C13.7501 1.96875 13.0376 1.25 12.1626 1.25ZM10.0501 8.41856H12.1626C13.0376 8.41856 13.7501 9.13169 13.7501 10.0192V12.1498C13.7501 13.0311 13.0376 13.7498 12.1626 13.7498H10.0501C9.16881 13.7498 8.46256 13.0311 8.46256 12.1498V10.0192C8.46256 9.13169 9.16881 8.41856 10.0501 8.41856Z" />
  </svg>
);


export const MessagesIcon = () => (
 <MessageSquareMore className="w-4 h-4 text-black" />
);

export const LivestockIcon = () => (
  <Tag className="w-4 h-4 text-black" />
);

export const TasksIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.25 2.8125H3.75C3.21957 2.8125 2.71191 3.02433 2.33969 3.39655C1.96746 3.76877 1.75563 4.27644 1.75563 4.80687V12.1875C1.75563 12.7179 1.96746 13.2256 2.33969 13.5978C2.71191 13.97 3.21957 14.1819 3.75 14.1819H11.25C11.7804 14.1819 12.2881 13.97 12.6603 13.5978C13.0325 13.2256 13.2444 12.7179 13.2444 12.1875V4.80687C13.2444 4.27644 13.0325 3.76877 12.6603 3.39655C12.2881 3.02433 11.7804 2.8125 11.25 2.8125Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M4.375 1.5625H10.625" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5.625 7.5H9.375" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M5.625 9.375H9.375" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
);

export const InventoryIcon = () => (
  <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1.25 3.75L7.5 7.5L13.75 3.75" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M1.25 11.25V5.25L7.5 9L13.75 5.25V11.25L7.5 15L1.25 11.25Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
);

export const ReportsIcon = () => (
 <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M13.75 1.25V13.75H1.25" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M3.75 11.25V6.25" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M7.5 11.25V3.75" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M11.25 11.25V8.75" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>
)

export const FinanceIcon = () => (
   <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7.5 1.25C4.05 1.25 1.25 4.05 1.25 7.5C1.25 10.95 4.05 13.75 7.5 13.75C10.95 13.75 13.75 10.95 13.75 7.5C13.75 4.05 10.95 1.25 7.5 1.25Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M5 5.625H8.75C9.3025 5.625 9.75 6.0725 9.75 6.625C9.75 7.1775 9.3025 7.625 8.75 7.625H6.25C5.6975 7.625 5.25 8.0725 5.25 8.625C5.25 9.1775 5.6975 9.625 6.25 9.625H10" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.5 4.375V10.625" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
)
export const HealthIcon = () => (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7.5 1.25C4.05 1.25 1.25 4.05 1.25 7.5C1.25 10.95 4.05 13.75 7.5 13.75C10.95 13.75 13.75 10.95 13.75 7.5C13.75 4.05 10.95 1.25 7.5 1.25Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.5 4.375V10.625" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M4.375 7.5H10.625" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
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
   <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7.5 1.875C8.53553 1.875 9.375 2.71447 9.375 3.75C9.375 4.78553 8.53553 5.625 7.5 5.625C6.46447 5.625 5.625 4.78553 5.625 3.75C5.625 2.71447 6.46447 1.875 7.5 1.875Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M12.5 11.875C12.5 9.3625 9.375 8.75 7.5 8.75C5.625 8.75 2.5 9.3625 2.5 11.875" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
)

export const HelpIcon = () => (
   <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7.5 1.25C4.05 1.25 1.25 4.05 1.25 7.5C1.25 10.95 4.05 13.75 7.5 13.75C10.95 13.75 13.75 10.95 13.75 7.5C13.75 4.05 10.95 1.25 7.5 1.25Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.5 10.625V10.625" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M6.25 6.875C6.25 6.19404 6.80404 5.625 7.5 5.625C8.19596 5.625 8.75 6.19404 8.75 6.875C8.75 7.55596 8.19596 8.125 7.5 8.125C6.80404 8.125 6.25 7.55596 6.25 6.875Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
)

export const SettingsIcon = () => (
   <svg width="15" height="15" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7.5 1.25C4.05 1.25 1.25 4.05 1.25 7.5C1.25 10.95 4.05 13.75 7.5 13.75C10.95 13.75 13.75 10.95 13.75 7.5C13.75 4.05 10.95 1.25 7.5 1.25Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.5 1.25V3.125M11.25 3.75L9.625 5.375M13.75 7.5H11.875M11.25 11.25L9.625 9.625M7.5 13.75V11.875M3.75 11.25L5.375 9.625M1.25 7.5H3.125M3.75 3.75L5.375 5.375" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M7.5 9.375C8.53553 9.375 9.375 8.53553 9.375 7.5C9.375 6.46447 8.53553 5.625 7.5 5.625C6.46447 5.625 5.625 6.46447 5.625 7.5C5.625 8.53553 6.46447 9.375 7.5 9.375Z" stroke="#7B838C" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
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
    <div className="sidebar-container border-r border-gray-200 content-wrapper">
      <div
        className={`sidebar bg-white sm:bg-blueGradient px-3 py-4 h-screen fixed lg:relative top-0 w-screen sm:w-[15rem] lg:w-full duration-500 z-30 overflow-y-auto ${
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
          route="/dashboard"
          icon={ <DashboardIcon /> }
        />
        <Linker
          path={pathName}
          route="/livestock"
          text="Livestock"
          icon={ <LivestockIcon /> }
        />
        <Linker
          path={pathName}
          route="/chat"
          text="Message"
          icon={ <MessagesIcon /> }
        />
        <Linker
          path={pathName}
          route="/tasks"
          text="Tasks"
          icon={ <TasksIcon /> }
        />
        <Linker
          path={pathName}
          route="/inventory"
          text="Inventory"
          icon={<InventoryIcon />}
        />

        <img src="img/line.svg" alt="" className="my-2" />

        <Linker
          path={pathName}
          route="/reports"
          text="Reports"
          icon={<ReportsIcon />}
        />

        <Linker
          path={pathName}
          route="/finance"
          text="Finance"
          icon={ <FinanceIcon /> }
        />

        <img src="img/line.svg" alt="" className="my-2" />

        <Linker
          path={pathName}
          route="/health"
          text="Health"
          icon={ <HealthIcon />}
          hasDropdown={true}
          isDropdownOpen={healthDropdownOpen}
          onToggleDropdown={handleHealthToggle}
        />

        <Linker
          path={pathName}
          route="/user-management"
          text="User management"
          icon={ <UserIcon />}
          hasDropdown={true}
          isDropdownOpen={userManagementDropdownOpen}
          onToggleDropdown={handleUserManagementToggle}
        />
        <img src="img/line.svg" alt="" className="my-2" />

        <Linker
          path={pathName}
          route="/help"
          text="Help & support"
          icon={ <HelpIcon /> }
        />
        <Linker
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
        </div>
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