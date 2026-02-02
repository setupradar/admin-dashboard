import React from 'react';

interface TypingIndicatorProps {
  userIds: string[];
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ userIds }) => {
  if (userIds.length === 0) return null;

  return (
    <div className="flex justify-start">
      <div className="max-w-[70%]">
        <div className="bg-[#EAF4F2] text-gray-700 rounded-2xl rounded-bl-sm px-4 py-3">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {userIds.length === 1 ? '1 person is typing' : `${userIds.length} people are typing`}
          </p>
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;