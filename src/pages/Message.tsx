// src/pages/MessagesPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import PageLayout from '../layout/PageLayout';
import { useChat } from '../hooks/useChat';
import { useSocket } from '../hooks/useSocket';
import { chatService } from '../services/chat.service';
import { socketService } from '../services/socket.service';
import { toast } from 'react-toastify';
import useStore from '../state/store';
import type { Conversation, User } from '../types/chat.types';
import ChatSidebar from '../components/Chat/ChatSidebar';
import ChatHeader from '../components/Chat/ChatHeader';
import ChatMessages from '../components/Chat/ChatMessages';
import ChatInput from '../components/Chat/ChatInput';
import CallModal from '../components/Chat/CallModal';
import SocketDebug from '../components/Chat/SocketDebug';

const MessagesPage: React.FC = () => {
  const { user } = useStore();
  const { isConnected, isConnecting, connectionState, connect } = useSocket();
  
  // Safely convert user
  const chatUser = React.useMemo(() => {
    if (!user) return null;
    
    try {
      return {
        id: user.id,
        fullName: user.fullName || '',
        email: user.email || undefined,
        phone: user.phone || undefined,
        avatar: user.avatar || undefined,
        role: user.role || 'user',
        companyName: user.companyName || undefined,
        location: user.location || undefined,
        isOnline: true,
        lastLogin: new Date().toISOString(),
      };
    } catch (err) {
      console.error('Error converting user:', err);
      return null;
    }
  }, [user]);

  const {
    conversations,
    selectedConversation,
    messages,
    loading,
    hasMore,
    typingUsers,
    availableUsers,
    farmUsers,
    loadConversations,
    loadMessages,
    sendMessage,
    createGroup,
    setSelectedConversation,
    startTyping,
    stopTyping,
  } = useChat();

  const [showCallModal, setShowCallModal] = useState(false);
  const [callData, setCallData] = useState<{
    type: 'audio' | 'video';
    isIncoming: boolean;
    caller?: User;
    participants: User[];
    callId?: string;
  } | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout>();

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, []);

  // Setup socket listeners
  useEffect(() => {
    const handleIncomingCall = (data: any) => {
      setCallData({
        type: data.callType,
        isIncoming: true,
        caller: data.caller,
        participants: [data.caller],
        callId: data.callId,
      });
      setShowCallModal(true);
    };

    socketService.on('incoming_call', handleIncomingCall);

    return () => {
      socketService.off('incoming_call', handleIncomingCall);
    };
  }, []);

  // Handle conversation selection
  const handleSelectConversation = useCallback((conversation: Conversation) => {
    setSelectedConversation(conversation);
    loadMessages(conversation.id);
  }, [setSelectedConversation, loadMessages]);

  // Handle sending message
  const handleSendMessage = async (content: string, type: any, file?: File) => {
    if (!selectedConversation || !content.trim()) return;

    try {
      await sendMessage(content, type, file);
      setIsTyping(false);
      if (typingTimeout) clearTimeout(typingTimeout);
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message');
    }
  };

  // Handle typing
  const handleTyping = useCallback((isTyping: boolean) => {
    if (!selectedConversation) return;

    if (isTyping) {
      startTyping(selectedConversation.id);
      setIsTyping(true);
      
      // Clear existing timeout
      if (typingTimeout) clearTimeout(typingTimeout);
      
      // Set timeout to stop typing after 2 seconds
      const timeout = setTimeout(() => {
        setIsTyping(false);
        stopTyping(selectedConversation.id);
      }, 2000);
      
      setTypingTimeout(timeout);
    } else {
      setIsTyping(false);
      stopTyping(selectedConversation.id);
      if (typingTimeout) clearTimeout(typingTimeout);
    }
  }, [selectedConversation, startTyping, stopTyping, typingTimeout]);

  // Handle starting call
  const handleStartCall = async (type: 'audio' | 'video') => {
    if (!selectedConversation || !user) return;

    try {
      const call = await chatService.startCall(selectedConversation.id, type);
      
      setCallData({
        type,
        isIncoming: false,
        participants: selectedConversation.participants
          .filter(p => p.userId !== user.id)
          .map(p => p.user),
        callId: call.callId,
      });
      setShowCallModal(true);
    } catch (error) {
      console.error('Failed to start call:', error);
      toast.error('Failed to start call');
    }
  };

  // Handle call actions
  const handleAcceptCall = async () => {
    if (!callData?.callId) return;

    try {
      await chatService.answerCall(callData.callId, true);
      setCallData(prev => prev ? { ...prev, isIncoming: false } : null);
    } catch (error) {
      console.error('Failed to accept call:', error);
      toast.error('Failed to accept call');
      setShowCallModal(false);
    }
  };

  const handleDeclineCall = async () => {
    if (!callData?.callId) return;

    try {
      await chatService.answerCall(callData.callId, false);
      setShowCallModal(false);
      setCallData(null);
    } catch (error) {
      console.error('Failed to decline call:', error);
      toast.error('Failed to decline call');
    } finally {
      setShowCallModal(false);
      setCallData(null);
    }
  };

  const handleEndCall = async () => {
    if (!callData?.callId) return;

    try {
      await chatService.endCall(callData.callId, 'User ended the call');
    } catch (error) {
      console.error('Failed to end call:', error);
    } finally {
      setShowCallModal(false);
      setCallData(null);
    }
  };

  // Load more messages
  const handleLoadMore = () => {
    if (selectedConversation && messages.length > 0 && hasMore && !loading) {
      const oldestMessage = messages[0];
      loadMessages(selectedConversation.id, oldestMessage.createdAt);
    }
  };

  // Create group
  const handleCreateGroup = async (groupName: string, participantIds: string[]) => {
    try {
      await createGroup(groupName, participantIds);
      toast.success('Group created successfully');
    } catch (error) {
      console.error('Failed to create group:', error);
      toast.error('Failed to create group');
    }
  };

  // Add participants to group
  const handleAddParticipants = async (conversationId: string, participantIds: string[]) => {
    try {
      await chatService.addParticipants(conversationId, participantIds);
      toast.success('Participants added successfully');
      
      // Reload conversation
      if (selectedConversation?.id === conversationId) {
        const updatedConversation = await chatService.getConversation(conversationId);
        setSelectedConversation(updatedConversation);
      }
    } catch (error) {
      console.error('Failed to add participants:', error);
      toast.error('Failed to add participants');
    }
  };

  if (!user) {
    return (
      <PageLayout>
        <div className="flex items-center justify-center h-full">
          <p className="text-gray-500">Please login to use chat</p>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      {/* <SocketDebug /> */}
       <div className="flex h-[calc(100vh-4rem)] bg-[#F6FAF8] rounded-lg overflow-hidden">
        {/* Socket connection status - More reliable */}
        <ConnectionStatus 
          connectionState={connectionState}
          onReconnect={connect}
        />

        {/* Sidebar */}
        <ChatSidebar
          conversations={conversations}
          selectedConversation={selectedConversation}
          availableUsers={availableUsers}
          farmUsers={farmUsers}
          onSelectConversation={handleSelectConversation}
          onCreateGroup={handleCreateGroup}
          onAddParticipants={handleAddParticipants}
          loading={loading}
          currentUser={chatUser}
        />

        {/* Main chat area */}
        {selectedConversation ? (
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <ChatHeader
              conversation={selectedConversation}
              onStartCall={handleStartCall}
              currentUser={chatUser}
              onEditGroup={() => {
                toast.info('Edit group feature coming soon');
              }}
              onAddParticipants={() => {
                toast.info('Add participants feature coming soon');
              }}
              onDeleteConversation={async () => {
                if (window.confirm('Are you sure you want to delete this conversation?')) {
                  try {
                    await chatService.deleteConversation(selectedConversation.id);
                    setSelectedConversation(null);
                    loadConversations();
                    toast.success('Conversation deleted');
                  } catch (error) {
                    console.error('Failed to delete conversation:', error);
                    toast.error('Failed to delete conversation');
                  }
                }
              }}
            />

            {/* Messages */}
            <ChatMessages
              messages={messages}
              typingUsers={typingUsers}
              currentUserId={user.id}
              onLoadMore={handleLoadMore}
              hasMore={hasMore}
              loading={loading}
            />

            {/* Input */}
            <ChatInput
              onSendMessage={handleSendMessage}
              onTyping={handleTyping}
              disabled={!selectedConversation || loading}
            />
          </div>
        ) : (
          // Empty state
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No conversation selected</h3>
            <p className="text-gray-500 text-center max-w-md mb-6">
              Select a conversation from the sidebar or create a new group to start chatting with your team members and veterinarians.
            </p>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Farm Team Members</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span>Veterinarians</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span>Group Chats</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Call Modal */}
      <CallModal
        isOpen={showCallModal}
        onClose={() => setShowCallModal(false)}
        callType={callData?.type || 'audio'}
        isIncoming={callData?.isIncoming || false}
        caller={callData?.caller}
        participants={callData?.participants || []}
        onAccept={handleAcceptCall}
        onDecline={handleDeclineCall}
        onEnd={handleEndCall}
      />
    </PageLayout>
  );
};


const ConnectionStatus: React.FC<{
  connectionState: 'disconnected' | 'connecting' | 'connected';
  onReconnect: () => void;
}> = ({ connectionState, onReconnect }) => {
  const [isVisible, setIsVisible] = useState(true);
  
  // Auto-hide success messages after 3 seconds
  useEffect(() => {
    if (connectionState === 'connected') {
      const timer = setTimeout(() => {
        setIsVisible(false);
      }, 3000);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(true);
    }
  }, [connectionState]);

  if (!isVisible) return null;

  return (
    <div className="absolute top-4 right-4 z-50">
      {connectionState === 'connecting' && (
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 animate-pulse">
          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-yellow-700"></div>
          <span>Connecting to chat...</span>
        </div>
      )}
      
      {connectionState === 'connected' && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
          <div className="w-3 h-3 bg-green-600 rounded-full"></div>
          <span>Chat connected</span>
        </div>
      )}
      
      {connectionState === 'disconnected' && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg shadow-lg flex items-center gap-2">
          <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse"></div>
          <span>Chat disconnected</span>
          <button
            onClick={onReconnect}
            className="ml-2 text-sm bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
          >
            Reconnect
          </button>
        </div>
      )}
    </div>
  );
};

