import React, { useEffect, useState } from 'react';
import { useSocket } from '../../hooks/useSocket';

const SocketDebug: React.FC = () => {
  const { isConnected, isConnecting, connectionState, socketService } = useSocket();
  const [socketId, setSocketId] = useState<string>('');


    useEffect(() => {
        const logSocketStatus = () => {
            const status = socketService.getSocketStatus?.();
            console.log('Socket Status:', status);
        };
        
        const interval = setInterval(logSocketStatus, 3000);
        return () => clearInterval(interval);
    }, [socketService]);

  useEffect(() => {
    // Get socket ID directly from socket instance
    const socket = (socketService as any).socket;
    if (socket) {
      setSocketId(socket.id || '');
      
      // Listen for socket id changes
      const handleConnect = () => {
        setSocketId(socket.id || '');
      };
      
      socket.on('connect', handleConnect);
      return () => {
        socket.off('connect', handleConnect);
      };
    }
  }, [socketService, isConnected]);

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-gray-900 text-white p-4 rounded-lg shadow-lg text-sm">
      <div className="font-mono space-y-1">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${
            isConnected ? 'bg-green-500 animate-pulse' : 
            isConnecting ? 'bg-yellow-500 animate-pulse' : 
            'bg-red-500'
          }`}></div>
          <span>Status: {connectionState}</span>
        </div>
        <div>Connected: {isConnected ? '✅ Yes' : '❌ No'}</div>
        <div>Connecting: {isConnecting ? '🔄 Yes' : '⏹️ No'}</div>
        {socketId && (
          <div className="text-xs opacity-75 truncate max-w-[200px]">
            ID: {socketId}
          </div>
        )}
        <div className="pt-2 border-t border-gray-700 mt-2">
          <button
            onClick={() => {
              socketService.disconnect();
              setTimeout(() => {
                const token = localStorage.getItem('v112d');
                if (token) {
                  socketService.connect(token);
                }
              }, 1000);
            }}
            className="w-full px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs"
          >
            Reconnect Socket
          </button>
        </div>
      </div>
    </div>
  );
};

export default SocketDebug;




// import React from 'react';
// import { useSocket } from '../../hooks/useSocket';

// const SocketDebug: React.FC = () => {
//   const { isConnected, isConnecting, connectionState, socketService } = useSocket();

//   return (
//     <div className="fixed bottom-4 right-4 z-50 bg-gray-900 text-white p-4 rounded-lg shadow-lg text-sm">
//       <div className="font-mono space-y-1">
//         <div className="flex items-center gap-2">
//           <div className={`w-2 h-2 rounded-full ${
//             isConnected ? 'bg-green-500' : 
//             isConnecting ? 'bg-yellow-500' : 
//             'bg-red-500'
//           }`}></div>
//           <span>Status: {connectionState}</span>
//         </div>
//         <div>Connected: {isConnected ? '✅ Yes' : '❌ No'}</div>
//         <div>Connecting: {isConnecting ? '🔄 Yes' : '⏹️ No'}</div>
//         <button
//           onClick={() => {
//             const token = localStorage.getItem('v112d');
//             if (token) {
//               socketService.connect(token);
//             }
//           }}
//           className="mt-2 px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs"
//         >
//           Force Reconnect
//         </button>
//       </div>
//     </div>
//   );
// };

// export default SocketDebug;