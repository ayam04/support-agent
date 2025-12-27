'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import ChatWidget from '@/components/ChatWidget';
import FAQPanel from '@/components/FAQPanel';

import {
  sendMessage,
  getHistory,
  getOrCreateSessionId,
  APIError,
  type Message
} from '@/lib/api';

const MIN_PANEL_WIDTH = 250;
const MAX_PANEL_WIDTH = 600;
const DEFAULT_PANEL_WIDTH = 320;

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [panelWidth, setPanelWidth] = useState(DEFAULT_PANEL_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const initSession = async () => {
      const id = getOrCreateSessionId();
      setSessionId(id);

      try {
        const history = await getHistory(id);
        if (history.messages.length > 0) {
          setMessages(history.messages);
        }
      } catch (err) {
        console.error('Failed to load history:', err);
      } finally {
        setIsInitializing(false);
      }
    };

    initSession();
  }, []);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleMouseDown = useCallback(() => {
    setIsResizing(true);
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isResizing || !containerRef.current) return;

    const containerRect = containerRef.current.getBoundingClientRect();
    const newWidth = e.clientX - containerRect.left;

    setPanelWidth(Math.min(MAX_PANEL_WIDTH, Math.max(MIN_PANEL_WIDTH, newWidth)));
  }, [isResizing]);

  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  }, []);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, handleMouseMove, handleMouseUp]);

  const handleSendMessage = useCallback(async (text: string) => {
    if (!sessionId) return;

    const userMessage: Message = {
      id: `temp-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await sendMessage(text, sessionId);

      const aiMessage: Message = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: response.reply,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (err) {
      console.error('Failed to send message:', err);
      const errorMessage = err instanceof APIError
        ? err.message
        : 'Something went wrong. Please try again.';
      setError(errorMessage);

      const errorMsgObj: Message = {
        id: `error-${Date.now()}`,
        sender: 'ai',
        text: errorMessage,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMsgObj]);
    } finally {
      setIsLoading(false);
    }
  }, [sessionId]);

  if (isInitializing) {
    return (
      <main className="app-container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p className="loading-text">Loading conversation...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="app-container-split" ref={containerRef}>
      <div className="faq-panel" style={{ width: panelWidth }}>
        <FAQPanel />
      </div>
      <div
        className={`resize-handle ${isResizing ? 'active' : ''}`}
        onMouseDown={handleMouseDown}
      >
        <div className="resize-handle-line" />
      </div>
      <div className="chat-panel">
        <ChatWidget
          messages={messages}
          isLoading={isLoading}
          onSendMessage={handleSendMessage}
        />
      </div>
      {error && (
        <div className="error-toast" role="alert">
          {error}
        </div>
      )}
    </main>
  );
}