export default MessagesPage;









// import React, { useState, useEffect, useCallback } from 'react';
// import PageLayout from '../layout/PageLayout';
// import { useChat } from '../hooks/useChat';
// import { useSocket } from '../hooks/useSocket';
// import { chatService } from '../services/chat.service';
// import { socketService } from '../services/socket.service';


// import { toast } from 'react-toastify';
// import useStore from '../state/store';
// import type { Conversation, User } from '../types/chat.types';
// import ChatSidebar from '../components/Chat/ChatSidebar';
// import ChatHeader from '../components/Chat/ChatHeader';
// import ChatMessages from '../components/Chat/ChatMessages';
// import ChatInput from '../components/Chat/ChatInput';
// import CallModal from '../components/Chat/CallModal';

// const MessagesPage: React.FC = () => {
//   const { user } = useStore();

//   const chatUser = user ? {
//     ...user,
//     avatar: user.avatar || undefined
//   } : null;
  
//   const { isConnected } = useSocket();
//   const {
//     conversations,
//     selectedConversation,
//     messages,
//     loading,
//     hasMore,
//     typingUsers,
//     availableUsers,
//     farmUsers,
//     loadConversations,
//     loadMessages,
//     sendMessage,
//     createGroup,
//     setSelectedConversation,
//     startTyping,
//     stopTyping,
//   } = useChat();

