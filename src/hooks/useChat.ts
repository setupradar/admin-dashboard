import { useState, useEffect, useCallback, useRef } from 'react';
import { chatService } from '../services/chat.service';
import { socketService } from '../services/socket.service';
import useStore from '../state/store';
import type { Conversation, CreateConversationDto, CreateMessageDto, Message, User } from '../types/chat.types';

export const useChat = () => {
  const { user } = useStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [availableUsers, setAvailableUsers] = useState<User[]>([]);
  const [farmUsers, setFarmUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Load available users
  useEffect(() => {
    const loadUsers = async () => {
      if (!user?.companyId) return;

      try {
        setError(null);
        const [regularUsers, farmStaff] = await Promise.all([
          chatService.getAvailableUsers().catch(err => {
            console.error('Failed to load available users:', err);
            return [];
          }),
          chatService.getFarmUsers(user.companyId).catch(err => {
            console.error('Failed to load farm users:', err);
            return [];
          })
        ]);
        
        setAvailableUsers(regularUsers);
        setFarmUsers(farmStaff);
      } catch (err: any) {
        setError(err.message || 'Failed to load users');
        console.error('Error loading users:', err);
      }
    };

    loadUsers();
  }, [user?.companyId]);

  // Load conversations
  const loadConversations = async () => {
    try {
      setLoading(true);
      const data = await chatService.getConversations();
      setConversations(data);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load messages
  const loadMessages = async (conversationId: string, before?: string) => {
    try {
      setLoading(true);
      const data = await chatService.getMessages(conversationId, before);
      
      if (before) {
        setMessages(prev => [...data.messages, ...prev]);
      } else {
        setMessages(data.messages);
      }
      
      setHasMore(data.hasMore);
      
      // Mark messages as read
      const unreadMessages = data.messages.filter((msg: Message) => 
        !msg.isRead && msg.senderId !== user?.id
      );
      
      if (unreadMessages.length > 0) {
        const messageIds = unreadMessages.map((msg: Message) => msg.id);
        await chatService.markAsRead(messageIds);
        socketService.readMessages({ conversationId, messageIds });
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  // Send message
  const sendMessage = async (content: string, type: 'TEXT' | 'IMAGE' | 'FILE' = 'TEXT', file?: File) => {
    if (!selectedConversation || !user) return;

    try {
      const messageData: CreateMessageDto = {
        conversationId: selectedConversation.id,
        content,
        messageType: type,
      };

      let newMessage: Message;

      if (file) {
        const formData = new FormData();
        formData.append('content', content);
        formData.append('messageType', type);
        formData.append('file', file);
        
        newMessage = await chatService.sendMessageWithFile(selectedConversation.id, formData);
      } else {
        newMessage = await chatService.sendMessage(messageData);
      }

      // Update local state
      setMessages(prev => [...prev, newMessage]);
      
      // Update conversation list with new last message
      setConversations(prev => 
        prev.map(conv => 
          conv.id === selectedConversation.id 
            ? { ...conv, lastMessage: newMessage, lastMessageAt: newMessage.createdAt }
            : conv
        )
      );

      // Send via socket
      socketService.sendMessage({
        ...messageData,
        messageId: newMessage.id,
        senderId: user.id,
        createdAt: newMessage.createdAt
      });

      return newMessage;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  };

  // Create conversation
  const createConversation = async (data: CreateConversationDto) => {
    try {
      const conversation = await chatService.createConversation(data);
      setConversations(prev => [conversation, ...prev]);
      setSelectedConversation(conversation);
      return conversation;
    } catch (error) {
      console.error('Failed to create conversation:', error);
      throw error;
    }
  };

  // Create group conversation
  const createGroup = async (groupName: string, participantIds: string[], groupImage?: string) => {
    return createConversation({
      participantIds,
      isGroup: true,
      groupName,
      groupImage
    });
  };

  // Start typing
  const startTyping = useCallback((conversationId: string) => {
    socketService.typing({ conversationId, isTyping: true });
  }, []);

  // Stop typing
  const stopTyping = useCallback((conversationId: string) => {
    socketService.typing({ conversationId, isTyping: false });
  }, []);

  // Handle socket events
  useEffect(() => {
    const handleNewMessage = (data: { message: Message; conversationId: string }) => {
      if (data.conversationId === selectedConversation?.id) {
        setMessages(prev => [...prev, data.message]);
        
        // Mark as read if it's our conversation
        if (data.message.senderId !== user?.id) {
          chatService.markAsRead([data.message.id]);
        }
      }

      // Update conversation list
      setConversations(prev => 
        prev.map(conv => 
          conv.id === data.conversationId 
            ? { ...conv, lastMessage: data.message, lastMessageAt: data.message.createdAt }
            : conv
        )
      );
    };

    const handleTyping = (data: { conversationId: string; userId: string; isTyping: boolean }) => {
      if (data.conversationId === selectedConversation?.id) {
        setTypingUsers(prev => {
          const newSet = new Set(prev);
          if (data.isTyping) {
            newSet.add(data.userId);
          } else {
            newSet.delete(data.userId);
          }
          return newSet;
        });
      }
    };

    const handleMessageRead = (data: { conversationId: string; userId: string; messageIds: string[] }) => {
      if (data.conversationId === selectedConversation?.id && user?.id !== data.userId) {
        setMessages(prev =>
          prev.map(msg =>
            data.messageIds.includes(msg.id) ? { ...msg, isRead: true } : msg
          )
        );
      }
    };

    socketService.on('new_message', handleNewMessage);
    socketService.on('typing_indicator', handleTyping);
    socketService.on('message_read', handleMessageRead);

    return () => {
      socketService.off('new_message', handleNewMessage);
      socketService.off('typing_indicator', handleTyping);
      socketService.off('message_read', handleMessageRead);
    };
  }, [selectedConversation?.id, user?.id]);

  return {
    conversations,
    selectedConversation,
    messages,
    loading,
    hasMore,
    typingUsers,
    availableUsers,
    farmUsers,
    error,
    loadConversations,
    loadMessages,
    sendMessage,
    createConversation,
    createGroup,
    setSelectedConversation,
    startTyping,
    stopTyping,
  };
};

// import { useState, useEffect, useCallback, useRef } from 'react';;
// import { chatService } from '../services/chat.service';
// import { socketService } from '../services/socket.service';
// import useStore from '../state/store';
// import type { Conversation, CreateConversationDto, CreateMessageDto, Message, User } from '../types/chat.types';


// export const useChat = () => {
//   const { user } = useStore();
//   const [conversations, setConversations] = useState<Conversation[]>([]);
//   const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
//   const [messages, setMessages] = useState<Message[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [hasMore, setHasMore] = useState(true);
//   const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
//   const [availableUsers, setAvailableUsers] = useState<User[]>([]);
//   const [farmUsers, setFarmUsers] = useState<User[]>([]);

//   // Load available users
//   useEffect(() => {
//     if (user?.companyId) {
//       loadAvailableUsers();
//       loadFarmUsers();
//     }
//   }, [user?.companyId]);

//   const loadAvailableUsers = async () => {
//     try {
//       const users = await chatService.getAvailableUsers();
//       setAvailableUsers(users);
//     } catch (error) {
//       console.error('Failed to load users:', error);
//     }
//   };

//   const loadFarmUsers = async () => {
//     try {
//       if (!user?.companyId) return;
//       const users = await chatService.getFarmUsers(user.companyId);
//       setFarmUsers(users);
//     } catch (error) {
//       console.error('Failed to load farm users:', error);
//     }
//   };

//   // Load conversations
//   const loadConversations = async () => {
//     try {
//       setLoading(true);
//       const data = await chatService.getConversations();
//       setConversations(data);
//     } catch (error) {
//       console.error('Failed to load conversations:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Load messages
//   const loadMessages = async (conversationId: string, before?: string) => {
//     try {
//       setLoading(true);
//       const data = await chatService.getMessages(conversationId, before);
      
//       if (before) {
//         setMessages(prev => [...data.messages, ...prev]);
//       } else {
//         setMessages(data.messages);
//       }
      
//       setHasMore(data.hasMore);
      
//       // Mark messages as read
//       const unreadMessages = data.messages.filter((msg: Message) => 
//         !msg.isRead && msg.senderId !== user?.id
//       );
      
//       if (unreadMessages.length > 0) {
//         const messageIds = unreadMessages.map((msg: Message) => msg.id);
//         await chatService.markAsRead(messageIds);
//         socketService.readMessages({ conversationId, messageIds });
//       }
//     } catch (error) {
//       console.error('Failed to load messages:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Send message
//   const sendMessage = async (content: string, type: 'TEXT' | 'IMAGE' | 'FILE' = 'TEXT', file?: File) => {
//     if (!selectedConversation || !user) return;

//     try {
//       const messageData: CreateMessageDto = {
//         conversationId: selectedConversation.id,
//         content,
//         messageType: type,
//       };

//       let newMessage: Message;

//       if (file) {
//         const formData = new FormData();
//         formData.append('content', content);
//         formData.append('messageType', type);
//         formData.append('file', file);
        
//         newMessage = await chatService.sendMessageWithFile(selectedConversation.id, formData);
//       } else {
//         newMessage = await chatService.sendMessage(messageData);
//       }

//       // Update local state
//       setMessages(prev => [...prev, newMessage]);
      
//       // Update conversation list with new last message
//       setConversations(prev => 
//         prev.map(conv => 
//           conv.id === selectedConversation.id 
//             ? { ...conv, lastMessage: newMessage, lastMessageAt: newMessage.createdAt }
//             : conv
//         )
//       );

//       // Send via socket
//       socketService.sendMessage({
//         ...messageData,
//         messageId: newMessage.id,
//         senderId: user.id,
//         createdAt: newMessage.createdAt
//       });

//       return newMessage;
//     } catch (error) {
//       console.error('Failed to send message:', error);
//       throw error;
//     }
//   };

//   // Create conversation
//   const createConversation = async (data: CreateConversationDto) => {
//     try {
//       const conversation = await chatService.createConversation(data);
//       setConversations(prev => [conversation, ...prev]);
//       setSelectedConversation(conversation);
//       return conversation;
//     } catch (error) {
//       console.error('Failed to create conversation:', error);
//       throw error;
//     }
//   };

//   // Create group conversation
//   const createGroup = async (groupName: string, participantIds: string[], groupImage?: string) => {
//     return createConversation({
//       participantIds,
//       isGroup: true,
//       groupName,
//       groupImage
//     });
//   };

//   // Start typing
//   const startTyping = useCallback((conversationId: string) => {
//     socketService.typing({ conversationId, isTyping: true });
//   }, []);

//   // Stop typing
//   const stopTyping = useCallback((conversationId: string) => {
//     socketService.typing({ conversationId, isTyping: false });
//   }, []);

//   // Handle socket events
//   useEffect(() => {
//     const handleNewMessage = (data: { message: Message; conversationId: string }) => {
//       if (data.conversationId === selectedConversation?.id) {
//         setMessages(prev => [...prev, data.message]);
        
//         // Mark as read if it's our conversation
//         if (data.message.senderId !== user?.id) {
//           chatService.markAsRead([data.message.id]);
//         }
//       }

//       // Update conversation list
//       setConversations(prev => 
//         prev.map(conv => 
//           conv.id === data.conversationId 
//             ? { ...conv, lastMessage: data.message, lastMessageAt: data.message.createdAt }
//             : conv
//         )
//       );
//     };

//     const handleTyping = (data: { conversationId: string; userId: string; isTyping: boolean }) => {
//       if (data.conversationId === selectedConversation?.id) {
//         setTypingUsers(prev => {
//           const newSet = new Set(prev);
//           if (data.isTyping) {
//             newSet.add(data.userId);
//           } else {
//             newSet.delete(data.userId);
//           }
//           return newSet;
//         });
//       }
//     };

//     const handleMessageRead = (data: { conversationId: string; userId: string; messageIds: string[] }) => {
//       if (data.conversationId === selectedConversation?.id && user?.id !== data.userId) {
//         setMessages(prev =>
//           prev.map(msg =>
//             data.messageIds.includes(msg.id) ? { ...msg, isRead: true } : msg
//           )
//         );
//       }
//     };

//     socketService.on('new_message', handleNewMessage);
//     socketService.on('typing_indicator', handleTyping);
//     socketService.on('message_read', handleMessageRead);

//     return () => {
//       socketService.off('new_message', handleNewMessage);
//       socketService.off('typing_indicator', handleTyping);
//       socketService.off('message_read', handleMessageRead);
//     };
//   }, [selectedConversation?.id, user?.id]);

//   return {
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
//     createConversation,
//     createGroup,
//     setSelectedConversation,
//     startTyping,
//     stopTyping,
//   };
// };