import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Smile, X, Image, File, Video, Mic } from 'lucide-react';
import EmojiPicker from 'emoji-picker-react';


interface ChatInputProps {
  onSendMessage: (content: string, type: 'TEXT' | 'IMAGE' | 'FILE' | 'VIDEO' | 'AUDIO', file?: File) => Promise<void>;
  onTyping: (isTyping: boolean) => void;
  disabled?: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onTyping,
  disabled = false,
}) => {
  const [message, setMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [replyTo, setReplyTo] = useState<any>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Typing indicators
  useEffect(() => {
    if (message.trim() && !disabled) {
      onTyping(true);
      const timeout = setTimeout(() => onTyping(false), 1000);
      return () => clearTimeout(timeout);
    } else {
      onTyping(false);
    }
  }, [message, onTyping, disabled]);

  const handleSend = async () => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage && !replyTo) return;

    try {
      await onSendMessage(trimmedMessage || '🗨️ Reply', 'TEXT');
      setMessage('');
      setReplyTo(null);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (type: 'image' | 'file' | 'video') => {
    setShowAttachmentMenu(false);
    
    switch (type) {
      case 'image':
        imageInputRef.current?.click();
        break;
      case 'video':
        videoInputRef.current?.click();
        break;
      case 'file':
        fileInputRef.current?.click();
        break;
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'IMAGE' | 'FILE' | 'VIDEO') => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await onSendMessage(message.trim() || '', type, file);
      setMessage('');
      setReplyTo(null);
    } catch (error) {
      console.error('Failed to send file:', error);
    }

    // Reset input
    e.target.value = '';
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      audioChunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioFile = new (window as any).File([audioBlob], `recording_${Date.now()}.webm`, {
          type: 'audio/webm'
        });

        try {
          await onSendMessage(message.trim() || '🎤 Voice message', 'AUDIO', audioFile);
          setMessage('');
          setReplyTo(null);
        } catch (error) {
          console.error('Failed to send audio:', error);
        }

        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
      setRecordingTime(0);

      recordingIntervalRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Failed to start recording:', error);
      alert('Microphone access is required for voice messages');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
    }
  };

  const formatRecordingTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleEmojiClick = (emoji: any) => {
    setMessage(prev => prev + emoji.emoji);
  };

  return (
    <div className="bg-white px-4 py-3 border-t">
      {/* Reply preview */}
      {replyTo && (
        <div className="mb-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-xs font-medium text-gray-700">Replying to {replyTo.sender?.fullName}</p>
              <p className="text-xs text-gray-500 truncate">{replyTo.content}</p>
            </div>
            <button
              onClick={() => setReplyTo(null)}
              className="p-1 hover:bg-gray-200 rounded"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        {/* Attachment button */}
        <div className="relative">
          <button
            onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
            disabled={disabled}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
          >
            <Paperclip className="w-5 h-5 text-gray-400" />
          </button>

          {showAttachmentMenu && (
            <div className="absolute bottom-full left-0 mb-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
              <button
                onClick={() => handleFileSelect('image')}
                className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
              >
                <Image className="w-4 h-4" />
                Photo & Video
              </button>
              <button
                onClick={() => handleFileSelect('video')}
                className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
              >
                <Video className="w-4 h-4" />
                Video Only
              </button>
              <button
                onClick={() => handleFileSelect('file')}
                className="w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
              >
                <File className="w-4 h-4" />
                Document
              </button>
            </div>
          )}

          {/* Hidden file inputs */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*,video/*"
            onChange={(e) => handleFileUpload(e, 'IMAGE')}
            className="hidden"
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            onChange={(e) => handleFileUpload(e, 'VIDEO')}
            className="hidden"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="*"
            onChange={(e) => handleFileUpload(e, 'FILE')}
            className="hidden"
          />
        </div>

        {/* Text input */}
        <div className="flex-1 relative">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder="Type message here..."
            disabled={disabled || isRecording}
            rows={1}
            className="w-full border rounded-lg px-4 py-3 pr-24 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent resize-none disabled:opacity-50"
            style={{ minHeight: '44px', maxHeight: '120px' }}
          />

          {/* Emoji picker button */}
          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            disabled={disabled || isRecording}
            className="absolute right-12 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 rounded"
          >
            <Smile className="w-5 h-5 text-gray-400" />
          </button>

          {/* Emoji picker */}
          {showEmojiPicker && (
            <div className="absolute bottom-full right-0 mb-2 z-50">
              <EmojiPicker onEmojiClick={handleEmojiClick} />
            </div>
          )}

          {/* Recording indicator */}
          {isRecording && (
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              <span className="text-sm font-medium text-red-600">
                {formatRecordingTime(recordingTime)}
              </span>
            </div>
          )}
        </div>

        {/* Voice message or send button */}
        {isRecording ? (
          <button
            onClick={stopRecording}
            className="p-3 bg-red-500 hover:bg-red-600 rounded-full text-white transition-colors"
            title="Stop recording"
          >
            <X className="w-5 h-5" />
          </button>
        ) : message.trim() ? (
          <button
            onClick={handleSend}
            disabled={disabled}
            className="p-3 bg-[#1D4D4F] hover:bg-[#16393a] rounded-full text-white transition-colors disabled:opacity-50"
          >
            <Send className="w-5 h-5" />
          </button>
        ) : (
          <button
            onClick={startRecording}
            disabled={disabled}
            className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600 transition-colors disabled:opacity-50"
            title="Voice message"
          >
            <Mic className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default ChatInput;