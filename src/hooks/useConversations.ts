import { useState, useEffect } from 'react';
import { chatService } from '../services/chat.service';
import type { Conversation } from '../types/chat.types';


export const useConversations = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadConversations = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await chatService.getConversations();
      setConversations(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load conversations');
      console.error('Error loading conversations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  const updateConversationLastMessage = (conversationId: string, message: any) => {
    setConversations(prev =>
      prev.map(conv =>
        conv.id === conversationId
          ? { ...conv, lastMessage: message, lastMessageAt: message.createdAt }
          : conv
      )
    );
  };

  const addConversation = (conversation: Conversation) => {
    setConversations(prev => [conversation, ...prev]);
  };

  const removeConversation = (conversationId: string) => {
    setConversations(prev => prev.filter(conv => conv.id !== conversationId));
  };

  return {
    conversations,
    loading,
    error,
    loadConversations,
    updateConversationLastMessage,
    addConversation,
    removeConversation,
  };
};