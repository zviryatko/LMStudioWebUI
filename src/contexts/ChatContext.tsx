import { createContext, ReactNode } from 'react';
import { useChats } from '../hooks/useChats';
import { Chat, Message } from '../types';

interface ChatContextType {
  chats: Chat[];
  currentChat: Chat | null;
  createNewChat: () => Chat;
  deleteChat: (chatId: number) => void;
  switchChat: (chat: Chat) => void;
  addMessage: (message: Message) => void;
  updateLastMessage: (updater: (msg: Message) => Message) => void;
  updateChatName: (chatId: number, name: string) => void;
}

export const ChatContext = createContext<ChatContextType | null>(null);

interface ChatProviderProps {
  children: ReactNode;
}

export const ChatProvider = ({ children }: ChatProviderProps) => {
  const chatState = useChats();

  return (
    <ChatContext.Provider value={chatState}>
      {children}
    </ChatContext.Provider>
  );
};