//   const [showCallModal, setShowCallModal] = useState(false);
//   const [callData, setCallData] = useState<{
//     type: 'audio' | 'video';
//     isIncoming: boolean;
//     caller?: User;
//     participants: User[];
//     callId?: string;
//   } | null>(null);
//   const [isTyping, setIsTyping] = useState(false);
//   const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout>();

//   // Load conversations on mount
//   useEffect(() => {
//     loadConversations();
//   }, []);

//   // Setup socket listeners
//   useEffect(() => {
//     const handleIncomingCall = (data: any) => {
//       setCallData({
//         type: data.callType,
//         isIncoming: true,
//         caller: data.caller,
//         participants: [data.caller],
//         callId: data.callId,
//       });
//       setShowCallModal(true);
//     };

//     socketService.on('incoming_call', handleIncomingCall);

//     return () => {
//       socketService.off('incoming_call', handleIncomingCall);
//     };
//   }, []);

//   // Handle conversation selection
//   const handleSelectConversation = useCallback((conversation: Conversation) => {
//     setSelectedConversation(conversation);
//     loadMessages(conversation.id);
//   }, [setSelectedConversation, loadMessages]);

//   // Handle sending message
//   const handleSendMessage = async (content: string, type: any, file?: File) => {
//     if (!selectedConversation || !content.trim()) return;

