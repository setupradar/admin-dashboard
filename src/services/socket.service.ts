import io, { Socket } from 'socket.io-client';
import { toast } from 'react-toastify';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Function[]> = new Map();
  private eventQueue: Array<{event: string, data?: any}> = [];
  private isConnecting = false;

  connect(token?: string) {
    // Don't reconnect if already connecting or connected
    if (this.isConnecting || this.socket?.connected) {
      return;
    }

    const authToken = token || localStorage.getItem('v112d');
    
    if (!authToken) {
      console.warn('No token found for socket connection');
      return;
    }

    // Use your actual backend URL
    const BASE_URL = import.meta.env.VITE_SOCKET_URL || 
                     import.meta.env.VITE_BASE_URL || 
                     'http://localhost:3000';
    
    console.log('Connecting to socket server:', BASE_URL);
    
    this.isConnecting = true;
    
    this.socket = io(BASE_URL, {
      auth: { token: authToken },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    });

    this.setupEventListeners();
  }

  private setupEventListeners() {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('✅ Socket CONNECT event fired. Socket ID:', this.socket?.id);
      this.isConnecting = false;
      
      // Flush queued events
      this.flushEventQueue();
    });

    this.socket.on('disconnect', (reason) => {
      console.log('❌ Socket DISCONNECT event fired. Reason:', reason);
      this.isConnecting = false;
      
      // if (reason === 'io server disconnect') {
      //   // Server initiated disconnect, try to reconnect
      //   setTimeout(() => {
      //     const token = localStorage.getItem('v112d');
      //     if (token) {
      //       this.connect(token);
      //     }
      //   }, 1000);
      // }
    });

    this.socket.on('connect_error', (error) => {
      console.error('⚠️ Socket CONNECT_ERROR event fired:', error.message);
      this.isConnecting = false;
    });

    this.socket.on('ping', () => {
      console.log('📡 Socket ping received');
    });

    this.socket.on('pong', (latency) => {
      console.log('📡 Socket pong received, latency:', latency, 'ms');
    });

    // Message events
    this.socket.on('new_message', (data) => {
      this.notifyListeners('new_message', data);
    });

    this.socket.on('message_delivered', (data) => {
      this.notifyListeners('message_delivered', data);
    });

    this.socket.on('message_read', (data) => {
      this.notifyListeners('message_read', data);
    });

    this.socket.on('typing_indicator', (data) => {
      this.notifyListeners('typing_indicator', data);
    });

    this.socket.on('message_deleted', (data) => {
      this.notifyListeners('message_deleted', data);
    });

    this.socket.on('message_reaction', (data) => {
      this.notifyListeners('message_reaction', data);
    });

    this.socket.on('message_edited', (data) => {
      this.notifyListeners('message_edited', data);
    });

    // Call events
    this.socket.on('incoming_call', (data) => {
      this.notifyListeners('incoming_call', data);
      toast.info(`Incoming ${data.callType} call from ${data.callerName}`);
    });

    this.socket.on('call_started', (data) => {
      this.notifyListeners('call_started', data);
    });

    this.socket.on('call_accepted', (data) => {
      this.notifyListeners('call_accepted', data);
    });

    this.socket.on('call_declined', (data) => {
      this.notifyListeners('call_declined', data);
      toast.info(`${data.declinedBy} declined the call`);
    });

    this.socket.on('call_ended', (data) => {
      this.notifyListeners('call_ended', data);
    });

    // Presence events
    this.socket.on('user_status', (data) => {
      this.notifyListeners('user_status', data);
    });

    // Error events
    this.socket.on('error', (data) => {
      console.error('Socket error:', data);
      toast.error(data.error || 'Socket error occurred');
    });
  }

  private flushEventQueue() {
    while (this.eventQueue.length > 0) {
      const { event, data } = this.eventQueue.shift()!;
      this.emit(event, data);
    }
  }

  emit(event: string, data?: any) {
    if (this.socket?.connected) {
      this.socket.emit(event, data);
    } else {
      console.warn('Socket not connected, queuing event:', event);
      this.eventQueue.push({ event, data });
      
      // Try to reconnect if not already connecting
      if (!this.isConnecting) {
        const token = localStorage.getItem('v112d');
        if (token) {
          this.connect(token);
        }
      }
    }
  }

  on(event: string, callback: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)?.push(callback);
  }

  off(event: string, callback: Function) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  private notifyListeners(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(callback => callback(data));
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.listeners.clear();
      this.eventQueue = [];
      this.isConnecting = false;
    }
  }

  // Convenience methods
  sendMessage(data: any) {
    this.emit('send_message', data);
  }

  typing(data: { conversationId: string; isTyping: boolean }) {
    this.emit('typing', data);
  }

  readMessages(data: { conversationId: string; messageIds: string[] }) {
    this.emit('read_messages', data);
  }

  startCall(data: { conversationId: string; callType: 'audio' | 'video' }) {
    this.emit('start_call', data);
  }

  endCall(data: { callId: string; reason?: string }) {
    this.emit('end_call', data);
  }

  answerCall(data: { callId: string; answer: boolean }) {
    this.emit('call_answer', data);
  }

  updatePresence(data: { status: 'online' | 'offline'; customStatus?: string }) {
    this.emit('update_presence', data);
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  getSocketStatus() {
  return {
    connected: this.socket?.connected || false,
    id: this.socket?.id || null,
    connecting: this.isConnecting,
    listeners: Array.from(this.listeners.keys())
  };
}
}

