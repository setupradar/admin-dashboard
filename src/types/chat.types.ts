export interface User {
  id: string;
  fullName: string;
  email?: string;
  phone?: string;
  avatar?: string | null;
  role: string;
  companyName?: string;
  location?: string | null;
  isOnline?: boolean;
  lastLogin?: string;
  bio?: string | null;
  specializations?: string[];
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  messageType: 'TEXT' | 'IMAGE' | 'FILE' | 'AUDIO' | 'VIDEO';
  mediaUrl?: string;
  fileName?: string;
  fileSize?: number;
  isRead: boolean;
  readAt?: string;
  deliveredAt?: string;
  status: 'SENT' | 'DELIVERED' | 'READ' | 'FAILED';
  parentMessageId?: string;
  parentMessage?: Message;
  sender: User;
  reactions: Reaction[];
  createdAt: string;
  updatedAt: string;
}

export interface Reaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  user: User;
  createdAt: string;
}

export interface Conversation {
  id: string;
  isGroup: boolean;
  groupName?: string;
  groupImage?: string;
  groupAdminId?: string;
  lastMessageId?: string;
  lastMessage?: Message;
  lastMessageAt?: string;
  createdAt: string;
  updatedAt: string;
  participants: ConversationParticipant[];
  _count: {
    messages: number;
  };
}

export interface ConversationParticipant {
  id: string;
  conversationId: string;
  userId: string;
  joinedAt: string;
  user: User;
}

export interface Call {
  id: string;
  callId: string;
  conversationId: string;
  initiatorId: string;
  callType: 'audio' | 'video';
  status: 'RINGING' | 'ACTIVE' | 'ENDED' | 'FAILED';
  startedAt: string;
  endedAt?: string;
  duration?: number;
  endReason?: string;
  initiator: User;
  participants: CallParticipant[];
}

export interface CallParticipant {
  id: string;
  callId: string;
  userId: string;
  status: 'RINGING' | 'JOINED' | 'DECLINED' | 'ENDED' | 'LEFT' | 'MISSED';
  joinedAt?: string;
  leftAt?: string;
  user: User;
}

export interface MessageDelivery {
  id: string;
  messageId: string;
  recipientId: string;
  status: 'SENT' | 'DELIVERED' | 'READ';
  deliveredAt?: string;
  readAt?: string;
}

export interface CreateMessageDto {
  conversationId: string;
  content: string;
  messageType: 'TEXT' | 'IMAGE' | 'FILE' | 'AUDIO' | 'VIDEO';
  mediaUrl?: string;
  fileName?: string;
  fileSize?: number;
  parentMessageId?: string;
}

export interface CreateConversationDto {
  participantIds: string[];
  isGroup?: boolean;
  groupName?: string;
  groupImage?: string;
}

export interface SocketEvent {
  type: string;
  data: any;
  timestamp: string;
}

export interface TypingData {
  conversationId: string;
  userId: string;
  isTyping: boolean;
  timestamp: string;
}