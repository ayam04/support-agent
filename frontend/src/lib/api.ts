const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface Message {
    id: string;
    sender: 'user' | 'ai';
    text: string;
    timestamp: string;
}

export interface ChatResponse {
    reply: string;
    session_id: string;
}

export interface ConversationHistory {
    session_id: string;
    messages: Message[];
}

export class APIError extends Error {
    constructor(message: string, public statusCode?: number) {
        super(message);
        this.name = 'APIError';
    }
}

export async function sendMessage(
    message: string,
    sessionId?: string
): Promise<ChatResponse> {
    try {
        const response = await fetch(`${API_BASE_URL}/chat/message`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message,
                session_id: sessionId,
            }),
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new APIError(
                errorData.detail || 'Failed to send message',
                response.status
            );
        }

        return await response.json();
    } catch (error) {
        if (error instanceof APIError) {
            throw error;
        }
        throw new APIError('Unable to connect to the server. Please try again.');
    }
}

export async function getHistory(sessionId: string): Promise<ConversationHistory> {
    try {
        const response = await fetch(`${API_BASE_URL}/chat/history/${sessionId}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            if (response.status === 404) {
                return { session_id: sessionId, messages: [] };
            }
            throw new APIError('Failed to load conversation history', response.status);
        }

        return await response.json();
    } catch (error) {
        if (error instanceof APIError) {
            throw error;
        }
        throw new APIError('Unable to load conversation history.');
    }
}

export function generateSessionId(): string {
    return crypto.randomUUID();
}

export function getOrCreateSessionId(): string {
    if (typeof window === 'undefined') {
        return generateSessionId();
    }

    const stored = localStorage.getItem('chat_session_id');
    if (stored) {
        return stored;
    }

    const newId = generateSessionId();
    localStorage.setItem('chat_session_id', newId);
    return newId;
}

export function clearSession(): void {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('chat_session_id');
    }
}