//     try {
//       await sendMessage(content, type, file);
//       setIsTyping(false);
//       if (typingTimeout) clearTimeout(typingTimeout);
//     } catch (error) {
//       console.error('Failed to send message:', error);
//       toast.error('Failed to send message');
//     }
//   };

//   // Handle typing
//   const handleTyping = useCallback((isTyping: boolean) => {
//     if (!selectedConversation) return;

//     if (isTyping) {
//       startTyping(selectedConversation.id);
//       setIsTyping(true);
      
//       // Clear existing timeout
//       if (typingTimeout) clearTimeout(typingTimeout);
      
//       // Set timeout to stop typing after 2 seconds
//       const timeout = setTimeout(() => {
//         setIsTyping(false);
//         stopTyping(selectedConversation.id);
//       }, 2000);
      
//       setTypingTimeout(timeout);
//     } else {
//       setIsTyping(false);
//       stopTyping(selectedConversation.id);
//       if (typingTimeout) clearTimeout(typingTimeout);
//     }
//   }, [selectedConversation, startTyping, stopTyping, typingTimeout]);

//   // Handle starting call
//   const handleStartCall = async (type: 'audio' | 'video') => {
//     if (!selectedConversation || !user) return;

//     try {
//       const call = await chatService.startCall(selectedConversation.id, type);
      
//       setCallData({
//         type,
//         isIncoming: false,
//         participants: selectedConversation.participants
//           .filter(p => p.userId !== user.id)
//           .map(p => p.user),
//         callId: call.callId,
//       });
//       setShowCallModal(true);
//     } catch (error) {
//       console.error('Failed to start call:', error);
//       toast.error('Failed to start call');
//     }
//   };

//   // Handle call actions
//   const handleAcceptCall = async () => {
//     if (!callData?.callId) return;

//     try {
//       await chatService.answerCall(callData.callId, true);
//       setCallData(prev => prev ? { ...prev, isIncoming: false } : null);
//     } catch (error) {
//       console.error('Failed to accept call:', error);
//       toast.error('Failed to accept call');
//       setShowCallModal(false);
//     }
//   };

//   const handleDeclineCall = async () => {
//     if (!callData?.callId) return;

//     try {
//       await chatService.answerCall(callData.callId, false);
//       setShowCallModal(false);
//       setCallData(null);
//     } catch (error) {
//       console.error('Failed to decline call:', error);
//       toast.error('Failed to decline call');
//     } finally {
//       setShowCallModal(false);
//       setCallData(null);
//     }
//   };

//   const handleEndCall = async () => {
//     if (!callData?.callId) return;

//     try {
//       await chatService.endCall(callData.callId, 'User ended the call');
//     } catch (error) {
//       console.error('Failed to end call:', error);
//     } finally {
//       setShowCallModal(false);
//       setCallData(null);
//     }
//   };

//   // Load more messages
//   const handleLoadMore = () => {
//     if (selectedConversation && messages.length > 0 && hasMore && !loading) {
//       const oldestMessage = messages[0];
//       loadMessages(selectedConversation.id, oldestMessage.createdAt);
//     }
//   };

//   // Create group
//   const handleCreateGroup = async (groupName: string, participantIds: string[]) => {
//     try {
//       await createGroup(groupName, participantIds);
//       toast.success('Group created successfully');
//     } catch (error) {
//       console.error('Failed to create group:', error);
//       toast.error('Failed to create group');
//     }
//   };

//   // Add participants to group
//   const handleAddParticipants = async (conversationId: string, participantIds: string[]) => {
//     try {
//       await chatService.addParticipants(conversationId, participantIds);
//       toast.success('Participants added successfully');
      
