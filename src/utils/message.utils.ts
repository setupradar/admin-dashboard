import type { Message } from "../types/chat.types";


export const groupMessagesByDate = (messages: Message[]) => {
  return messages.reduce((groups: { [date: string]: Message[] }, message) => {
    const date = new Date(message.createdAt).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {});
};

export const shouldShowSender = (
  currentMessage: Message,
  previousMessage: Message | null,
  currentUserId: string
): boolean => {
  if (currentMessage.senderId === currentUserId) return false;
  
  if (!previousMessage) return true;
  
  if (previousMessage.senderId !== currentMessage.senderId) return true;
  
  const timeDiff = new Date(currentMessage.createdAt).getTime() - 
                  new Date(previousMessage.createdAt).getTime();
  
  return timeDiff > 5 * 60 * 1000; // 5 minutes
};

export const getMessageStatusIcon = (status: Message['status']) => {
  switch (status) {
    case 'READ':
      return '✓✓';
    case 'DELIVERED':
      return '✓✓';
    case 'SENT':
      return '✓';
    default:
      return '◯';
  }
};

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const isImageFile = (fileName: string): boolean => {
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
  return imageExtensions.some(ext => fileName.toLowerCase().endsWith(ext));
};

export const isVideoFile = (fileName: string): boolean => {
  const videoExtensions = ['.mp4', '.webm', '.ogg', '.mov', '.avi', '.mkv'];
  return videoExtensions.some(ext => fileName.toLowerCase().endsWith(ext));
};

export const getFileIcon = (fileName: string): string => {
  if (isImageFile(fileName)) return '🖼️';
  if (isVideoFile(fileName)) return '🎬';
  
  const extension = fileName.substring(fileName.lastIndexOf('.')).toLowerCase();
  
  switch (extension) {
    case '.pdf': return '📕';
    case '.doc': case '.docx': return '📘';
    case '.xls': case '.xlsx': return '📗';
    case '.ppt': case '.pptx': return '📓';
    case '.zip': case '.rar': return '🗜️';
    case '.mp3': case '.wav': return '🎵';
    default: return '📎';
  }
};