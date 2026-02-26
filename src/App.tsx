import { useEffect, useState, use } from 'react';
import { ChatProvider, ChatContext } from './contexts/ChatContext';
import { ConnectionProvider, ConnectionContext } from './contexts/ConnectionContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ChatContainer } from './components/ChatContainer';
import { MessageInput } from './components/MessageInput';
import { HistoryMessage, Message, Role } from './types';
import './styles/globals.css';

function AppContent() {
  const {
    currentChat,
    createNewChat,
    addMessage,
    updateChatName
  } = use(ChatContext)!;

  const {
    isConnected,
    api,
    currentModel
  } = use(ConnectionContext)!;

  const [isStreaming, setIsStreaming] = useState(false);

  useEffect(() => {
    if (isConnected && !currentChat) {
      createNewChat();
    }
  }, [isConnected, currentChat, createNewChat]);

  const buildConversationHistory = (): HistoryMessage[] => {
    const systemPrompt = currentChat?.messages.some(msg => msg.isImage)
      ? "You are an AI assistant that analyzes images."
      : "You are an intelligent assistant. You always provide well-reasoned answers that are both correct and helpful.";

    const history: HistoryMessage[] = [{ role: Role.System, content: systemPrompt }];

    currentChat?.messages.forEach(msg => {
      history.push({
        role: msg.isUser ? Role.User : Role.Assistant,
        content: (msg.isImage && msg.imageData) ? [
          { type: "text", text: msg.text || "What's in this image?" },
          { type: "image_url", image_url: { url: msg.imageData } }
        ] : msg.content
      });
    });

    return history;
  };

  const handleSendMessage = async (messageText: string, imageData?: string) => {
    if (!api || !currentChat) return;

    setIsStreaming(true);

    try {
      // Add user message
      if (imageData) {
        const imageMessage: Message = {
          content: `<img src="${imageData}" style="max-width:100%; border-radius: var(--border-radius);" />`,
          isUser: true,
          isImage: true,
          imageData,
          text: messageText
        };
        addMessage(imageMessage);
      } else {
        addMessage({
          content: messageText,
          isUser: true,
          isImage: false
        });
      }

      const conversationHistory = buildConversationHistory();
      let accumulatedText = '';

      for await (const chunk of api.streamChatCompletion({
        model: currentModel,
        messages: conversationHistory,
        temperature: 0.7,
        max_tokens: -1,
        stream: true
      })) {
        if (chunk.done) break;

        if (chunk.content) {
          accumulatedText += chunk.content;
        }
      }

      // Add complete assistant message
      addMessage({
        content: accumulatedText,
        isUser: false,
        isImage: false
      });

      // Auto-rename chat based on first response
      if (currentChat.name.startsWith('Conversation')) {
        const snippet = accumulatedText.split(' ').slice(0, 7).join(' ');
        if (snippet) {
          updateChatName(currentChat.id, `Conversation: ${snippet}...`);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      addMessage({
        content: 'Error: Unable to get a response from the server. Please try again.',
        isUser: false,
        isImage: false
      });
    } finally {
      setIsStreaming(false);
    }
  };

  return (
    <div id="app" className="flex flex-col min-h-screen">
      <Header />
      <div id="main-content" className="flex flex-1 overflow-hidden">
        <Sidebar />
        <div
          id="chat-section"
          className="flex-1 flex flex-col overflow-hidden bg-gradient-to-br from-inputBg to-background rounded-lg m-4"
        >
          <ChatContainer
            messages={currentChat?.messages || []}
            currentModel={currentModel}
          />
          <MessageInput
            onSendMessage={handleSendMessage}
            disabled={!isConnected || isStreaming}
          />
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <ConnectionProvider>
      <ChatProvider>
        <AppContent />
      </ChatProvider>
    </ConnectionProvider>
  );
}

export default App;
