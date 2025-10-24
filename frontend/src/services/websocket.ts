import { io, Socket } from 'socket.io-client';
import { toast } from 'react-hot-toast';

class WebSocketService {
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  connect(): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    const serverUrl = process.env.REACT_APP_WS_URL || 'http://localhost:5000';
    
    this.socket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true,
    });

    this.setupEventListeners();
    
    return this.socket;
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    this.socket.on('connect', () => {
      console.log('🔌 Connected to WebSocket server');
      this.reconnectAttempts = 0;
      
      // Join machine tracking room
      this.socket?.emit('join-tracking', {
        userId: localStorage.getItem('userId'),
        timestamp: new Date().toISOString()
      });
    });

    this.socket.on('disconnect', (reason) => {
      console.log('🔌 Disconnected from WebSocket server:', reason);
      
      if (reason === 'io server disconnect') {
        // Server initiated disconnect, try to reconnect
        this.handleReconnect();
      }
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔌 WebSocket connection error:', error);
      this.handleReconnect();
    });

    this.socket.on('machine-update', (data) => {
      console.log('📍 Machine update received:', data);
      this.handleMachineUpdate(data);
    });

    this.socket.on('location-update', (data) => {
      console.log('🗺️ Location update received:', data);
      this.handleLocationUpdate(data);
    });

    this.socket.on('alert-created', (alert) => {
      console.log('🚨 New alert created:', alert);
      this.handleNewAlert(alert);
    });

    this.socket.on('alert-updated', (alert) => {
      console.log('🚨 Alert updated:', alert);
      this.handleAlertUpdate(alert);
    });
  }

  private handleReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('🔌 Max reconnection attempts reached');
      toast.error('Connection lost. Please refresh the page.');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    
    console.log(`🔌 Attempting to reconnect in ${delay}ms (attempt ${this.reconnectAttempts})`);
    
    setTimeout(() => {
      this.connect();
    }, delay);
  }

  private handleMachineUpdate(data: any): void {
    // Emit custom event for components to listen
    window.dispatchEvent(new CustomEvent('machine-update', { detail: data }));
  }

  private handleLocationUpdate(data: any): void {
    // Emit custom event for components to listen
    window.dispatchEvent(new CustomEvent('location-update', { detail: data }));
  }

  private handleNewAlert(alert: any): void {
    // Show toast notification for critical alerts
    if (alert.severity === 'critical') {
      toast.error(`🚨 Critical Alert: ${alert.title}`, {
        duration: 10000,
        position: 'top-right',
      });
    } else if (alert.severity === 'high') {
      toast.error(`⚠️ High Priority Alert: ${alert.title}`, {
        duration: 8000,
        position: 'top-right',
      });
    } else {
      toast(`ℹ️ New Alert: ${alert.title}`, {
        duration: 5000,
        position: 'top-right',
      });
    }

    // Emit custom event for components to listen
    window.dispatchEvent(new CustomEvent('alert-created', { detail: alert }));
  }

  private handleAlertUpdate(alert: any): void {
    // Emit custom event for components to listen
    window.dispatchEvent(new CustomEvent('alert-updated', { detail: alert }));
  }

  // Public methods for components to use
  emitMachineStatusUpdate(data: any): void {
    if (this.socket?.connected) {
      this.socket.emit('machine-status-update', data);
    }
  }

  emitLocationUpdate(data: any): void {
    if (this.socket?.connected) {
      this.socket.emit('location-update', data);
    }
  }

  joinTracking(): void {
    if (this.socket?.connected) {
      this.socket.emit('join-tracking', {
        userId: localStorage.getItem('userId'),
        timestamp: new Date().toISOString()
      });
    }
  }

  leaveTracking(): void {
    if (this.socket?.connected) {
      this.socket.emit('leave-tracking');
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  getSocket(): Socket | null {
    return this.socket;
  }
}

// Create singleton instance
const webSocketService = new WebSocketService();

export default webSocketService;