export const socketService = new SocketService();
export default socketService;




















// import io, { Socket } from 'socket.io-client';
// import { toast } from 'react-toastify';
// // import useStore from '../state/store';




// class SocketService {
//   private socket: Socket | null = null;
//   private listeners: Map<string, Function[]> = new Map();



//   connect() {
//     // const v112d = useStore();
//     // const token = v112d || localStorage.getItem('v112d');   
//     const token = localStorage.getItem('v112d');
//     if (!token) {
//       console.error('No token found for socket connection');
//       return;
//     }

//     const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:5000/api/v1';
    
//     this.socket = io(BASE_URL, {
//       auth: { token },
//       transports: ['websocket', 'polling'],
//       reconnection: true,
//       reconnectionAttempts: 5,
//       reconnectionDelay: 1000,
//     });

//     this.setupEventListeners();
//   }

//   private setupEventListeners() {
//     if (!this.socket) return;

//     this.socket.on('connect', () => {
//       console.log('Socket connected:', this.socket?.id);
//       this.emit('authenticate');
//     });

//     this.socket.on('disconnect', (reason) => {
//       console.log('Socket disconnected:', reason);
//     });

//     this.socket.on('connect_error', (error) => {
//       console.error('Socket connection error:', error.message);
//     });

//     // Message events
//     this.socket.on('new_message', (data) => {
//       this.notifyListeners('new_message', data);
//     });

//     this.socket.on('message_delivered', (data) => {
//       this.notifyListeners('message_delivered', data);
//     });

//     this.socket.on('message_read', (data) => {
//       this.notifyListeners('message_read', data);
//     });

//     this.socket.on('typing_indicator', (data) => {
//       this.notifyListeners('typing_indicator', data);
//     });

//     this.socket.on('message_deleted', (data) => {
//       this.notifyListeners('message_deleted', data);
//     });

//     this.socket.on('message_reaction', (data) => {
//       this.notifyListeners('message_reaction', data);
//     });

//     this.socket.on('message_edited', (data) => {
//       this.notifyListeners('message_edited', data);
//     });

//     // Call events
//     this.socket.on('incoming_call', (data) => {
//       this.notifyListeners('incoming_call', data);
//       toast.info(`Incoming ${data.callType} call from ${data.callerName}`);
//     });

//     this.socket.on('call_started', (data) => {
//       this.notifyListeners('call_started', data);
//     });

//     this.socket.on('call_accepted', (data) => {
//       this.notifyListeners('call_accepted', data);
//     });

//     this.socket.on('call_declined', (data) => {
//       this.notifyListeners('call_declined', data);
//       toast.info(`${data.declinedBy} declined the call`);
//     });

//     this.socket.on('call_ended', (data) => {
//       this.notifyListeners('call_ended', data);
//     });

//     // Presence events
//     this.socket.on('user_status', (data) => {
//       this.notifyListeners('user_status', data);
//     });

//     // Error events
//     this.socket.on('error', (data) => {
//       console.error('Socket error:', data);
//       toast.error(data.error || 'Socket error occurred');
//     });
//   }

//   emit(event: string, data?: any) {
//     if (this.socket?.connected) {
//       this.socket.emit(event, data);
//     } else {
//       console.warn('Socket not connected, queuing event:', event);
//       setTimeout(() => this.emit(event, data), 1000);
//     }
//   }

//   on(event: string, callback: Function) {
//     if (!this.listeners.has(event)) {
//       this.listeners.set(event, []);
//     }
//     this.listeners.get(event)?.push(callback);
//   }

//   off(event: string, callback: Function) {
//     const callbacks = this.listeners.get(event);
//     if (callbacks) {
//       const index = callbacks.indexOf(callback);
//       if (index > -1) {
//         callbacks.splice(index, 1);
//       }
//     }
//   }

//   private notifyListeners(event: string, data: any) {
//     const callbacks = this.listeners.get(event);
//     if (callbacks) {
//       callbacks.forEach(callback => callback(data));
//     }
//   }

//   disconnect() {
//     if (this.socket) {
//       this.socket.disconnect();
//       this.socket = null;
//       this.listeners.clear();
//     }
//   }

//   // Convenience methods
//   sendMessage(data: any) {
//     this.emit('send_message', data);
//   }

//   typing(data: { conversationId: string; isTyping: boolean }) {
//     this.emit('typing', data);
//   }

//   readMessages(data: { conversationId: string; messageIds: string[] }) {
//     this.emit('read_messages', data);
//   }

//   startCall(data: { conversationId: string; callType: 'audio' | 'video' }) {
//     this.emit('start_call', data);
//   }

//   endCall(data: { callId: string; reason?: string }) {
//     this.emit('end_call', data);
//   }

//   answerCall(data: { callId: string; answer: boolean }) {
//     this.emit('call_answer', data);
//   }

//   updatePresence(data: { status: 'online' | 'offline'; customStatus?: string }) {
//     this.emit('update_presence', data);
//   }

//   isConnected(): boolean {
//     return this.socket?.connected || false;
//   }
// }

// export const socketService = new SocketService();
// export default socketService;