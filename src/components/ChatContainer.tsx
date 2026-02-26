import { useEffect, useRef } from 'react';
import { Message } from '../types';
import { ChatMessage } from './ChatMessage';

interface ChatContainerProps {
  messages: Message[];
  currentModel?: string;
}

export const ChatContainer = ({ messages, currentModel }: ChatContainerProps) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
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
