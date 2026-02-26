import { useEffect, useRef } from 'react';
import { Message } from '../types';
import { ChatMessage } from './ChatMessage';

interface ChatContainerProps {
  messages: Message[];
  currentModel?: string;
}

export const ChatContainer = ({ messages, currentModel }: ChatContainerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  const isStreamingRef = useRef(false);

  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    const streaming = !!lastMsg?.isStreaming;

    if (!containerRef.current) return;

    const el = containerRef.current;
    // Always scroll when a new message is added, or keep scrolled during streaming
    // only if user hasn't scrolled up
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;

    if (!isStreamingRef.current || atBottom || streaming) {
      el.scrollTop = el.scrollHeight;
    }
    isStreamingRef.current = streaming;
  }, [messages]);

  return (
    <div
      ref={containerRef}
      id="chat-container"
      className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-white/5 rounded"
    >
      {messages.map((message, index) => (
        <ChatMessage key={index} message={message} currentModel={currentModel} />
      ))}
    </div>
  );
};
