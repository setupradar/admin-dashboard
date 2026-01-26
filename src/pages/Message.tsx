import React, { useState } from "react";
import { Phone, Search, Send, Paperclip } from "lucide-react";
import PageLayout from "../layout/PageLayout";

// ================= Dummy sidebar chats =================
const chats = [
  {
    id: 1,
    name: "Dr. Fatimah Shade",
    role: "Vet doctor",
    avatar: "https://i.pravatar.cc/150?img=47",
    lastMessage: "Hi, has the goat shown any symptoms of fever",
    time: "11:35 AM",
    unread: true,
  },
  {
    id: 2,
    name: "Rukky Suleiman",
    lastMessage: "I reviewed the reports on ATAF GT-234",
    time: "Yesterday",
  },
  {
    id: 3,
    name: "Mary Obinnaya",
    lastMessage: "I have sent reports for the medications.",
    time: "Wednesday",
  },
  {
    id: 4,
    name: "Sarah Adewale",
    lastMessage: "Reports on ATAF COW 123 is not completed.",
    time: "Monday",
  },
];

// ================= Chat messages with date grouping =================
const messages = [
  {
    id: 1,
    type: "message",
    from: "me",
    text: "Hi Doc, one of my goats hasn’t been eating for two days now. It looks weak and keeps isolating itself. What could be wrong?",
    time: "2:14 PM",
  },
  {
    id: 2,
    type: "message",
    from: "doctor",
    text: "Hi, has the goat shown any other symptoms like bloating, coughing, nasal discharge, or diarrhea?",
    time: "11:36 AM",
  },
  {
    id: 3,
    type: "divider",
    label: "Today",
  },
  {
    id: 4,
    type: "message",
    from: "me",
    text: "No fever noticed so far, but she looks very dull this morning.",
    time: "9:02 AM",
  },
];

