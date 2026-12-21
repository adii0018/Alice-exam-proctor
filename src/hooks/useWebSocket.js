/**
 * React hook for WebSocket connection management
 */
import { useEffect, useRef, useState, useCallback } from 'react';

const useWebSocket = ({ url, onMessage, onError, enabled = true }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState(null);
  const wsRef = useRef(null);
  const reconnectTimeoutRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  const disposedRef = useRef(false);
  const onMessageRef = useRef(onMessage);
  const onErrorRef = useRef(onError);
  const maxReconnectAttempts = 5;

  onMessageRef.current = onMessage;
  onErrorRef.current = onError;

  const connect = useCallback(() => {
    if (!enabled || !url || disposedRef.current) return;

    try {
      const ws = new WebSocket(url);

      ws.onopen = () => {
        if (disposedRef.current) {
          ws.close();
          return;
        }
        setIsConnected(true);
        setError(null);
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessageRef.current?.(data);
        } catch (err) {
          console.error('Failed to parse WebSocket message:', err);
        }
      };

      ws.onerror = () => {
        if (disposedRef.current) return;
        const errorMsg = 'WebSocket connection error';
        setError(errorMsg);
        onErrorRef.current?.(errorMsg);
      };

      ws.onclose = () => {
        setIsConnected(false);
        wsRef.current = null;
        if (disposedRef.current) return;

        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current += 1;
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        } else {
          setError('Max reconnection attempts reached');
        }
      };

      wsRef.current = ws;
    } catch (err) {
      setError(err.message);
      onErrorRef.current?.(err.message);
    }
  }, [url, enabled]);

  useEffect(() => {
    disposedRef.current = false;
    const initTimer = setTimeout(() => {
      if (!disposedRef.current) {
        connect();
      }
    }, 30);

    return () => {
      disposedRef.current = true;
      clearTimeout(initTimer);
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connect]);

  const sendMessage = useCallback((data) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(data));
      return true;
    }
    console.warn('WebSocket not connected, cannot send message');
    return false;
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsConnected(false);
  }, []);

  return {
    isConnected,
    error,
    sendMessage,
    disconnect,
    reconnect: connect
  };
};

export { useWebSocket };
export default useWebSocket;
