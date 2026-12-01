/**
 * WebSocket Service for FinanceTracker
 * Handles real-time updates for projects and records
 */

class WebSocketService {
  constructor() {
    this.socket = null;
    this.projectId = null;
    this.token = null;
    this.handlers = null;
    this.reconnectTimeout = null;
    this.manualDisconnect = false;
  }

  /**
   * Connect to a specific project workspace
   * @param {string} projectId 
   * @param {string} token 
   * @param {Object} handlers - Callback functions for events
   */
  connect(projectId, token, handlers) {
    this.projectId = projectId;
    this.token = token || localStorage.getItem('access_token');
    this.handlers = handlers;
    this.manualDisconnect = false;

    if (this.socket) {
      this.disconnect();
    }

    const wsUrl = `ws://127.0.0.1:8000/api/v1/ws/projects/${projectId}?token=${this.token}`;
    
    try {
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        console.log(`[WS] Connected to project: ${projectId}`);
        if (this.reconnectTimeout) {
          clearTimeout(this.reconnectTimeout);
          this.reconnectTimeout = null;
        }
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const { type, payload } = data;

          if (!this.handlers) return;

          switch (type) {
            case 'new_record':
              this.handlers.onNewRecord?.(payload);
              break;
            case 'record_updated':
              this.handlers.onRecordUpdated?.(payload);
              break;
            case 'record_deleted':
              this.handlers.onRecordDeleted?.(payload.id || payload); // handle both {id} and id
              break;
            case 'project_status_changed':
              this.handlers.onProjectStatusChanged?.(payload.status || payload);
              break;
            default:
              console.log('[WS] Unknown event type:', type);
          }
        } catch (err) {
          console.error('[WS] Error parsing message:', err);
        }
      };

      this.socket.onclose = () => {
        console.log(`[WS] Disconnected from project: ${projectId}`);
        if (!this.manualDisconnect) {
          console.log('[WS] Attempting to reconnect in 3s...');
          this.reconnectTimeout = setTimeout(() => this.connect(this.projectId, this.token, this.handlers), 3000);
        }
      };

      this.socket.onerror = (error) => {
        console.warn('[WS] WebSocket error observed:', error);
      };

    } catch (err) {
      console.warn('[WS] Failed to establish WebSocket connection:', err);
    }
  }

  /**
   * Disconnect and stop auto-reconnection
   */
  disconnect() {
    this.manualDisconnect = true;
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

const wsService = new WebSocketService();
export default wsService;
