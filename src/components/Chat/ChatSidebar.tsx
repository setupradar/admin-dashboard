import React, { useEffect, useMemo, useState } from 'react';
import { Search, Users, Plus } from 'lucide-react';
import type { User as UserType, Conversation } from '../../types/chat.types';
import { formatDate } from '../../utils/date.utils';
import { getConversationAvatar, getUserAvatar } from '../../utils/avatar.utils';
import CreateGroupModal from './CreateGroupModal';
import AddParticipantsModal from './AddParticipantsModal';

interface ChatSidebarProps {
  conversations: Conversation[];
  selectedConversation: Conversation | null;
  availableUsers: UserType[];
  onSelectConversation: (conversation: Conversation) => void;
  onCreateGroup: (groupName: string, participantIds: string[]) => Promise<void>;
  onAddParticipants: (conversationId: string, participantIds: string[]) => Promise<void>;
  onStartDirectMessage: (userId: string) => Promise<void>;
  loading?: boolean;
  initialLoad?: boolean;
  currentUser: UserType | null;
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  conversations,
  selectedConversation,
  availableUsers,
  onSelectConversation,
  onCreateGroup,
  onAddParticipants,
  onStartDirectMessage,
  currentUser,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [showAddParticipants, setShowAddParticipants] = useState(false);
  const [activeTab, setActiveTab] = useState<'chats' | 'contacts'>('chats');

  const allContacts = useMemo(() => {
    const map = new Map<string, UserType>();

    availableUsers.forEach(user => {
      if (user?.id && user.id !== currentUser?.id) {
        map.set(user.id, user);
      }
    });

    return Array.from(map.values());
  }, [availableUsers, currentUser]);

  const uniqueConversations = useMemo(() => {
    const map = new Map<string, Conversation>();

    conversations.forEach(conv => {
      if (conv.isGroup) {
        map.set(conv.id, conv);
        return;
      }
      const otherParticipant = conv.participants.find(
        p => p.userId !== currentUser?.id
      );
      if (!otherParticipant) return;
      const userId = otherParticipant.userId;
      const existing = map.get(userId);
      if (
        !existing ||
        new Date(conv.lastMessageAt || 0) >
          new Date(existing.lastMessageAt || 0)
      ) {
        map.set(userId, conv);
      }
    });

    return Array.from(map.values());
  }, [conversations, currentUser]);

  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return uniqueConversations;

    const query = searchQuery.toLowerCase();

    return uniqueConversations.filter(conv => {
      if (conv.isGroup) {
        return conv.groupName?.toLowerCase().includes(query);
      }

      const otherParticipant = conv.participants.find(
        p => p.userId !== currentUser?.id
      );

      return (
        otherParticipant?.user.fullName.toLowerCase().includes(query) ||
        otherParticipant?.user.email?.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, uniqueConversations, currentUser]);
  const filteredContacts = useMemo(() => {
    if (!searchQuery.trim()) return allContacts;

    const query = searchQuery.toLowerCase();
    return allContacts.filter(user =>
      user.fullName?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query) ||
      user.companyName?.toLowerCase().includes(query)
    );
  }, [searchQuery, allContacts]);

  const getConversationName = (conversation: Conversation) => {
    if (conversation.isGroup) {
      return conversation.groupName || 'Group Chat';
    }

    const other = conversation.participants.find(
      p => p.userId !== currentUser?.id
    );
    return other?.user.fullName || 'Unknown User';
  };

  const getLastMessagePreview = (conversation: Conversation) => {
    if (!conversation.lastMessage) return 'No messages yet';

    const prefix =
      conversation.lastMessage.senderId === currentUser?.id ? 'You: ' : '';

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

  const handleContactClick = async (user: UserType) => {
    const existingConv = uniqueConversations.find(conv => {
      if (conv.isGroup) return false;
      return conv.participants.some(p => p.userId === user.id);
    });

    if (existingConv) {
      onSelectConversation(existingConv);
    } else {
      await onStartDirectMessage(user.id);
    }
  };

  // useEffect(() => {
  //   console.log('Conversations (raw):', conversations.length);
  //   console.log('Conversations (unique):', uniqueConversations.length);
  // }, [conversations, uniqueConversations]);

  return (
    <aside className="w-[350px] bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Messages</h2>
          <div className="flex gap-2">
            <button
              onClick={() => setShowCreateGroup(true)}
              className="p-2 hover:bg-gray-100 rounded-full"
            >
              <Users className="w-5 h-5" />
            </button>
            {selectedConversation?.isGroup && (
              <button
                onClick={() => setShowAddParticipants(true)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <Plus className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b mb-4">
          <button
            onClick={() => setActiveTab('chats')}
            className={`flex-1 py-2 ${
              activeTab === 'chats'
                ? 'border-b-2 border-green-600 text-green-600'
                : 'text-gray-500'
            }`}
          >
            Chats
          </button>
          <button
            onClick={() => setActiveTab('contacts')}
            className={`flex-1 py-2 ${
              activeTab === 'contacts'
                ? 'border-b-2 border-green-600 text-green-600'
                : 'text-gray-500'
            }`}
          >
            Contacts ({allContacts.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder={
              activeTab === 'chats' ? 'Search chats...' : 'Search contacts...'
            }
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border rounded-lg text-sm"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {activeTab === 'chats' ? (
          filteredConversations.map(conv => (
            <div
              key={conv.id}
              onClick={() => onSelectConversation(conv)}
              className={`px-4 py-3 flex gap-3 cursor-pointer ${
                selectedConversation?.id === conv.id
                  ? 'bg-green-50'
                  : 'hover:bg-gray-50'
              }`}
            >
              <img
                src={getConversationAvatar(conv, currentUser)}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div className="flex-1 min-w-0">
                <div className="flex justify-between">
                  <p className="font-medium truncate">
                    {getConversationName(conv)}
                  </p>
                  {conv.lastMessageAt && (
                    <span className="text-xs text-gray-400">
                      {formatDate(conv.lastMessageAt, 'relative')}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 truncate">
                  {getLastMessagePreview(conv)}
                </p>
              </div>
              {getUnreadCount(conv) > 0 && (
                <span className="bg-green-600 text-white text-xs rounded-full px-2 h-5 flex items-center">
                  {getUnreadCount(conv)}
                </span>
              )}
            </div>
          ))
        ) : (
          filteredContacts.map(user => (
            <div
              key={user.id}
              onClick={() => handleContactClick(user)}
              className="px-4 py-3 flex gap-3 cursor-pointer hover:bg-gray-50"
            >
              <img
                src={getUserAvatar(user)}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <p className="font-medium">{user.fullName}</p>
                <p className="text-xs text-gray-500 truncate">
                  {user.companyName || user.email}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
      <CreateGroupModal
        isOpen={showCreateGroup}
        onClose={() => setShowCreateGroup(false)}
        availableUsers={allContacts}
        onCreateGroup={onCreateGroup}
      />

      <AddParticipantsModal
        isOpen={showAddParticipants}
        onClose={() => setShowAddParticipants(false)}
        availableUsers={allContacts}
        existingParticipants={
          selectedConversation?.participants.map(p => p.userId) || []
        }
        onAddParticipants={async ids => {
          if (selectedConversation) {
            await onAddParticipants(selectedConversation.id, ids);
            setShowAddParticipants(false);
          }
        }}
      />
    </aside>
  );
};

export default ChatSidebar;