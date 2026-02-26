import { useEffect, useState, use, useRef } from 'react';
import { ChatProvider, ChatContext } from './contexts/ChatContext';
import { ConnectionProvider, ConnectionContext } from './contexts/ConnectionContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { ChatContainer } from './components/ChatContainer';
import { MessageInput } from './components/MessageInput';
import { HistoryMessage, Message, MessageMetrics, Role } from './types';
import './styles/globals.css';

interface DebugLine {
  t: number;
  msg: string;
}

function AppContent() {
  const {
    currentChat,
    createNewChat,
    addMessage,
    updateLastMessage,
    updateChatName
  } = use(ChatContext)!;

  const {
    isConnected,
    api,
    currentModel
  } = use(ConnectionContext)!;

  const [isStreaming, setIsStreaming] = useState(false);
  const [debugLines, setDebugLines] = useState<DebugLine[]>([]);
  const [showDebug, setShowDebug] = useState(true);
  const streamingMetricsRef = useRef<MessageMetrics | null>(null);

  const dbg = (msg: string) => {
    const t = Date.now();
    console.log(`[DBG ${t}] ${msg}`);
    setDebugLines(prev => [...prev.slice(-49), { t, msg }]);
  };

  useEffect(() => {
    if (isConnected && !currentChat) {
      createNewChat();
    }
  }, [isConnected, currentChat, createNewChat]);

  // Build history from messages already in the chat (before the new user message)
  const buildConversationHistory = (messages: Message[]): HistoryMessage[] => {
    const systemPrompt = messages.some(msg => msg.isImage)
      ? "You are an AI assistant that analyzes images."
      : "You are an intelligent assistant. You always provide well-reasoned answers that are both correct and helpful.";

    const history: HistoryMessage[] = [{ role: Role.System, content: systemPrompt }];

    messages.forEach(msg => {
      if (msg.isStreaming) return;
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
    streamingMetricsRef.current = null;

    try {
      // Build history FIRST from existing messages (before adding the new user message)
      const existingMessages = currentChat.messages;
      dbg(`History base: ${existingMessages.length} msgs`);

      const conversationHistory = buildConversationHistory(existingMessages);

      // Append the new user turn to history manually
      if (imageData) {
        conversationHistory.push({
          role: Role.User,
          content: [
            { type: "text", text: messageText },
            { type: "image_url", image_url: { url: imageData } }
          ]
        });
      } else {
        conversationHistory.push({ role: Role.User, content: messageText });
      }

      dbg(`Sending ${conversationHistory.length} history entries to model: ${currentModel}`);
      dbg(`Last user msg: "${messageText.slice(0, 60)}"`);

      // Now add user message to UI
      if (imageData) {
        addMessage({
          content: `<img src="${imageData}" style="max-width:100%; border-radius: var(--border-radius);" />`,
          isUser: true,
          isImage: true,
          imageData,
          text: messageText
        });
      } else {
        addMessage({ content: messageText, isUser: true, isImage: false });
      }

      // Insert placeholder streaming message
      addMessage({ content: '', isUser: false, isImage: false, isStreaming: true });

      const startTime = Date.now();
      let tokenCount = 0;
      let chunkCount = 0;
      let lastMetricsUpdate = 0;
      let finalUsage: { prompt_tokens: number; completion_tokens: number; total_tokens: number } | undefined;

      dbg('Stream started...');

      for await (const chunk of api.streamChatCompletion({
        model: currentModel,
        messages: conversationHistory,
        temperature: 0.7,
        max_tokens: -1,
        stream: true
      })) {
        if (chunk.done) {
          dbg(`Stream done after ${chunkCount} chunks`);
          break;
        }

        if (chunk.usage) {
          finalUsage = chunk.usage;
          dbg(`Usage: prompt=${chunk.usage.prompt_tokens} completion=${chunk.usage.completion_tokens}`);
        }

        if (chunk.content) {
          chunkCount++;
          tokenCount += Math.max(1, Math.round(chunk.content.length / 4));
          const now = Date.now();
          const elapsedMs = now - startTime;
          const tokensPerSec = elapsedMs > 0 ? (tokenCount / elapsedMs) * 1000 : 0;

          if (chunkCount <= 3) {
            dbg(`Chunk #${chunkCount}: "${chunk.content.slice(0, 30)}"`);
          }

          const metrics: MessageMetrics = { tokensPerSec, totalTokens: tokenCount, elapsedMs };
          streamingMetricsRef.current = metrics;

          if (now - lastMetricsUpdate > 33) {
            lastMetricsUpdate = now;
            updateLastMessage(msg => ({ ...msg, content: msg.content + chunk.content, metrics }));
          } else {
            updateLastMessage(msg => ({ ...msg, content: msg.content + chunk.content }));
          }
        }
      }

      const elapsedMs = Date.now() - startTime;
      const finalTokens = finalUsage?.completion_tokens ?? tokenCount;
      const promptTokens = finalUsage?.prompt_tokens;
      const tokensPerSec = elapsedMs > 0 ? (finalTokens / elapsedMs) * 1000 : 0;

      dbg(`Done. ${finalTokens} tokens in ${elapsedMs}ms = ${tokensPerSec.toFixed(1)} tok/s`);

      const finalMetrics: MessageMetrics = {
        tokensPerSec,
        totalTokens: finalTokens,
        elapsedMs,
        promptTokens,
        completionTokens: finalTokens
      };

      updateLastMessage(msg => ({ ...msg, isStreaming: false, metrics: finalMetrics }));

      // Auto-rename on first assistant response
      if (!existingMessages.find(m => !m.isUser) && currentChat.name.startsWith('Conversation')) {
        updateLastMessage(msg => {
          const snippet = msg.content.split(' ').slice(0, 7).join(' ');
          if (snippet) updateChatName(currentChat.id, `${snippet}...`);
          return msg;
        });
      }
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : String(error);
      dbg(`ERROR: ${errMsg}`);
      console.error('Error sending message:', error);
      updateLastMessage(msg => ({
        ...msg,
        content: msg.content || `Error: ${errMsg}`,
        isStreaming: false
      }));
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
          {showDebug && (
            <div className="debug-panel">
              <div className="debug-header">
                <span>Debug</span>
                <button onClick={() => setDebugLines([])} className="debug-btn">clear</button>
                <button onClick={() => setShowDebug(false)} className="debug-btn">hide</button>
              </div>
              <div className="debug-lines">
                {debugLines.map((l, i) => (
                  <div key={i} className="debug-line">
                    <span className="debug-time">+{((l.t - (debugLines[0]?.t ?? l.t)) / 1000).toFixed(2)}s</span>
                    <span>{l.msg}</span>
                  </div>
                ))}
                {debugLines.length === 0 && <div className="debug-line" style={{ opacity: 0.4 }}>waiting for activity…</div>}
              </div>
            </div>
          )}
          {!showDebug && (
            <button className="debug-show-btn" onClick={() => setShowDebug(true)}>debug</button>
          )}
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
