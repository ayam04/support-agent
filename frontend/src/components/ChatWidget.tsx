'use client';

import { useRef, useEffect, useState, FormEvent, KeyboardEvent } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import type { Message } from '@/lib/api';

interface ChatWidgetProps {
    messages: Message[];
    isLoading: boolean;
    onSendMessage: (message: string) => void;
}

const SUGGESTIONS = [
    "What's your return policy?",
    "Tell me about Pro Rewards",
    "How does trade-in work?",
];

const GAMESTOP_LOGO = "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/GameStop_logo.svg/512px-GameStop_logo.svg.png";

export default function ChatWidget({
    messages,
    isLoading,
    onSendMessage
}: ChatWidgetProps) {
    const [input, setInput] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const prevMessagesLength = useRef(messages.length);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
        }
    }, [input]);

    useEffect(() => {
        if (messages.length > prevMessagesLength.current && !isLoading) {
            const lastMessage = messages[messages.length - 1];
            if (lastMessage?.sender === 'ai') {
                setTimeout(() => {
                    textareaRef.current?.focus();
                }, 100);
            }
        }
        prevMessagesLength.current = messages.length;
    }, [messages, isLoading]);

    const handleSubmit = (e?: FormEvent) => {
        e?.preventDefault();
        const trimmed = input.trim();
        if (trimmed && !isLoading) {
            onSendMessage(trimmed);
            setInput('');
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const handleSuggestionClick = (suggestion: string) => {
        if (!isLoading) {
            onSendMessage(suggestion);
        }
    };

    const hasContent = input.length > 0;

    return (
        <div className="chat-widget">
            <div className="chat-header">
                <img
                    src={GAMESTOP_LOGO}
                    alt="GameStop"
                    className="chat-header-logo"
                    onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const fallback = e.currentTarget.nextElementSibling;
                        if (fallback) (fallback as HTMLElement).style.display = 'flex';
                    }}
                />
                <div className="chat-header-icon" style={{ display: 'none' }}>G</div>
                <div className="chat-header-info">
                    <div className="chat-header-title">GameStop Support Agent</div>
                </div>
            </div>

            <div className="chat-messages">
                {messages.length === 0 && !isLoading ? (
                    <div className="welcome-message">
                        <img
                            src={GAMESTOP_LOGO}
                            alt="GameStop"
                            className="welcome-logo"
                        />
                        <h2 className="welcome-title">Welcome to GameStop Support!</h2>
                        <p className="welcome-subtitle">
                            How can we help you today? Ask us about games, consoles, trade-ins, or Pro Rewards!
                        </p>
                        <div className="suggestions">
                            {SUGGESTIONS.map((suggestion, index) => (
                                <button
                                    key={index}
                                    className="suggestion-chip"
                                    onClick={() => handleSuggestionClick(suggestion)}
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.map((msg) => (
                            <MessageBubble
                                key={msg.id}
                                sender={msg.sender}
                                text={msg.text}
                                timestamp={msg.timestamp}
                            />
                        ))}
                        {isLoading && <TypingIndicator />}
                    </>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="input-hint">
                Press <kbd>Enter</kbd> to send • <kbd>Shift + Enter</kbd> for new line
            </div>
            <div className="chat-input-area">
                <form onSubmit={handleSubmit} className={`chat-input-container ${isFocused ? 'focused' : ''} ${hasContent ? 'has-content' : ''}`}>
                    <div className="input-wrapper">
                        <textarea
                            ref={textareaRef}
                            className="chat-input"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            disabled={isLoading}
                            rows={1}
                            maxLength={5000}
                            placeholder=" "
                        />
                        <label className="floating-label">
                            Ask our agent anything...
                        </label>
                        {!hasContent && !isFocused && (
                            <span className="cursor-blink"></span>
                        )}
                    </div>
                    <button
                        type="submit"
                        className={`send-button ${hasContent ? 'active' : ''}`}
                        disabled={!input.trim() || isLoading}
                        aria-label="Send message"
                    >
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M5 12h14M12 5l7 7-7 7" />
                        </svg>
                    </button>
                </form>
            </div>
        </div>
    );
}
