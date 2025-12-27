'use client';

export default function TypingIndicator() {
    return (
        <div className="typing-indicator">
            <div className="typing-dots">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
            </div>
            <span className="typing-text">Agent is typing...</span>
        </div>
    );
}