//       // Reload conversation
//       if (selectedConversation?.id === conversationId) {
//         const updatedConversation = await chatService.getConversation(conversationId);
//         setSelectedConversation(updatedConversation);
//       }
//     } catch (error) {
//       console.error('Failed to add participants:', error);
//       toast.error('Failed to add participants');
//     }
//   };

//   if (!user) {
//     return (
//       <PageLayout>
//         <div className="flex items-center justify-center h-full">
//           <p className="text-gray-500">Please login to use chat</p>
//         </div>
//       </PageLayout>
//     );
//   }

//   return (
//     <PageLayout>
//       <div className="flex h-[calc(100vh-4rem)] bg-[#F6FAF8] rounded-lg overflow-hidden">
//         {/* Socket connection status */}
//         {!isConnected && (
//           <div className="absolute top-22 right-4 z-10 bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-2 rounded-lg shadow-lg">
//             Reconnecting to chat server...
//           </div>
//         )}

//         {/* Sidebar */}
//         <ChatSidebar
//           conversations={conversations}
//           selectedConversation={selectedConversation}
//           availableUsers={availableUsers}
//           farmUsers={farmUsers}
//           onSelectConversation={handleSelectConversation}
//           onCreateGroup={handleCreateGroup}
//           onAddParticipants={handleAddParticipants}
//           loading={loading}
//           currentUser={chatUser}
//         />

//         {/* Main chat area */}
//         {selectedConversation ? (
//           <div className="flex-1 flex flex-col">
//             {/* Header */}
//             <ChatHeader
//               conversation={selectedConversation}
//               onStartCall={handleStartCall}
//               currentUser={chatUser}
//               onEditGroup={() => {
//                 // Implement edit group modal
//                 toast.info('Edit group feature coming soon');
//               }}
//               onAddParticipants={() => {
//                 // Implement add participants modal
//                 toast.info('Add participants feature coming soon');
//               }}
//               onDeleteConversation={async () => {
//                 if (window.confirm('Are you sure you want to delete this conversation?')) {
//                   try {
//                     await chatService.deleteConversation(selectedConversation.id);
//                     setSelectedConversation(null);
//                     loadConversations();
//                     toast.success('Conversation deleted');
//                   } catch (error) {
//                     console.error('Failed to delete conversation:', error);
//                     toast.error('Failed to delete conversation');
//                   }
//                 }
//               }}
//             />

//             {/* Messages */}
//             <ChatMessages
//               messages={messages}
//               typingUsers={typingUsers}
//               currentUserId={user.id}
//               onLoadMore={handleLoadMore}
//               hasMore={hasMore}
//               loading={loading}
//             />

//             {/* Input */}
//             <ChatInput
//               onSendMessage={handleSendMessage}
//               onTyping={handleTyping}
//               disabled={!selectedConversation || loading}
//             />
//           </div>
//         ) : (
//           // Empty state
//           <div className="flex-1 flex flex-col items-center justify-center p-8">
//             <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mb-6">
//               <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
//               </svg>
//             </div>
//             <h3 className="text-xl font-semibold text-gray-700 mb-2">No conversation selected</h3>
//             <p className="text-gray-500 text-center max-w-md mb-6">
//               Select a conversation from the sidebar or create a new group to start chatting with your team members and veterinarians.
//             </p>
//             <div className="flex items-center gap-4 text-sm text-gray-600">
//               <div className="flex items-center gap-2">
//                 <div className="w-2 h-2 bg-green-500 rounded-full"></div>
//                 <span>Farm Team Members</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
//                 <span>Veterinarians</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
//                 <span>Group Chats</span>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>

//       {/* Call Modal */}
//       <CallModal
//         isOpen={showCallModal}
//         onClose={() => setShowCallModal(false)}
//         callType={callData?.type || 'audio'}
//         isIncoming={callData?.isIncoming || false}
//         caller={callData?.caller}
//         participants={callData?.participants || []}
//         onAccept={handleAcceptCall}
//         onDecline={handleDeclineCall}
//         onEnd={handleEndCall}
//       />
//     </PageLayout>
//   );
// };

// export default MessagesPage;
