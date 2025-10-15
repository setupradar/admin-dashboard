import { create } from "zustand";
import { persist } from "zustand/middleware";
// import { getRequest } from "../utils/request";

interface StorType {
    user: any;
    loggedOut: boolean;
    loading: boolean;
    openNav: boolean;
    error: any;
    // authorize: () => void;
    setOpenNav: (e: boolean) => void;
}

const store = create<StorType>()(
    persist(
        (set) => ({
            user:null,
            loggedOut: false,
            openNav: false,
            loading: false,
            error: null,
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
        }),
        {
            name: "Agritech-store"
        }
    )
);

export default store