'use client';

import { useState, useEffect, useCallback } from 'react';
import ChatWidget from '@/components/ChatWidget';
import FAQPanel from '@/components/FAQPanel';

import {
  sendMessage,
  getHistory,
  getOrCreateSessionId,
  APIError,
  type Message
} from '@/lib/api';

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    <main className="app-container-split">
      <FAQPanel />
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
