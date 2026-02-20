import type { CreateConversationDto, CreateMessageDto } from "../types/chat.types";
import { delRequest, getRequest, patchRequest, postMultipartRequest, postRequest } from "../utils/request.utils";



class ChatService {
  async getAvailableUsers() {
    const response = await getRequest('/chat/available-users');
    return response.data.allUsers || [];
  }

  async getFarmUsers(companyId: string) {
    const response = await getRequest(`/users/vet/farms/${companyId}`);
    return response.data.staff || [];
  }

  
  async getConversations(page = 1, limit = 50) {
    const response = await getRequest('/chat/conversations', {
      page,
      limit
    });
    console.log("conversation is",  response)
    return response.data.conversations || [];
  }

  async getConversation(conversationId: string) {
    const response = await getRequest(`/chat/conversations/${conversationId}`);
    console.log("conversatioin  id is",  response)
    return response.data.conversation;
  }

  async createConversation(data: CreateConversationDto) {
    const response = await postRequest('/chat/conversations', data);
    return response.data.conversation;
  }

  async updateConversation(conversationId: string, data: { groupName?: string; groupImage?: string }) {
    const response = await patchRequest(`/chat/conversations/${conversationId}`, data);
    return response.data.conversation;
  }

  async deleteConversation(conversationId: string) {
    await delRequest(`/chat/conversations/${conversationId}`);
  }

  async addParticipants(conversationId: string, participantIds: string[]) {
    const response = await postRequest(`/chat/conversations/${conversationId}/participants`, {
      participantIds
    });
    return response.data.participants;
  }

  async removeParticipant(conversationId: string, participantId: string) {
    await delRequest(`/chat/conversations/${conversationId}/participants/${participantId}`);
  }

  // Messages
  async getMessages(conversationId: string, before?: string, limit = 50) {
    const response = await getRequest(`/chat/conversations/${conversationId}/messages`, {
      before,
      limit
    });
    return response.data;
  }

  async sendMessage(data: CreateMessageDto) {
    const response = await postRequest('/chat/messages', data);
    return response.data.message;
  }

  async sendMessageWithFile(conversationId: string, formData: FormData) {
    const response = await postMultipartRequest(`/chat/conversations/${conversationId}/messages`, formData);
    return response.data.message;
  }

  async markAsRead(messageIds: string[]) {
    await patchRequest('/chat/messages/read', { messageIds });
  }

  async deleteMessage(messageId: string, deleteForEveryone = false) {
    await delRequest(`/chat/messages/${messageId}`, { deleteForEveryone });
  }

  async addReaction(messageId: string, emoji: string) {
    const response = await postRequest(`/chat/messages/${messageId}/reactions`, { emoji });
    return response.data.reaction;
  }

  async editMessage(messageId: string, content: string) {
    const response = await patchRequest(`/chat/messages/${messageId}`, { content });
    return response.data.message;
  }

  // Calls
  async startCall(conversationId: string, callType: 'audio' | 'video') {
    const response = await postRequest('/chat/calls', {
      conversationId,
      callType
    });
    return response.data.call;
  }

  async endCall(callId: string, reason?: string) {
    const response = await patchRequest(`/chat/calls/${callId}/end`, { reason });
    return response.data.call;
  }

  async answerCall(callId: string, accept: boolean) {
    const response = await patchRequest(`/chat/calls/${callId}/answer`, { accept });
    return response.data;
  }

  // Vet Requests
//   async sendVetRequest(vetId: string, companyId: string, message?: string) {
//     const response = await postRequest(`/chat/vet-requests/${vetId}/${companyId}`, { message });
//     return response.data.vetRequest;
//   }

//   async acceptVetRequest(requestId: string) {
//     const response = await patchRequest(`/chat/vet-requests/${requestId}/accept`, {});
//     return response.data;
//   }

//   async rejectVetRequest(requestId: string, reason?: string) {
//     const response = await patchRequest(`/chat/vet-requests/${requestId}/reject`, { reason });
//     return response.data;
//   }
}

export const chatService = new ChatService();
export default chatService;