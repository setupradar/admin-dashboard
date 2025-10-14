import type { ReactNode } from "react";
// import { useEffect } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
// import { useStore } from "zustand";
// import store from "../state/store";

const PageLayout = ({ children }: { children: ReactNode }) => {
//   const { user, authorize } = useStore(store);

//   useEffect(() => {
//     if (!localStorage.getItem("token") || !localStorage.getItem("userId")) {
//       window.location.replace("/signin");
//     } else {
//       if (!user) {
//         authorize();
//       }
//     }
//   }, []);

  return (
   <div className="app-container bg-[#f9fefb]">
      <div className="layout-grid">
        <Sidebar />
        <div className="main-content">
          <Navbar />
          <div className="content-wrapper">
            <div className="content-inner">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageLayout;
