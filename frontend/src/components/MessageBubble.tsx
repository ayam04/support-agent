'use client';

interface MessageBubbleProps {
    sender: 'user' | 'ai';
    text: string;
    timestamp?: string;
    isError?: boolean;
}

export default function MessageBubble({
    sender,
    text,
    timestamp,
    isError
}: MessageBubbleProps) {
    const formatTime = (ts: string) => {
        try {
            const date = new Date(ts);
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } catch {
            return '';
        }
    };

    return (
        <div
            className={`message message-${sender} ${isError ? 'message-error' : ''}`}
        >
            <div className="message-content">
                {text}
            </div>
            {timestamp && (
                <div className="message-time">
                    {formatTime(timestamp)}
                </div>
            )}
        </div>
    );
}
