export interface MessageMetrics {
  tokensPerSec: number;
  totalTokens: number;
  elapsedMs: number;
  promptTokens?: number;
  completionTokens?: number;
}

export interface Message {
  content: string;
  isUser: boolean;
  metrics?: MessageMetrics;
  isStreaming?: boolean;
  isImage: boolean;
  imageData?: string;
  text?: string;
}

export interface Chat {
  id: number;
  name: string;
  messages: Message[];
}

export interface Model {
  id: string;
}

export interface StreamChunk {
  choices: Array<{
    delta: {
      content?: string;
      reasoning?: string;
    };
  }>;
}

export enum Role {
  System = 'system',
  User = 'user',
  Assistant = 'assistant'
}

export interface HistoryMessage {
  role: Role;
  content: string | Array<{ type: string; text?: string; image_url?: { url: string } }>;
}

export interface ChatCompletionRequest {
  model: string;
  messages: Array<HistoryMessage>;
  temperature: number;
  max_tokens: number;
  stream: boolean;
}