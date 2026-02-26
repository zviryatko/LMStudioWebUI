import { useState, useCallback, useRef } from 'react';
import { Chat, Message } from '../types';

export const useChats = () => {
  const [chats, setChats] = useState<Chat[]>([]);
  const [currentChat, setCurrentChat] = useState<Chat | null>(null);
  // Ref always reflects the current chat id without closure staleness
  const currentChatIdRef = useRef<number | null>(null);

  const createNewChat = useCallback(() => {
    const chatId = Date.now();
    const newChat: Chat = {
      id: chatId,
      name: `Conversation ${Date.now()}`,
      messages: []
    };
    setChats(prev => [...prev, newChat]);
    setCurrentChat(newChat);
    currentChatIdRef.current = chatId;
    return newChat;
  }, []);

  const deleteChat = useCallback((chatId: number) => {
    setChats(prev => {
      const filtered = prev.filter(c => c.id !== chatId);
      if (currentChatIdRef.current === chatId) {
        const nextChat = filtered[0] || null;
        setCurrentChat(nextChat);
        currentChatIdRef.current = nextChat?.id ?? null;
      }
      return filtered;
    });
  }, []);

  const switchChat = useCallback((chat: Chat) => {
    setCurrentChat(chat);
    currentChatIdRef.current = chat.id;
  }, []);

  const addMessage = useCallback((message: Message) => {
    const chatId = currentChatIdRef.current;
    if (chatId === null) return;

    setChats(prev => prev.map(chat => {
      if (chat.id !== chatId) return chat;
      return { ...chat, messages: [...chat.messages, message] };
    }));

    setCurrentChat(prev => {
      if (!prev || prev.id !== chatId) return prev;
      return { ...prev, messages: [...prev.messages, message] };
    });
  }, []);

  const updateLastMessage = useCallback((updater: (msg: Message) => Message) => {
    const chatId = currentChatIdRef.current;
    if (chatId === null) return;

    setChats(prev => prev.map(chat => {
      if (chat.id !== chatId) return chat;
      const messages = [...chat.messages];
      if (messages.length === 0) return chat;
      messages[messages.length - 1] = updater(messages[messages.length - 1]);
      return { ...chat, messages };
    }));

    setCurrentChat(prev => {
      if (!prev || prev.id !== chatId) return prev;
      const messages = [...prev.messages];
      if (messages.length === 0) return prev;
      messages[messages.length - 1] = updater(messages[messages.length - 1]);
      return { ...prev, messages };
    });
  }, []);

  const updateChatName = useCallback((chatId: number, name: string) => {
    setChats(prev => prev.map(chat =>
      chat.id === chatId ? { ...chat, name } : chat
    ));
    setCurrentChat(prev =>
      prev?.id === chatId ? { ...prev, name } : prev
    );
  }, []);

  return {
    chats,
    currentChat,
    createNewChat,
    deleteChat,
    switchChat,
    addMessage,
    updateLastMessage,
    updateChatName
  };
};
