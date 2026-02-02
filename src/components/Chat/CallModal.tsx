import React, { useEffect, useRef, useState } from 'react';
import { Phone, Video, Mic, MicOff, Volume2, VolumeX, X, Users, PhoneOff } from 'lucide-react';
import type { User } from '../../types/chat.types';


interface CallModalProps {
  isOpen: boolean;
  onClose: () => void;
  callType: 'audio' | 'video';
  isIncoming: boolean;
  caller?: User;
  participants: User[];
  onAccept: () => void;
  onDecline: () => void;
  onEnd: () => void;
  callDuration?: number;
}

const CallModal: React.FC<CallModalProps> = ({
  isOpen,
  onClose,
  callType,
  isIncoming,
  caller,
  participants,
  onAccept,
  onDecline,
  onEnd,
  callDuration,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [time, setTime] = useState(callDuration || 0);
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isOpen && !isIncoming) {
      interval = setInterval(() => {
        setTime(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isOpen, isIncoming]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAccept = () => {
    if (callType === 'video') {
      // Request camera and microphone access
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = stream;
          }
          onAccept();
        })
        .catch(error => {
          console.error('Error accessing media devices:', error);
          alert('Camera and microphone access is required for video calls');
        });
    } else {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(() => onAccept())
        .catch(error => {
          console.error('Error accessing microphone:', error);
          alert('Microphone access is required for audio calls');
        });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-4">
      <div className="relative w-full max-w-4xl h-full max-h-[90vh]">
        {/* Video area */}
        <div className="relative w-full h-full rounded-xl overflow-hidden bg-gray-900">
          {/* Remote video (full screen) */}
          {callType === 'video' && (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}

          {/* Local video (picture-in-picture) */}
          {callType === 'video' && (
            <div className="absolute top-4 right-4 w-48 h-32 rounded-lg overflow-hidden border-2 border-white shadow-lg">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Call info overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black/70 to-transparent">
            {callType === 'audio' && (
              <div className="mb-8">
                <div className="w-32 h-32 rounded-full bg-gray-800 flex items-center justify-center mb-4">
                  {caller?.avatar ? (
                    <img
                      src={caller.avatar}
                      alt={caller.fullName}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <Users className="w-16 h-16 text-gray-400" />
                  )}
                </div>
              </div>
            )}

            <h2 className="text-2xl font-bold text-white mb-2">
              {isIncoming ? caller?.fullName || 'Incoming Call' : participants.map(p => p.fullName).join(', ')}
            </h2>
            
            <p className="text-gray-300 mb-1">
              {isIncoming ? 'Incoming call' : callType === 'audio' ? 'Audio call' : 'Video call'}
            </p>

            {!isIncoming && time > 0 && (
              <p className="text-gray-400 text-lg font-mono">{formatTime(time)}</p>
            )}

            {/* Participants list for group calls */}
            {participants.length > 1 && (
              <div className="mt-4 flex flex-wrap gap-2 justify-center">
                {participants.map(participant => (
                  <div key={participant.id} className="flex items-center gap-2 bg-black/50 px-3 py-1.5 rounded-full">
                    <img
                      src={participant.avatar || 'https://via.placeholder.com/20'}
                      alt={participant.fullName}
                      className="w-5 h-5 rounded-full"
                    />
                    <span className="text-sm text-white">{participant.fullName}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Controls */}
          <div className="absolute bottom-8 left-0 right-0">
            <div className="flex items-center justify-center gap-6">
              {isIncoming ? (
                <>
                  {/* Incoming call controls */}
                  <button
                    onClick={onDecline}
                    className="p-4 bg-red-600 hover:bg-red-700 rounded-full text-white transition-transform hover:scale-105"
                    title="Decline"
                  >
                    <PhoneOff className="w-6 h-6" />
                  </button>

                  <button
                    onClick={handleAccept}
                    className="p-4 bg-green-600 hover:bg-green-700 rounded-full text-white transition-transform hover:scale-105"
                    title="Accept"
                  >
                    {callType === 'audio' ? (
                      <Phone className="w-6 h-6" />
                    ) : (
                      <Video className="w-6 h-6" />
                    )}
                  </button>
                </>
              ) : (
                <>
                  {/* Ongoing call controls */}
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className={`p-4 rounded-full transition-transform hover:scale-105 ${
                      isMuted ? 'bg-red-600 text-white' : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                    title={isMuted ? 'Unmute' : 'Mute'}
                  >
                    {isMuted ? (
                      <MicOff className="w-6 h-6" />
                    ) : (
                      <Mic className="w-6 h-6" />
                    )}
                  </button>

                  <button
                    onClick={() => setIsSpeakerOn(!isSpeakerOn)}
                    className={`p-4 rounded-full transition-transform hover:scale-105 ${
                      !isSpeakerOn ? 'bg-gray-600 text-white' : 'bg-white/20 text-white hover:bg-white/30'
                    }`}
                    title={isSpeakerOn ? 'Turn off speaker' : 'Turn on speaker'}
                  >
                    {isSpeakerOn ? (
                      <Volume2 className="w-6 h-6" />
                    ) : (
                      <VolumeX className="w-6 h-6" />
                    )}
                  </button>

                  <button
                    onClick={onEnd}
                    className="p-4 bg-red-600 hover:bg-red-700 rounded-full text-white transition-transform hover:scale-105"
                    title="End Call"
                  >
                    <PhoneOff className="w-6 h-6" />
                  </button>
                </>
              )}

              {/* Close button */}
              <button
                onClick={onClose}
                className="p-4 bg-white/20 hover:bg-white/30 rounded-full text-white transition-transform hover:scale-105"
                title="Close"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CallModal;