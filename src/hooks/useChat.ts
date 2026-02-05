import { useState, useEffect, useCallback } from 'react';
import { chatService } from '../services/chat.service';
import { socketService } from '../services/socket.service';
import useStore from '../state/store';
import type { Conversation, CreateConversationDto, CreateMessageDto, Message, User } from '../types/chat.types';

export const useChat = () => {
  const store = useStore();
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
  const [initialLoad, setInitialLoad] = useState(true);

  const isCacheFresh = () => {
    if (!store.chatConversationsLastFetched) return false;
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    return new Date(store.chatConversationsLastFetched) > fiveMinutesAgo;
  };

  const loadConversations = useCallback(async (forceRefresh = false) => {
    if (!forceRefresh && isCacheFresh() && store.chatConversations.length > 0) {
      // console.log('Using cached conversations');
      setInitialLoad(false);
      return;
    }

    try {
      setLoading(true);
      const data = await chatService.getConversations();
      store.setChatConversations(data);
      setInitialLoad(false);
    } catch (error) {
      console.error('Failed to load conversations:', error);
    } finally {
      setLoading(false);
    }
  }, [store.chatConversations.length, store.chatConversationsLastFetched]);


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
      
      const unreadMessages = data.messages.filter((msg: Message) => 
        !msg.isRead && msg.senderId !== store.user?.id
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
    if (!selectedConversation || !store.user) return;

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
      setMessages(prev => [...prev, newMessage]);
      store.updateChatConversation(selectedConversation.id, {
        lastMessage: newMessage,
        lastMessageAt: newMessage.createdAt
      });

      socketService.sendMessage({
        ...messageData,
        messageId: newMessage.id,
        senderId: store.user.id,
        createdAt: newMessage.createdAt
      });

      return newMessage;
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  };
  
  const startDirectMessage = async (userId: string) => {
    try {
      // Check if conversation already exists with this user
      const existingConv = store.chatConversations.find(conv => {
        if (conv.isGroup) return false;
        
        const otherParticipant = conv.participants.find(p => p.userId !== store.user?.id);
        return otherParticipant?.userId === userId;
      });
      
      if (existingConv) {
        console.log('Found existing conversation:', existingConv.id);
        setSelectedConversation(existingConv);
        loadMessages(existingConv.id);
        return existingConv;
      }
      
      // Create new 1-on-1 conversation
      console.log('Creating new conversation with user:', userId);
      const conversation = await chatService.createConversation({
        participantIds: [userId],
        isGroup: false,
      });
      
      store.addChatConversation(conversation);
      setSelectedConversation(conversation);
      loadMessages(conversation.id);
      
      return conversation;
    } catch (error) {
      console.error('Failed to start direct message:', error);
      throw error;
    }
  };

  // Create conversation
  const createConversation = async (data: CreateConversationDto) => {
    try {
      const conversation = await chatService.createConversation(data);
      store.addChatConversation(conversation);
      setSelectedConversation(conversation);
      return conversation;
    } catch (error) {
      console.error('Failed to create conversation:', error);
      throw error;
    }
  };
  const createGroup = async (groupName: string, participantIds: string[]) => {
    return createConversation({
      participantIds,
      isGroup: true,
      groupName,
    });
  };

  const startTyping = useCallback((conversationId: string) => {
    socketService.typing({ conversationId, isTyping: true });
  }, []);


  const stopTyping = useCallback((conversationId: string) => {
    socketService.typing({ conversationId, isTyping: false });
  }, []);

  useEffect(() => {
    const loadUsers = async () => {
      if (!store.user?.companyId) return;

      try {
        if (store.chatAvailableUsers.length === 0) {
          const users = await chatService.getAvailableUsers();
          store.setChatAvailableUsers(users);
          console.log('Loaded available users for chat', users);
        }

        if (store.chatFarmUsers.length === 0) {
          const farmStaff = await chatService.getFarmUsers(store.user.companyId);
          store.setChatFarmUsers(farmStaff);
          console.log('farmstaffs are', farmStaff)
        }
      } catch (error) {
        console.error('Failed to load users:', error);
      }
    };

    loadUsers();
  }, [store.user?.companyId]);

  // Load conversations on mount
  useEffect(() => {
    loadConversations();
  }, []);

  // Handle socket events
  useEffect(() => {
    const handleNewMessage = (data: { message: Message; conversationId: string }) => {
      if (data.conversationId === selectedConversation?.id) {
        setMessages(prev => [...prev, data.message]);
        
        if (data.message.senderId !== store.user?.id) {
          chatService.markAsRead([data.message.id]);
        }
      }

      // Update conversation cache
      store.updateChatConversation(data.conversationId, {
        lastMessage: data.message,
        lastMessageAt: data.message.createdAt
      });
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

    socketService.on('new_message', handleNewMessage);
    socketService.on('typing_indicator', handleTyping);

    return () => {
      socketService.off('new_message', handleNewMessage);
      socketService.off('typing_indicator', handleTyping);
    };
  }, [selectedConversation?.id, store.user?.id]);

  return {
    conversations: store.chatConversations,
    selectedConversation,
    messages,
    loading,
    hasMore,
    typingUsers,
    startDirectMessage,
    availableUsers: store.chatAvailableUsers,
    farmUsers: store.chatFarmUsers,
    initialLoad,
    loadConversations,
    loadMessages,
    sendMessage,
    createConversation,
    createGroup,
    setSelectedConversation,
    startTyping,
    stopTyping,
    refreshConversations: () => loadConversations(true),
  };
};