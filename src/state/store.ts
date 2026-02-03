import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Conversation, User as ChatUser } from "../types/chat.types";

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

interface StoreType {
    user: User | null;
    v112d: string | null;
    loggedOut: boolean;
    loading: boolean;
    openNav: boolean;
    livestockData: LivestockCounts | null;
    error: any;
    
    // CHAT CACHE - Added here
    chatConversations: Conversation[];
    chatConversationsLastFetched: string | null;
    chatAvailableUsers: ChatUser[];
    chatFarmUsers: ChatUser[];
    
    setUser: (user: User) => void;
    setToken: (v112d: string) => void;
    setOpenNav: (e: boolean) => void;
    logout: () => void;
    setLivestockData: (data: LivestockCounts) => void;
    
    // CHAT CACHE ACTIONS - Added here
    setChatConversations: (conversations: Conversation[]) => void;
    updateChatConversation: (conversationId: string, updates: Partial<Conversation>) => void;
    addChatConversation: (conversation: Conversation) => void;
    setChatAvailableUsers: (users: ChatUser[]) => void;
    setChatFarmUsers: (users: ChatUser[]) => void;
    clearChatCache: () => void;
}

const useStore = create<StoreType>()(
    persist(
        (set) => ({
            user:null,
            v112d: null,
            loggedOut: false,
            openNav: false,
            loading: false,
            error: null,
            livestockData: null,
            
            // CHAT CACHE INITIAL STATE
            chatConversations: [],
            chatConversationsLastFetched: null,
            chatAvailableUsers: [],
            chatFarmUsers: [],
            
            setLivestockData: (data) => set({ livestockData: data }),
            setUser: (user) => set(() => ({ user })),
            setToken: (v112d) => {
                localStorage.setItem("v112d", v112d);
                set(() => ({ v112d }));
            }, 
            setOpenNav: (e) => set(() => ({ openNav: e })),

            logout: () => set(() => ({ 
                user: null, 
                v112d: null,
                loggedOut: true,
                chatConversations: [],
                chatConversationsLastFetched: null,
                chatAvailableUsers: [],
                chatFarmUsers: [],
            })),
            
            // CHAT CACHE ACTIONS
            setChatConversations: (chatConversations) => set(() => ({ 
                chatConversations,
                chatConversationsLastFetched: new Date().toISOString()
            })),
            
            updateChatConversation: (conversationId, updates) => 
                set((state) => ({
                    chatConversations: state.chatConversations.map((conv) =>
                        conv.id === conversationId ? { ...conv, ...updates } : conv
                    ),
                })),
            
            addChatConversation: (conversation) =>
                set((state) => ({
                    chatConversations: [conversation, ...state.chatConversations],
                })),
            
            setChatAvailableUsers: (chatAvailableUsers) => set(() => ({ chatAvailableUsers })),
            setChatFarmUsers: (chatFarmUsers) => set(() => ({ chatFarmUsers })),
            clearChatCache: () => set(() => ({
                chatConversations: [],
                chatConversationsLastFetched: null,
                chatAvailableUsers: [],
                chatFarmUsers: [],
            })),
        }),
        {
            name: "Agritech-store",
            // Only persist these specific fields
            partialize: (state) => ({
                user: state.user,
                v112d: state.v112d,
                openNav: state.openNav,
                chatConversations: state.chatConversations,
                chatConversationsLastFetched: state.chatConversationsLastFetched,
                chatAvailableUsers: state.chatAvailableUsers,
                chatFarmUsers: state.chatFarmUsers,
            }),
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