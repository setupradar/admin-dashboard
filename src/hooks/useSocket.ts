import { useEffect, useState, useCallback, useRef } from 'react';
import socketService from '../services/socket.service';
import useStore from '../state/store';

export const useSocket = () => {
  const [connectionState, setConnectionState] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const { v112d } = useStore();
  const mountedRef = useRef(true);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const connectionAttemptRef = useRef<boolean>(false);

  const connectSocket = useCallback(() => {
    // Prevent multiple connection attempts
    if (connectionAttemptRef.current || connectionState === 'connected') {
      console.log('Connection already in progress or connected');
      return;
    }

    if (!v112d) {
      console.warn('No token available for socket connection');
      return;
    }

    try {
      connectionAttemptRef.current = true;
      setConnectionState('connecting');
      console.log('Attempting to connect socket...');
      socketService.connect(v112d);
    } catch (error) {
      console.error('Failed to connect socket:', error);
      if (mountedRef.current) {
        setConnectionState('disconnected');
        connectionAttemptRef.current = false;
      }
    }
  }, [v112d]);

  const disconnectSocket = useCallback(() => {
    connectionAttemptRef.current = false;
    if (socketService.isConnected()) {
      socketService.disconnect();
    }
    setConnectionState('disconnected');
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    // Setup socket listeners - DO THIS FIRST
    const handleConnect = () => {
      console.log('✅ Socket CONNECT event received in hook');
      if (mountedRef.current) {
        setConnectionState('connected');
        connectionAttemptRef.current = false;
      }
    };

    const handleDisconnect = (reason: string) => {
      console.log('❌ Socket DISCONNECT event received:', reason);
      if (mountedRef.current) {
        setConnectionState('disconnected');
        connectionAttemptRef.current = false;
        
        // Only auto-reconnect for unintentional disconnects
        if (reason !== 'io client disconnect' && v112d) {
          if (reconnectTimeoutRef.current) {
            clearTimeout(reconnectTimeoutRef.current);
          }
          reconnectTimeoutRef.current = setTimeout(() => {
            if (mountedRef.current && v112d) {
              connectSocket();
            }
          }, 2000);
        }
      }
    };

    const handleConnectError = (error: Error) => {
      console.error('⚠️ Socket CONNECT_ERROR event received:', error.message);
      if (mountedRef.current) {
        setConnectionState('disconnected');
        connectionAttemptRef.current = false;
        
        // Attempt reconnect on error
        if (v112d) {
          setTimeout(() => {
            if (mountedRef.current) {
              connectSocket();
            }
          }, 3000);
        }
      }
    };

    socketService.on('connect', handleConnect);
    socketService.on('disconnect', handleDisconnect);
    socketService.on('connect_error', handleConnectError);

    if (v112d && !socketService.isConnected()) {
      connectSocket();
    }

    return () => {
      mountedRef.current = false;
      
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      
      socketService.off('connect', handleConnect);
      socketService.off('disconnect', handleDisconnect);
      socketService.off('connect_error', handleConnectError);
    };
  }, [v112d, connectSocket]);

  useEffect(() => {
    const checkSocketStatus = () => {
      if (mountedRef.current) {
        const isSocketConnected = socketService.isConnected();
        if (isSocketConnected && connectionState !== 'connected') {
          console.log('Updating state to connected based on socket status');
          setConnectionState('connected');
          connectionAttemptRef.current = false;
        } else if (!isSocketConnected && connectionState === 'connected') {
          console.log('Updating state to disconnected based on socket status');
          setConnectionState('disconnected');
        }
      }
    };

    // Initial check
    checkSocketStatus();

    // Periodic checks (in case events are missed)
    const interval = setInterval(checkSocketStatus, 5000);

    return () => {
      clearInterval(interval);
    };
  }, [connectionState]);

  return {
    isConnected: connectionState === 'connected',
    isConnecting: connectionState === 'connecting',
    isDisconnected: connectionState === 'disconnected',
    connectionState,
    socketService,
    connect: connectSocket,
    disconnect: disconnectSocket,
  };
};