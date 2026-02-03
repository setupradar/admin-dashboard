export const stringToColor = (string: string) => {
  let hash = 0;
  for (let i = 0; i < string.length; i++) {
    hash = string.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const colors = [
    '#FF6B6B', '#4ECDC4', '#FFD166', '#06D6A0', '#118AB2',
    '#EF476F', '#1B9AAA', '#FF9A00', '#7B68EE', '#20B2AA',
    '#FF6347', '#4682B4', '#32CD32', '#DA70D6', '#6495ED',
    '#FF4500', '#9370DB', '#00CED1', '#FF8C00', '#6A5ACD',
  ];
  
  return colors[Math.abs(hash) % colors.length];
};

// Get initials from name
export const getInitials = (name: string): string => {
  if (!name || typeof name !== 'string') return '?';
  
  const trimmed = name.trim();
  if (trimmed.length === 0) return '?';
  
  const parts = trimmed.split(' ').filter(part => part.length > 0);
  
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

// Generate avatar SVG data URI
export const generateAvatar = (initials: string, color?: string, size = 40): string => {
  const avatarColor = color || stringToColor(initials);
  
  return `data:image/svg+xml;base64,${btoa(`
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${size}" height="${size}" fill="${avatarColor}" rx="${size / 2}"/>
      <text 
        x="50%" 
        y="50%" 
        font-family="Arial, sans-serif" 
        font-size="${size * 0.4}" 
        fill="white" 
        text-anchor="middle" 
        dy="0.35em"
        font-weight="bold"
        dominant-baseline="middle"
      >
        ${initials}
      </text>
    </svg>
  `)}`;
};

// Get avatar for user
export const getUserAvatar = (user: any, size = 40): string => {
  // If user has avatar URL, use it
  if (user?.avatar) {
    return user.avatar;
  }
  
  // Generate avatar from name
  const userName = user?.fullName || user?.name || user?.email || 'User';
  const initials = getInitials(userName);
  return generateAvatar(initials, undefined, size);
};

// Get avatar for conversation
export const getConversationAvatar = (
  conversation: any, 
  currentUser: any, 
  size = 40
): string => {
  if (conversation.isGroup) {
    // Group conversation
    if (conversation.groupImage) {
      return conversation.groupImage;
    }
    
    // Generate group avatar
    const groupName = conversation.groupName || 'Group Chat';
    const initials = getInitials(groupName);
    return generateAvatar(initials, '#4F46E5', size); // Indigo color for groups
  }
  
  // Direct conversation - find other participant
  const otherParticipant = conversation.participants?.find(
    (p: any) => p.userId !== currentUser?.id
  );
  
  if (otherParticipant?.user) {
    return getUserAvatar(otherParticipant.user, size);
  }
  
  // Fallback
  return generateAvatar('U', '#9CA3AF', size);
};