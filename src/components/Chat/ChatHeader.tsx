import React, { useState } from 'react';
import { Phone, Video, MoreVertical, Users, UserPlus, Trash2, Edit } from 'lucide-react';
import type { Conversation } from '../../types/chat.types';

interface ChatHeaderProps {
  conversation: Conversation;
  onStartCall: (type: 'audio' | 'video') => void;
  onEditGroup?: () => void;
  onAddParticipants?: () => void;
  onDeleteConversation?: () => void;
  currentUser: any | null;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  conversation,
  onStartCall,
  onEditGroup,
  onAddParticipants,
  onDeleteConversation,
  currentUser,
}) => {
  const [showMenu, setShowMenu] = useState(false);

  const getParticipantNames = () => {
    if (conversation.isGroup) {
      const count = conversation.participants.length;
      return `${count} ${count === 1 ? 'member' : 'members'}`;
    } else {
      const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?.id);
      const role = otherParticipant?.user.role?.toLowerCase() || 'user';
      return `${role.charAt(0).toUpperCase() + role.slice(1)} • ${otherParticipant?.user.isOnline ? 'Online' : 'Offline'}`;
    }
  };

  const getConversationName = () => {
    if (conversation.isGroup) {
      return conversation.groupName || 'Group Chat';
    }
    
    const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?.id);
    return otherParticipant?.user.fullName || 'Unknown User';
  };

  const getAvatar = () => {
    if (conversation.isGroup) {
      return conversation.groupImage || 'https://via.placeholder.com/40';
    }
    
    const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?.id);
    return otherParticipant?.user.avatar || 'https://via.placeholder.com/40';
  };

  const handleAudioCall = () => {
    onStartCall('audio');
  };

  const handleVideoCall = () => {
    onStartCall('video');
  };

  return (
    <div className="flex items-center justify-between bg-white px-6 py-4 border-b">
      {/* Left side: Conversation info */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <img
            src={getAvatar()}
            alt={getConversationName()}
            className="w-12 h-12 rounded-full object-cover"
          />
          {!conversation.isGroup && conversation.participants.some(
            p => p.userId !== currentUser?.id && p.user.isOnline
          ) && (
            <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
          )}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-lg text-gray-900">{getConversationName()}</h2>
            {conversation.isGroup && (
              <Users className="w-4 h-4 text-blue-500" />
            )}
          </div>
          <p className="text-sm text-gray-500">{getParticipantNames()}</p>
        </div>
      </div>

      {/* Right side: Actions */}
      <div className="flex items-center gap-2 relative">
        <button
          onClick={handleAudioCall}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          title="Audio Call"
        >
          <Phone className="w-5 h-5 text-gray-600" />
        </button>
        
        <button
          onClick={handleVideoCall}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          title="Video Call"
        >
          <Video className="w-5 h-5 text-gray-600" />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <MoreVertical className="w-5 h-5 text-gray-600" />
          </button>

          {showMenu && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
              {conversation.isGroup && (
                <>
                  <button
                    onClick={() => {
                      onEditGroup?.();
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Edit Group
                  </button>
                  
                  <button
                    onClick={() => {
                      onAddParticipants?.();
                      setShowMenu(false);
                    }}
                    className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add Participants
                  </button>
                  
                  <div className="border-t border-gray-200 my-1" />
                </>
              )}
              
              <button
                onClick={() => {
                  onDeleteConversation?.();
                  setShowMenu(false);
                }}
                className="w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete Conversation
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;




// import React, { useState } from 'react';
// import { Phone, Video, MoreVertical, Users, UserPlus, Trash2, Edit } from 'lucide-react';
// import type { User as UserType, Conversation } from '../../types/chat.types';

// interface ChatHeaderProps {
//   conversation: Conversation;
//   onStartCall: (type: 'audio' | 'video') => void;
//   onEditGroup?: () => void;
//   onAddParticipants?: () => void;
//   onDeleteConversation?: () => void;
//   currentUser: UserType | null;
// }

// const ChatHeader: React.FC<ChatHeaderProps> = ({
//   conversation,
//   onStartCall,
//   onEditGroup,
//   onAddParticipants,
//   onDeleteConversation,
//   currentUser
// }) => {
//   const [showMenu, setShowMenu] = useState(false);

//   const getParticipantNames = () => {
//     if (conversation.isGroup) {
//       const count = conversation.participants.length;
//       return `${count} ${count === 1 ? 'member' : 'members'}`;
//     } else {
//       const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?.id);
//       const role = otherParticipant?.user.role?.toLowerCase() || 'user';
//       return `${role.charAt(0).toUpperCase() + role.slice(1)} • ${otherParticipant?.user.isOnline ? 'Online' : 'Offline'}`;
//     }
//   };

//   const getConversationName = () => {
//     if (conversation.isGroup) {
//       return conversation.groupName || 'Group Chat';
//     }
    
//     const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?.id);
//     return otherParticipant?.user.fullName || 'Unknown User';
//   };

//   const getAvatar = () => {
//     if (conversation.isGroup) {
//       return conversation.groupImage || 'https://via.placeholder.com/40';
//     }
    
//     const otherParticipant = conversation.participants.find(p => p.userId !== currentUser?.id);
//     return otherParticipant?.user.avatar || 'https://via.placeholder.com/40';
//   };

//   const handleAudioCall = () => {
//     onStartCall('audio');
//   };

//   const handleVideoCall = () => {
//     onStartCall('video');
//   };

//   return (
//     <div className="flex items-center justify-between bg-white px-6 py-4 border-b">
//       {/* Left side: Conversation info */}
//       <div className="flex items-center gap-3">
//         <div className="relative">
//           <img
//             src={getAvatar()}
//             alt={getConversationName()}
//             className="w-12 h-12 rounded-full object-cover"
//           />
//           {!conversation.isGroup && conversation.participants.some(
//             p => p.userId !== currentUser?.id && p.user.isOnline
//           ) && (
//             <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full" />
//           )}
//         </div>
//         <div>
//           <div className="flex items-center gap-2">
//             <h2 className="font-semibold text-lg text-gray-900">{getConversationName()}</h2>
//             {conversation.isGroup && (
//               <Users className="w-4 h-4 text-blue-500" />
//             )}
//           </div>
//           <p className="text-sm text-gray-500">{getParticipantNames()}</p>
//         </div>
//       </div>

//       {/* Right side: Actions */}
//       <div className="flex items-center gap-2 relative">
//         <button
//           onClick={handleAudioCall}
//           className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//           title="Audio Call"
//         >
//           <Phone className="w-5 h-5 text-gray-600" />
//         </button>
        
//         <button
//           onClick={handleVideoCall}
//           className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//           title="Video Call"
//         >
//           <Video className="w-5 h-5 text-gray-600" />
//         </button>

//         <div className="relative">
//           <button
//             onClick={() => setShowMenu(!showMenu)}
//             className="p-2 hover:bg-gray-100 rounded-full transition-colors"
//           >
//             <MoreVertical className="w-5 h-5 text-gray-600" />
//           </button>

//           {showMenu && (
//             <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
//               {conversation.isGroup && (
//                 <>
//                   <button
//                     onClick={() => {
//                       onEditGroup?.();
//                       setShowMenu(false);
//                     }}
//                     className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
//                   >
//                     <Edit className="w-4 h-4" />
//                     Edit Group
//                   </button>
                  
//                   <button
//                     onClick={() => {
//                       onAddParticipants?.();
//                       setShowMenu(false);
//                     }}
//                     className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
//                   >
//                     <UserPlus className="w-4 h-4" />
//                     Add Participants
//                   </button>
                  
//                   <div className="border-t border-gray-200 my-1" />
//                 </>
//               )}
              
//               <button
//                 onClick={() => {
//                   onDeleteConversation?.();
//                   setShowMenu(false);
//                 }}
//                 className="w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100 flex items-center gap-2"
//               >
//                 <Trash2 className="w-4 h-4" />
//                 Delete Conversation
//               </button>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default ChatHeader;