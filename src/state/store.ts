import { create } from "zustand";
import { persist } from "zustand/middleware";

interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: string;
  avatar: string | null;
  companyName: string;
  location: string | null;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
  companyId: string;
}

interface LivestockCounts {
    totalLivestock: number;
    sickLivestock: number;
}

interface StorType {
    user: User | null;
    v112d: string | null;
    loggedOut: boolean;
    loading: boolean;
    openNav: boolean;
    livestockData: LivestockCounts | null;
    error: any;
    setUser: (user: User) => void;
    setToken: (v112d: string) => void;
    // authorize: () => void;
    setOpenNav: (e: boolean) => void;
    logout: () => void;
    setLivestockData: (data: LivestockCounts) => void;
}




const useStore = create<StorType>()(
    persist(
        (set) => ({
            user:null,
            v112d: null,
            loggedOut: false,
            openNav: false,
            loading: false,
            error: null,
            livestockData: null,
            setLivestockData: (data) => set({ livestockData: data }),
            setUser: (user) => set(() => ({ user })),
            setToken: (v112d) => {
                localStorage.setItem("v112d", v112d);
                set(() => ({ v112d }));
            }, 
            setOpenNav: (e) => set(() => ({ openNav: e })),

            // authorize: () => {
            //     set(() => ({ loading: true }));
            //     getRequest(`/users/${localStorage.getItem("userId")}/profile`)
            //     .then((data) => {
            //         set(() => ({ user: data }));
            //     })
            //     .catch((err) => {
            //         if (err.response.data.error === "User not found") {
            //         localStorage.removeItem("token");
            //         localStorage.removeItem("userId");
            //         }
            //         console.log(err.response.data);
            //     });
            // },
            logout: () => set(() => ({ 
                user: null, 
                v112d: null,
                loggedOut: true 
            })),
        }),
        {
            name: "Agritech-store"
        }
    )
);

export default useStore;













// import { create } from "zustand";
// import { persist } from "zustand/middleware";

// interface User {
//   id: string;
//   email: string;
//   fullName: string;
//   phone: string;
//   role: string;
//   avatar: string | null;
//   companyName: string;
//   location: string | null;
//   isVerified: boolean;
//   createdAt: string;
//   updatedAt: string;
//   companyId: string;
// }

// interface LivestockCounts {
//     totalLivestock: number;
//     sickLivestock: number;
// }

// interface StorType {
//     user: User | null;
//     v112d: string | null;
//     loggedOut: boolean;
//     loading: boolean;
//     openNav: boolean;
//     livestockData: LivestockCounts | null;
//     error: any;
//     setUser: (user: User) => void;
//     setToken: (v112d: string) => void;
//     // authorize: () => void;
//     setOpenNav: (e: boolean) => void;
//     logout: () => void;
//     setLivestockData: (data: LivestockCounts) => void;
// }

// const useStore = create<StorType>()(
//     persist(
//         (set) => ({
//             user:null,
//             v112d: null,
//             loggedOut: false,
//             openNav: false,
//             loading: false,
//             error: null,
//             livestockData: null,
//             setLivestockData: (data) => set({ livestockData: data }),
//             setUser: (user) => set(() => ({ user })),
//             setToken: (v112d) => {
//                 localStorage.setItem("v112d", v112d);
//                 set(() => ({ v112d }));
//             }, 
//             setOpenNav: (e) => set(() => ({ openNav: e })),

//             // authorize: () => {
//             //     set(() => ({ loading: true }));
//             //     getRequest(`/users/${localStorage.getItem("userId")}/profile`)
//             //     .then((data) => {
//             //         set(() => ({ user: data }));
//             //     })
//             //     .catch((err) => {
//             //         if (err.response.data.error === "User not found") {
//             //         localStorage.removeItem("token");
//             //         localStorage.removeItem("userId");
//             //         }
//             //         console.log(err.response.data);
//             //     });
//             // },
//             logout: () => set(() => ({ 
//                 user: null, 
//                 v112d: null,
//                 loggedOut: true 
//             })),
//         }),
//         {
//             name: "Agritech-store"
//         }
//     )
// );

// export default useStore;