const MessagesPage: React.FC = () => {
  const [input, setInput] = useState("");

  return (
    <PageLayout>
      <div className="flex h-[calc(100vh-4rem)] bg-[#F6FAF8] rounded-lg overflow-hidden">
        {/* ================= Sidebar ================= */}
        <aside className="w-[320px] bg-white border-r border-gray-200 flex flex-col">
          <div className="p-4">
            <h2 className="font-semibold text-lg">Messages</h2>
            <div className="relative mt-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                placeholder="Search chats..."
                className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {chats.map((chat) => (
              <div
                key={chat.id}
                className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer"
              >
                <img
                  src={chat.avatar || "https://via.placeholder.com/40"}
                  className="w-10 h-10 rounded-full"
                />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <p className="font-medium text-sm">{chat.name}</p>
                    <span className="text-xs text-gray-400">{chat.time}</span>
                  </div>
                  <p className="text-xs text-gray-500 truncate">{chat.lastMessage}</p>
                </div>
                {chat.unread && (
                  <span className="w-2 h-2 bg-green-600 rounded-full mt-2" />
                )}
              </div>
            ))}
          </div>
        </aside>

        {/* ================= Chat area ================= */}
        <main className="flex-1 flex flex-col bg-[#F6FAF8]">
          {/* Header */}
          <div className="flex items-center justify-between bg-white px-6 py-4 border-b">
            <div className="flex items-center gap-3">
              <img
                src="https://i.pravatar.cc/150?img=47"
                className="w-10 h-10 rounded-full"
              />
              <div>
                <p className="font-medium">Dr. Fatimah Shade</p>
                <p className="text-xs text-gray-500">Vet doctor</p>
              </div>
            </div>
            <Phone className="w-5 h-5 text-gray-500" />
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
            {messages.map((msg) => {
              if (msg.type === "divider") {
                return (
                  <div key={msg.id} className="flex items-center gap-3 my-4">
                    <div className="flex-1 h-px bg-gray-200" />
                    <span className="text-xs text-gray-400">{msg.label}</span>
                    <div className="flex-1 h-px bg-gray-200" />
                  </div>
                );
              }

              const isMe = msg.from === "me";

              return (
                <div
                  key={msg.id}
                  className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl px-4 py-3 text-sm relative ${
                      isMe
                        ? "bg-[#1D4D4F] text-white rounded-br-sm"
                        : "bg-[#EAF4F2] text-gray-700 rounded-bl-sm"
                    }`}
                  >
                    <p>{msg.text}</p>
                    <span
                      className={`block text-[10px] mt-1 ${
                        isMe ? "text-right text-white/70" : "text-left text-gray-400"
                      }`}
                    >
                      {msg.time}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input */}
          <div className="bg-white px-4 py-3 border-t flex items-center gap-3">
            <Paperclip className="w-5 h-5 text-gray-400" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type message here..."
              className="flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none"
            />
            <button className="bg-[#1D4D4F] p-2 rounded-full text-white">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </main>
      </div>
    </PageLayout>
  );
};

export default MessagesPage;
















// import React, { useState } from "react";
// import { Phone, Search, Send, Paperclip } from "lucide-react";
// import PageLayout from "../layout/PageLayout";

// const chats = [
//   {
//     id: 1,
//     name: "Dr. Fatimah Shade",
//     role: "Vet doctor",
//     avatar: "https://i.pravatar.cc/150?img=47",
//     lastMessage: "Hi, has the goat shown any symptoms of fever",
//     time: "11:35 AM",
//     unread: true,
//   },
//   {
//     id: 2,
//     name: "Rukky Suleiman",
//     lastMessage: "I reviewed the reports on ATAF GT-234",
//     time: "Yesterday",
//   },
//   {
//     id: 3,
//     name: "Mary Obinnaya",
//     lastMessage: "I have sent reports for the medications.",
//     time: "Wednesday",
//   },
//   {
//     id: 4,
//     name: "Sarah Adewale",
//     lastMessage: "Reports on ATAF COW 123 is not completed.",
//     time: "Monday",
//   },
// ];

// const messages = [
//   {
//     id: 1,
//     from: "me",
//     text: "Hi Doc, one of my goats hasn’t been eating for two days now. It looks weak and keeps isolating itself. What could be wrong?",
//     time: "2:14 PM",
//   },
//   {
//     id: 2,
//     from: "doctor",
//     text: "Hi, has the goat shown any other symptoms like bloating, coughing, nasal discharge, or diarrhea?",
//     time: "11:36 AM",
//   },
// ];

// const MessagesPage: React.FC = () => {
//   const [input, setInput] = useState("");

//   return (
//     <PageLayout>
//     <div className="flex h-screen bg-[#F6FAF8]">
//       {/* Sidebar */}
//       <aside className="w-[320px] bg-white border-r border-gray-200 flex flex-col">
//         <div className="p-4">
//           <h2 className="font-semibold text-lg">Messages</h2>
//           <div className="relative mt-3">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//             <input
//               placeholder="Search chats..."
//               className="w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none"
//             />
//           </div>
//         </div>

//         <div className="flex-1 overflow-y-auto">
//           {chats.map((chat) => (
//             <div
//               key={chat.id}
//               className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer"
//             >
//               <img
//                 src={chat.avatar || "https://via.placeholder.com/40"}
//                 className="w-10 h-10 rounded-full"
//               />
//               <div className="flex-1">
//                 <div className="flex justify-between items-center">
//                   <p className="font-medium text-sm">{chat.name}</p>
//                   <span className="text-xs text-gray-400">{chat.time}</span>
//                 </div>
//                 <p className="text-xs text-gray-500 truncate">{chat.lastMessage}</p>
//               </div>
//               {chat.unread && (
//                 <span className="w-2 h-2 bg-green-600 rounded-full mt-2" />
//               )}
//             </div>
//           ))}
//         </div>
//       </aside>

//       {/* Chat area */}
//       <main className="flex-1 flex flex-col">
//         {/* Header */}
//         <div className="flex items-center justify-between bg-white px-6 py-4 border-b">
//           <div className="flex items-center gap-3">
//             <img
//               src="https://i.pravatar.cc/150?img=47"
//               className="w-10 h-10 rounded-full"
//             />
//             <div>
//               <p className="font-medium">Dr. Fatimah Shade</p>
//               <p className="text-xs text-gray-500">Vet doctor</p>
//             </div>
//           </div>
//           <Phone className="w-5 h-5 text-gray-500" />
//         </div>

//         {/* Messages */}
//         <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
//           {messages.map((msg) => (
//             <div
//               key={msg.id}
//               className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm $
//                 msg.from === "me"
//                   ? "ml-auto bg-[#1D4D4F] text-white"
//                   : "bg-[#EAF4F2] text-gray-700"
//               }`}
//             >
//               {msg.text}
//               <div className="text-[10px] mt-1 opacity-70 text-right">
//                 {msg.time}
//               </div>
//             </div>
//           ))}
//         </div>

//         {/* Input */}
//         <div className="bg-white px-4 py-3 border-t flex items-center gap-3">
//           <Paperclip className="w-5 h-5 text-gray-400" />
//           <input
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             placeholder="Type message here..."
//             className="flex-1 border rounded-lg px-4 py-2 text-sm focus:outline-none"
//           />
//           <button className="bg-[#1D4D4F] p-2 rounded-full text-white">
//             <Send className="w-4 h-4" />
//           </button>
//         </div>
//       </main>
//     </div>
//     </PageLayout>
//   );
// };

// export default MessagesPage;
