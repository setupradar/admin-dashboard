import React, { useEffect, useRef, useState } from 'react';
import { formatDate } from '../../utils/date.utils';
import { FileText, Check, CheckCheck } from 'lucide-react';
import type { Message } from '../../types/chat.types';

interface ChatMessagesProps {
  messages: Message[];
  typingUsers: Set<string>;
  currentUserId: string;
  onLoadMore: () => void;
  hasMore: boolean;
  loading: boolean;
}

const ChatMessages: React.FC<ChatMessagesProps> = ({
  messages,
  typingUsers,
  currentUserId,
  onLoadMore,
  hasMore,
  loading,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNearTop, setIsNearTop] = useState(false);
  const previousScrollHeight = useRef<number | undefined>(undefined);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current && !isNearTop) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isNearTop]);

  // Handle scroll events for infinite loading
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      
      // Check if we're near the top (for loading more messages)
      const atTop = scrollTop < 100;
      setIsNearTop(atTop);
      
      // Load more messages when near top
      if (atTop && hasMore && !loading) {
        previousScrollHeight.current = scrollHeight;
        onLoadMore();
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
    }

    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, [hasMore, loading, onLoadMore]);

  // Restore scroll position after loading more messages
  useEffect(() => {
    if (containerRef.current && previousScrollHeight.current) {
      const newScrollHeight = containerRef.current.scrollHeight;
      const scrollDifference = newScrollHeight - previousScrollHeight.current;
      containerRef.current.scrollTop = scrollDifference;
      previousScrollHeight.current = undefined;
    }
  }, [messages.length]);

  // Group messages by date
  const groupedMessages = messages.reduce((groups: { [date: string]: Message[] }, message) => {
    const date = new Date(message.createdAt).toDateString();
    if (!groups[date]) {
      groups[date] = [];
    }
    groups[date].push(message);
    return groups;
  }, {});

  const renderMessageContent = (message: Message) => {
    switch (message.messageType) {
      case 'IMAGE':
        return (
          <div className="max-w-xs">
            <img
              src={message.mediaUrl}
              alt="Shared image"
              className="rounded-lg max-w-full h-auto"
            />
            {message.content && (
              <p className="mt-2 text-sm">{message.content}</p>
            )}
          </div>
        );
      
      case 'VIDEO':
        return (
          <div className="max-w-xs">
            <video
              src={message.mediaUrl}
              controls
              className="rounded-lg max-w-full h-auto"
            />
            {message.content && (
              <p className="mt-2 text-sm">{message.content}</p>
            )}
          </div>
        );
      
      case 'FILE':
        return (
          <div className="bg-gray-100 rounded-lg p-3 max-w-xs">
            <div className="flex items-center gap-2">
              <div className="bg-blue-100 p-2 rounded">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-sm">{message.fileName}</p>
                <p className="text-xs text-gray-500">
                  {message.fileSize ? `${(message.fileSize / 1024 / 1024).toFixed(2)} MB` : 'File'}
                </p>
              </div>
            </div>
            {message.content && (
              <p className="mt-2 text-sm">{message.content}</p>
            )}
          </div>
        );
      
      case 'AUDIO':
        return (
          <div className="max-w-xs">
            <audio src={message.mediaUrl} controls className="w-full" />
            {message.content && (
              <p className="mt-2 text-sm">{message.content}</p>
            )}
          </div>
        );
      
      default:
        return <p className="whitespace-pre-wrap">{message.content}</p>;
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
    >
      {loading && hasMore && (
        <div className="text-center text-gray-500 py-4">
          <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900 mr-2"></div>
          Loading more messages...
        </div>
      )}

      {Object.entries(groupedMessages).map(([date, dateMessages]) => (
        <React.Fragment key={date}>
          {/* Date divider */}
          <div className="flex items-center justify-center my-4">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400 font-medium px-2">
                {formatDate(date, 'full')}
              </span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>
          </div>

          {/* Messages for this date */}
          {dateMessages.map((message, index) => {
            const isMe = message.senderId === currentUserId;
            const showSender = !isMe && (
              index === 0 ||
              dateMessages[index - 1].senderId !== message.senderId ||
              new Date(message.createdAt).getTime() - new Date(dateMessages[index - 1].createdAt).getTime() > 300000
            );

            return (
              <div
                key={message.id}
                className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${
                  showSender ? 'mt-3' : 'mt-1'
                }`}
              >
                <div className={`max-w-[70%] ${isMe ? 'ml-auto' : 'mr-auto'}`}>
                  {/* Sender info for group messages */}
                  {showSender && !isMe && message.sender && (
                    <div className="flex items-center gap-2 mb-1 ml-1">
                      <img
                        src={message.sender.avatar || 'https://via.placeholder.com/20'}
                        alt={message.sender.fullName}
                        className="w-5 h-5 rounded-full"
                      />
                      <span className="text-xs font-medium text-gray-700">
                        {message.sender.fullName}
                      </span>
                    </div>
                  )}

                  {/* Message bubble */}
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm relative ${
                      isMe
                        ? 'bg-[#1D4D4F] text-white rounded-br-sm'
                        : 'bg-[#EAF4F2] text-gray-700 rounded-bl-sm'
                    }`}
                  >
                    {/* Reply to message */}
                    {message.parentMessage && (
                      <div className={`mb-2 p-2 rounded-lg border-l-2 ${
                        isMe ? 'border-white/30 bg-white/10' : 'border-gray-300 bg-white/50'
                      }`}>
                        <p className="text-xs font-medium truncate">
                          {message.parentMessage.sender?.fullName || 'User'}
                        </p>
                        <p className="text-xs truncate">
                          {message.parentMessage.content || '🗨️ Reply'}
                        </p>
                      </div>
                    )}

                    {/* Message content */}
                    {renderMessageContent(message)}

                    {/* Message time and status */}
                    <div className={`flex items-center justify-between mt-1 ${
                      isMe ? 'text-white/70' : 'text-gray-400'
                    }`}>
                      <span className="text-[10px]">
                        {formatDate(message.createdAt, 'time')}
                      </span>
                      
                      {isMe && (
                        <div className="flex items-center gap-1 ml-2">
                          {message.status === 'READ' && (
                            <CheckCheck className="w-3 h-3" />
                          )}
                          {message.status === 'DELIVERED' && (
                            <CheckCheck className="w-3 h-3 opacity-50" />
                          )}
                          {message.status === 'SENT' && (
                            <Check className="w-3 h-3 opacity-50" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </React.Fragment>
      ))}

      {/* Typing indicators */}
      {typingUsers.size > 0 && (
        <div className="flex justify-start">
          <div className="max-w-[70%]">
            <div className="bg-[#EAF4F2] text-gray-700 rounded-2xl rounded-bl-sm px-4 py-3">
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Scroll anchor */}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default ChatMessages;




// import React, { useEffect, useRef } from 'react';
// import { Check, CheckCheck, FileText } from 'lucide-react';
// import type { Message } from '../../types/chat.types';
// import { formatDate } from '../../utils/date.utils';
// import TypingIndicator from './TypingIndicator';

// interface ChatMessagesProps {
//   messages: Message[];
//   typingUsers: Set<string>;
//   currentUserId: string;
//   onLoadMore: () => void;
//   hasMore: boolean;
//   loading: boolean;
// }

// const ChatMessages: React.FC<ChatMessagesProps> = ({
//   messages,
//   typingUsers,
//   currentUserId,
//   onLoadMore,
//   hasMore,
//   loading,
// }) => {
//   const messagesEndRef = useRef<HTMLDivElement>(null);
//   const containerRef = useRef<HTMLDivElement>(null);
//   const previousScrollHeight = useRef<number | undefined>(undefined);

//   // Group messages by date
//   const groupedMessages = messages.reduce((groups: { [date: string]: Message[] }, message) => {
//     const date = new Date(message.createdAt).toDateString();
//     if (!groups[date]) {
//       groups[date] = [];
//     }
//     groups[date].push(message);
//     return groups;
//   }, {});

//   // Scroll to bottom on new messages
//   useEffect(() => {
//     if (messagesEndRef.current) {
//       messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
//     }
//   }, [messages.length]);

//   // Handle infinite scroll
//   useEffect(() => {
//     const handleScroll = () => {
//       if (!containerRef.current || loading || !hasMore) return;

//       const { scrollTop } = containerRef.current;
//       if (scrollTop === 0) {
//         previousScrollHeight.current = containerRef.current.scrollHeight;
//         onLoadMore();
//       }
//     };

//     const container = containerRef.current;
//     if (container) {
//       container.addEventListener('scroll', handleScroll);
//     }

//     return () => {
//       if (container) {
//         container.removeEventListener('scroll', handleScroll);
//       }
//     };
//   }, [loading, hasMore, onLoadMore]);

//   // Restore scroll position after loading more messages
//   useEffect(() => {
//     if (containerRef.current && previousScrollHeight.current) {
//       const newScrollHeight = containerRef.current.scrollHeight;
//       const scrollDifference = newScrollHeight - previousScrollHeight.current;
//       containerRef.current.scrollTop = scrollDifference;
//       previousScrollHeight.current = undefined;
//     }
//   }, [messages.length]);

//   const renderMessageContent = (message: Message) => {
//     switch (message.messageType) {
//       case 'IMAGE':
//         return (
//           <div className="max-w-xs">
//             <img
//               src={message.mediaUrl}
//               alt="Shared image"
//               className="rounded-lg max-w-full h-auto"
//             />
//             {message.content && (
//               <p className="mt-2 text-sm">{message.content}</p>
//             )}
//           </div>
//         );
      
//       case 'VIDEO':
//         return (
//           <div className="max-w-xs">
//             <video
//               src={message.mediaUrl}
//               controls
//               className="rounded-lg max-w-full h-auto"
//             />
//             {message.content && (
//               <p className="mt-2 text-sm">{message.content}</p>
//             )}
//           </div>
//         );
      
//       case 'FILE':
//         return (
//           <div className="bg-gray-100 rounded-lg p-3 max-w-xs">
//             <div className="flex items-center gap-2">
//               <div className="bg-blue-100 p-2 rounded">
//                 <FileText className="w-5 h-5 text-blue-600" />
//               </div>
//               <div className="flex-1">
//                 <p className="font-medium text-sm">{message.fileName}</p>
//                 <p className="text-xs text-gray-500">
//                   {message.fileSize ? `${(message.fileSize / 1024 / 1024).toFixed(2)} MB` : 'File'}
//                 </p>
//               </div>
//             </div>
//             {message.content && (
//               <p className="mt-2 text-sm">{message.content}</p>
//             )}
//           </div>
//         );
      
//       case 'AUDIO':
//         return (
//           <div className="max-w-xs">
//             <audio src={message.mediaUrl} controls className="w-full" />
//             {message.content && (
//               <p className="mt-2 text-sm">{message.content}</p>
//             )}
//           </div>
//         );
      
//       default:
//         return <p className="whitespace-pre-wrap">{message.content}</p>;
//     }
//   };

//   return (
//     <div
//       ref={containerRef}
//       className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
//     >
//       {loading && hasMore && (
//         <div className="text-center text-gray-500 py-4">Loading more messages...</div>
//       )}

//       {Object.entries(groupedMessages).map(([date, dateMessages]) => (
//         <React.Fragment key={date}>
//           {/* Date divider */}
//           <div className="flex items-center justify-center my-4">
//             <div className="flex items-center gap-3">
//               <div className="flex-1 h-px bg-gray-200" />
//               <span className="text-xs text-gray-400 font-medium px-2">
//                 {formatDate(date, 'full')}
//               </span>
//               <div className="flex-1 h-px bg-gray-200" />
//             </div>
//           </div>

//           {/* Messages for this date */}
//           {dateMessages.map((message, index) => {
//             const isMe = message.senderId === currentUserId;
//             const showSender = !isMe && (
//               index === 0 ||
//               dateMessages[index - 1].senderId !== message.senderId ||
//               new Date(message.createdAt).getTime() - new Date(dateMessages[index - 1].createdAt).getTime() > 300000 // 5 minutes
//             );

//             return (
//               <div
//                 key={message.id}
//                 className={`flex ${isMe ? 'justify-end' : 'justify-start'} ${
//                   showSender ? 'mt-3' : 'mt-1'
//                 }`}
//               >
//                 <div className={`max-w-[70%] ${isMe ? 'ml-auto' : 'mr-auto'}`}>
//                   {/* Sender info for group messages */}
//                   {showSender && !isMe && message.sender && (
//                     <div className="flex items-center gap-2 mb-1 ml-1">
//                       <img
//                         src={message.sender.avatar || 'https://via.placeholder.com/20'}
//                         alt={message.sender.fullName}
//                         className="w-5 h-5 rounded-full"
//                       />
//                       <span className="text-xs font-medium text-gray-700">
//                         {message.sender.fullName}
//                       </span>
//                     </div>
//                   )}

//                   {/* Message bubble */}
//                   <div
//                     className={`rounded-2xl px-4 py-3 text-sm relative ${
//                       isMe
//                         ? 'bg-[#1D4D4F] text-white rounded-br-sm'
//                         : 'bg-[#EAF4F2] text-gray-700 rounded-bl-sm'
//                     }`}
//                   >
//                     {/* Reply to message */}
//                     {message.parentMessage && (
//                       <div className={`mb-2 p-2 rounded-lg border-l-2 ${
//                         isMe ? 'border-white/30 bg-white/10' : 'border-gray-300 bg-white/50'
//                       }`}>
//                         <p className="text-xs font-medium truncate">
//                           {message.parentMessage.sender?.fullName || 'User'}
//                         </p>
//                         <p className="text-xs truncate">
//                           {message.parentMessage.content || '🗨️ Reply'}
//                         </p>
//                       </div>
//                     )}

//                     {/* Message content */}
//                     {renderMessageContent(message)}

//                     {/* Message time and status */}
//                     <div className={`flex items-center justify-between mt-1 ${
//                       isMe ? 'text-white/70' : 'text-gray-400'
//                     }`}>
//                       <span className="text-[10px]">
//                         {formatDate(message.createdAt, 'time')}
//                       </span>
                      
//                       {isMe && (
//                         <div className="flex items-center gap-1 ml-2">
//                           {message.status === 'READ' && (
//                             <CheckCheck className="w-3 h-3" />
//                           )}
//                           {message.status === 'DELIVERED' && (
//                             <CheckCheck className="w-3 h-3 opacity-50" />
//                           )}
//                           {message.status === 'SENT' && (
//                             <Check className="w-3 h-3 opacity-50" />
//                           )}
//                         </div>
//                       )}
//                     </div>

//                     {/* Reactions */}
//                     {message.reactions && message.reactions.length > 0 && (
//                       <div className={`absolute -bottom-2 ${
//                         isMe ? 'right-2' : 'left-2'
//                       } flex items-center gap-1 bg-white px-2 py-1 rounded-full border shadow-xs`}>
//                         {message.reactions.slice(0, 3).map(reaction => (
//                           <span key={reaction.id} className="text-xs">
//                             {reaction.emoji}
//                           </span>
//                         ))}
//                         {message.reactions.length > 3 && (
//                           <span className="text-[10px] text-gray-500">
//                             +{message.reactions.length - 3}
//                           </span>
//                         )}
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </div>
//             );
//           })}
//         </React.Fragment>
//       ))}

//       {/* Typing indicators */}
//       {typingUsers.size > 0 && (
//         <TypingIndicator userIds={Array.from(typingUsers)} />
//       )}

//       {/* Scroll anchor */}
//       <div ref={messagesEndRef} />
//     </div>
//   );
// };

// export default ChatMessages;