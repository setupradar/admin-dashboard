import React, { useState, useEffect } from 'react';
import { Search, Users, Plus, Phone, Video } from 'lucide-react';
import type { User as UserType, Conversation } from '../../types/chat.types';
import { formatDate } from '../../utils/date.utils';
import CreateGroupModal from './CreateGroupModal';
import AddParticipantsModal from './AddParticipantsModal';

interface ChatSidebarProps {
  conversations: Conversation[];
  selectedConversation: Conversation | null;
  availableUsers: UserType[];
  farmUsers: UserType[];
  onSelectConversation: (conversation: Conversation) => void;
  onCreateGroup: (groupName: string, participantIds: string[]) => Promise<void>;
  onAddParticipants: (conversationId: string, participantIds: string[]) => Promise<void>;
  loading?: boolean;
  currentUser: UserType | null;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  conversations,
  selectedConversation,
  availableUsers,
  farmUsers,
  onSelectConversation,
  onCreateGroup,
  onAddParticipants,
  loading = false,
  currentUser,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showAddParticipants, setShowAddParticipants] = useState(false);
  const [filteredConversations, setFilteredConversations] = useState<Conversation[]>(conversations);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredConversations(conversations);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredConversations(
        conversations.filter(conv => {
          if (conv.isGroup) {
            return conv.groupName?.toLowerCase().includes(query);
          } else {
            const otherParticipant = conv.participants.find(p => p.userId !== currentUser?.id);
            return otherParticipant?.user.fullName.toLowerCase().includes(query);
          }
        })
      );
    }
  }, [searchQuery, conversations, currentUser]);

  const getConversationName = (conversation: Conversation) => {
    if (conversation.isGroup) {
      return conversation.groupName || 'Group Chat';
    }
    
    const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?.id);
    return otherParticipant?.user.fullName || 'Unknown User';
  };

  const getConversationAvatar = (conversation: Conversation) => {
    if (conversation.isGroup) {
      return conversation.groupImage || 'https://via.placeholder.com/40';
    }
    
    const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?.id);
    return otherParticipant?.user.avatar || 'https://via.placeholder.com/40';
  };

  const getLastMessagePreview = (conversation: Conversation) => {
    if (!conversation.lastMessage) return 'No messages yet';
    
    const prefix = conversation.lastMessage.senderId === currentUser?.id ? 'You: ' : '';
    
    switch (conversation.lastMessage.messageType) {
      case 'IMAGE':
        return `${prefix}📷 Image`;
      case 'VIDEO':
        return `${prefix}🎬 Video`;
      case 'FILE':
        return `${prefix}📎 ${conversation.lastMessage.fileName || 'File'}`;
      case 'AUDIO':
        return `${prefix}🎵 Audio`;
      default:
        return `${prefix}${conversation.lastMessage.content}`;
    }
  };

  const getUnreadCount = (conversation: Conversation) => {
    return conversation._count?.messages || 0;
  };

  return (
    <aside className="w-[350px] bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-800">Messages</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowCreateGroup(true)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              title="Create Group"
            >
              <Users className="w-5 h-5 text-gray-600" />
            </button>
            {selectedConversation?.isGroup && (
              <button
                onClick={() => setShowAddParticipants(true)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                title="Add Participants"
              >
                <Plus className="w-5 h-5 text-gray-600" />
              </button>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="p-4 text-center text-gray-500">Loading conversations...</div>
        ) : filteredConversations.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            {searchQuery ? 'No conversations found' : 'No conversations yet'}
          </div>
        ) : (
          filteredConversations.map((conversation) => {
            const isSelected = selectedConversation?.id === conversation.id;
            const unreadCount = getUnreadCount(conversation);
            const isOnline = conversation.participants.some(
              p => p.userId !== currentUser?.id && p.user.isOnline
            );

            return (
              <div
                key={conversation.id}
                onClick={() => onSelectConversation(conversation)}
                className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors ${
                  isSelected ? 'bg-green-50' : 'hover:bg-gray-50'
                }`}
              >
                {/* Avatar */}
                <div className="relative">
                  <img
                    src={getConversationAvatar(conversation)}
                    alt={getConversationName(conversation)}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {!conversation.isGroup && isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
                  )}
                  {conversation.isGroup && (
                    <div className="absolute bottom-0 right-0 w-5 h-5 bg-blue-500 border-2 border-white rounded-full flex items-center justify-center">
                      <Users className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm text-gray-900 truncate">
                        {getConversationName(conversation)}
                      </p>
                      {conversation.isGroup && (
                        <span className="text-xs text-gray-500">
                          {conversation.participants.length} members
                        </span>
                      )}
                    </div>
                    {conversation.lastMessageAt && (
                      <span className="text-xs text-gray-400 whitespace-nowrap">
                        {formatDate(conversation.lastMessageAt, 'relative')}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-gray-500 truncate mt-1">
                    {getLastMessagePreview(conversation)}
                  </p>
                </div>

                {/* Unread badge */}
                {unreadCount > 0 && (
                  <span className="bg-green-600 text-white text-xs font-medium rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Modals */}
      <CreateGroupModal
        isOpen={showCreateGroup}
        onClose={() => setShowCreateGroup(false)}
        availableUsers={[...availableUsers, ...farmUsers]}
        onCreateGroup={onCreateGroup}
      />

      <AddParticipantsModal
        isOpen={showAddParticipants}
        onClose={() => setShowAddParticipants(false)}
        availableUsers={[...availableUsers, ...farmUsers]}
        existingParticipants={selectedConversation?.participants.map(p => p.userId) || []}
        onAddParticipants={async (participantIds) => {
          if (selectedConversation) {
            await onAddParticipants(selectedConversation.id, participantIds);
            setShowAddParticipants(false);
          }
        }}
      />
    </aside>
  );
};

export default ChatSidebar;





// import React, { useState, useEffect } from 'react';
// import { Search, Users, Plus, Phone, Video } from 'lucide-react';
// import type { User as UserType, Conversation } from '../../types/chat.types';
// import { formatDate } from '../../utils/date.utils';
// import CreateGroupModal from './CreateGroupModal';
// import AddParticipantsModal from './AddParticipantsModal';


// interface ChatSidebarProps {
//   conversations: Conversation[];
//   selectedConversation: Conversation | null;
//   availableUsers: UserType[];
//   farmUsers: UserType[];
//   onSelectConversation: (conversation: Conversation) => void;
//   onCreateGroup: (groupName: string, participantIds: string[]) => Promise<void>;
//   onAddParticipants: (conversationId: string, participantIds: string[]) => Promise<void>;
//   loading?: boolean;
//   currentUser: UserType | null;
// }

// const ChatSidebar: React.FC<ChatSidebarProps> = ({
//   conversations,
//   selectedConversation,
//   availableUsers,
//   farmUsers,
//   onSelectConversation,
//   onCreateGroup,
//   onAddParticipants,
//   loading = false,
//   currentUser
// }) => {
//   const [searchQuery, setSearchQuery] = useState('');
//   const [showCreateGroup, setShowCreateGroup] = useState(false);
//   const [showAddParticipants, setShowAddParticipants] = useState(false);
//   const [filteredConversations, setFilteredConversations] = useState<Conversation[]>(conversations);

//   useEffect(() => {
//     if (!searchQuery.trim()) {
//       setFilteredConversations(conversations);
//     } else {
//       const query = searchQuery.toLowerCase();
//       setFilteredConversations(
//         conversations.filter(conv => {
//           if (conv.isGroup) {
//             return conv.groupName?.toLowerCase().includes(query);
//           } else {
//             const otherParticipant = conv.participants.find(p => p.userId !== currentUser?.id);
//             return otherParticipant?.user.fullName.toLowerCase().includes(query);
//           }
//         })
//       );
//     }
//   }, [searchQuery, conversations]);

//   const getConversationName = (conversation: Conversation) => {
//     if (conversation.isGroup) {
//       return conversation.groupName || 'Group Chat';
//     }
    
//     const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?.id);
//     return otherParticipant?.user.fullName || 'Unknown User';
//   };

//   const getConversationAvatar = (conversation: Conversation) => {
//     if (conversation.isGroup) {
//       return conversation.groupImage || 'https://via.placeholder.com/40';
//     }
    
//     const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?.id);
//     return otherParticipant?.user.avatar || 'https://via.placeholder.com/40';
//   };

//   const getLastMessagePreview = (conversation: Conversation) => {
//     if (!conversation.lastMessage) return 'No messages yet';
    
//     const prefix = conversation.lastMessage.senderId === currentUser?.id ? 'You: ' : '';
    
//     switch (conversation.lastMessage.messageType) {
//       case 'IMAGE':
//         return `${prefix}📷 Image`;
//       case 'VIDEO':
//         return `${prefix}🎬 Video`;
//       case 'FILE':
//         return `${prefix}📎 ${conversation.lastMessage.fileName || 'File'}`;
//       case 'AUDIO':
//         return `${prefix}🎵 Audio`;
//       default:
//         return `${prefix}${conversation.lastMessage.content}`;
//     }
//   };

//   const getUnreadCount = (conversation: Conversation) => {
//     return conversation._count?.messages || 0;
//   };

//   return (
//     <aside className="w-[350px] bg-white border-r border-gray-200 flex flex-col">
//       {/* Header */}
//       <div className="p-4 border-b">
//         <div className="flex items-center justify-between mb-4">
//           <h2 className="text-xl font-semibold text-gray-800">Messages</h2>
//           <div className="flex items-center gap-2">
//             <button
//               onClick={() => setShowCreateGroup(true)}
//               className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//               title="Create Group"
//             >
//               <Users className="w-5 h-5 text-gray-600" />
//             </button>
//             {selectedConversation?.isGroup && (
//               <button
//                 onClick={() => setShowAddParticipants(true)}
//                 className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//                 title="Add Participants"
//               >
//                 <Plus className="w-5 h-5 text-gray-600" />
//               </button>
//             )}
//           </div>
//         </div>

//         {/* Search */}
//         <div className="relative">
//           <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
//           <input
//             type="text"
//             placeholder="Search chats..."
//             value={searchQuery}
//             onChange={(e) => setSearchQuery(e.target.value)}
//             className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
//           />
//         </div>
//       </div>

//       {/* Conversations List */}
//       <div className="flex-1 overflow-y-auto">
//         {loading ? (
//           <div className="p-4 text-center text-gray-500">Loading conversations...</div>
//         ) : filteredConversations.length === 0 ? (
//           <div className="p-4 text-center text-gray-500">
//             {searchQuery ? 'No conversations found' : 'No conversations yet'}
//           </div>
//         ) : (
//           filteredConversations.map((conversation) => {
//             const isSelected = selectedConversation?.id === conversation.id;
//             const unreadCount = getUnreadCount(conversation);
//             const isOnline = conversation.participants.some(
//               p => p.userId !== currentUser?.id && p.user.isOnline
//             );

//             return (
//               <div
//                 key={conversation.id}
//                 onClick={() => onSelectConversation(conversation)}
//                 className={`flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors ${
//                   isSelected ? 'bg-green-50' : 'hover:bg-gray-50'
//                 }`}
//               >
//                 {/* Avatar */}
//                 <div className="relative">
//                   <img
//                     src={getConversationAvatar(conversation)}
//                     alt={getConversationName(conversation)}
//                     className="w-12 h-12 rounded-full object-cover"
//                   />
//                   {!conversation.isGroup && isOnline && (
//                     <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
//                   )}
//                   {conversation.isGroup && (
//                     <div className="absolute bottom-0 right-0 w-5 h-5 bg-blue-500 border-2 border-white rounded-full flex items-center justify-center">
//                       <Users className="w-3 h-3 text-white" />
//                     </div>
//                   )}
//                 </div>

//                 {/* Content */}
//                 <div className="flex-1 min-w-0">
//                   <div className="flex justify-between items-start">
//                     <div className="flex items-center gap-2">
//                       <p className="font-medium text-sm text-gray-900 truncate">
//                         {getConversationName(conversation)}
//                       </p>
//                       {conversation.isGroup && (
//                         <span className="text-xs text-gray-500">
//                           {conversation.participants.length} members
//                         </span>
//                       )}
//                     </div>
//                     {conversation.lastMessageAt && (
//                       <span className="text-xs text-gray-400 whitespace-nowrap">
//                         {formatDate(conversation.lastMessageAt, 'relative')}
//                       </span>
//                     )}
//                   </div>

//                   <p className="text-sm text-gray-500 truncate mt-1">
//                     {getLastMessagePreview(conversation)}
//                   </p>
//                 </div>

//                 {/* Unread badge */}
//                 {unreadCount > 0 && (
//                   <span className="bg-green-600 text-white text-xs font-medium rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
//                     {unreadCount > 99 ? '99+' : unreadCount}
//                   </span>
//                 )}
//               </div>
//             );
//           })
//         )}
//       </div>

//       {/* Modals */}
//       <CreateGroupModal
//         isOpen={showCreateGroup}
//         onClose={() => setShowCreateGroup(false)}
//         availableUsers={[...availableUsers, ...farmUsers]}
//         onCreateGroup={onCreateGroup}
//       />

//       <AddParticipantsModal
//         isOpen={showAddParticipants}
//         onClose={() => setShowAddParticipants(false)}
//         availableUsers={[...availableUsers, ...farmUsers]}
//         existingParticipants={selectedConversation?.participants.map(p => p.userId) || []}
//         onAddParticipants={async (participantIds) => {
//           if (selectedConversation) {
//             await onAddParticipants(selectedConversation.id, participantIds);
//             setShowAddParticipants(false);
//           }
//         }}
//       />
//     </aside>
//   );
// };

// export default ChatSidebar;