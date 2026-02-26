import { useEffect, useRef } from 'react';
import { Message } from '../types';

interface ChatMessageProps {
  message: Message;
  currentModel?: string;
}

declare global {
  interface Window {
    marked?: {
      parse: (text: string) => string;
    };
    hljs?: {
      highlightElement: (element: Element) => void;
    };
    MathJax?: {
      typesetPromise: (elements: Element[]) => Promise<void>;
    };
  }
}

const formatDuration = (ms: number): string => {
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
};

export const ChatMessage = ({ message, currentModel }: ChatMessageProps) => {
  const messageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messageRef.current && !message.isStreaming) {
      // Highlight code blocks
      const codeBlocks = messageRef.current.querySelectorAll('pre code');
      codeBlocks.forEach(block => {
        if (window.hljs) {
          window.hljs.highlightElement(block);
        }
      });

      // Typeset math
      if (window.MathJax) {
        window.MathJax.typesetPromise([messageRef.current]).catch(err =>
          console.error('MathJax typeset failed:', err)
        );
      }

      // Add copy buttons to code blocks
      const preBlocks = messageRef.current.querySelectorAll('pre');
      preBlocks.forEach(pre => {
        if (!pre.querySelector('.copy-btn')) {
          pre.style.position = 'relative';
          const button = document.createElement('button');
          button.className = 'copy-btn';
          button.innerHTML = '<i class="fas fa-copy"></i> Copy';
          button.style.cssText = `
            position: absolute;
            top: 0.5rem;
            right: 0.5rem;
            padding: 0.25rem 0.5rem;
            background: var(--button-color);
            color: var(--text-color);
            border: none;
            border-radius: 4px;
            cursor: pointer;
            font-size: 0.75rem;
          `;
          button.addEventListener('click', () => {
            const codeText = pre.querySelector('code')?.innerText || '';
            navigator.clipboard.writeText(codeText).then(() => {
              button.innerText = 'Copied!';
              setTimeout(() => {
                button.innerHTML = '<i class="fas fa-copy"></i> Copy';
              }, 2000);
            });
          });
          pre.appendChild(button);
        }
      });
    }
  }, [message.content, message.isStreaming]);

  const renderContent = () => {
    if (message.isImage && message.imageData) {
      return (
        <img
          src={message.imageData}
          alt="Uploaded"
          style={{ maxWidth: '100%', borderRadius: 'var(--border-radius)' }}
        />
      );
    }

    if (message.isStreaming) {
      // Plain text during streaming to avoid markdown jank mid-sentence
      return (
        <div className="streaming-content">
          <span style={{ whiteSpace: 'pre-wrap' }}>{message.content}</span>
          <span className="streaming-cursor" />
        </div>
      );
    }

    const html = window.marked?.parse(message.content) || message.content;
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  };

  const renderMetrics = () => {
    const m = message.metrics;
    if (!m) return null;

    if (message.isStreaming) {
      return (
        <div className="message-metrics streaming-metrics">
          <span className="metrics-live-dot" />
          <span>{m.tokensPerSec.toFixed(1)} tok/s</span>
          <span className="metrics-sep">·</span>
          <span>{m.totalTokens} tokens</span>
          <span className="metrics-sep">·</span>
          <span>{formatDuration(m.elapsedMs)}</span>
        </div>
      );
    }

    return (
      <div className="message-metrics">
        <span title="Generation speed">{m.tokensPerSec.toFixed(1)} tok/s</span>
        {m.completionTokens != null && (
          <>
            <span className="metrics-sep">·</span>
            <span title="Completion tokens">{m.completionTokens} tokens</span>
          </>
        )}
        {m.promptTokens != null && (
          <>
            <span className="metrics-sep">·</span>
            <span title="Prompt tokens">{m.promptTokens} prompt</span>
          </>
        )}
        <span className="metrics-sep">·</span>
        <span title="Generation time">{formatDuration(m.elapsedMs)}</span>
      </div>
    );
  };

  return (
    <div
      ref={messageRef}
      className={`message ${message.isUser ? 'user-message' : 'assistant-message'}`}
    >
      <div className="message-header">{message.isUser ? 'You' : 'Assistant'}</div>
      {!message.isUser && currentModel && (
        <div className="message-model">{currentModel}</div>
      )}
      <div className="message-content">{renderContent()}</div>
      {renderMetrics()}
    </div>
  );
};
