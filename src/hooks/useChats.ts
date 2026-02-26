import { useState, useCallback } from 'react';
import { Chat, Message } from '../types';

export const useChats = () => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);

  const createNewChat = useCallback(() => {
    const chatId = Date.now();
    const newChat: Chat = {
      id: chatId,
      name: `Conversation ${chats.length + 1}`,
      messages: []
    };
    setChats(prev => [...prev, newChat]);
    setCurrentChat(newChat);
    return newChat;
  }, [chats.length]);

  const deleteChat = useCallback((chatId: number) => {
    setChats(prev => {
      const filtered = prev.filter(c => c.id !== chatId);
      if (currentChat?.id === chatId) {
        const nextChat = filtered[0] || null;
        setCurrentChat(nextChat);
      }
      return filtered;
    });
  }, [currentChat]);

  const switchChat = useCallback((chat: Chat) => {
    setCurrentChat(chat);
  }, []);

  const addMessage = useCallback((message: Message) => {
    if (!currentChat) return;

    setChats(prev => prev.map(chat => {
      if (chat.id === currentChat.id) {
        return {
          ...chat,
          messages: [...chat.messages, message]
        };
      }
      return chat;
    }));

    setCurrentChat(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        messages: [...prev.messages, message]
      };
    });
  }, [currentChat]);

  const updateChatName = useCallback((chatId: number, name: string) => {
    setChats(prev => prev.map(chat => {
      if (chat.id === chatId) {
        return { ...chat, name };
      }
      return chat;
    }));

    if (currentChat?.id === chatId) {
      setCurrentChat(prev => prev ? { ...prev, name } : prev);
    }
  }, [currentChat]);

  return {
    chats,
    currentChat,
    createNewChat,
    deleteChat,
    switchChat,
    addMessage,
    updateChatName
  };
};
