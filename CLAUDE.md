# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

LM Studio Web UI is a React TypeScript application that provides a chat interface for LM Studio's local AI models. Built with Vite, React 19, and TypeScript, it offers a modern, component-based architecture with proper type safety and leverages React 19's new `use()` hook for cleaner context consumption.

## Architecture

### Technology Stack
- **React 19**: UI framework with modern hooks including `use()` for context and promises
- **TypeScript**: Type-safe development
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Styling via CDN
- **External Libraries**: marked.js (markdown), highlight.js (syntax highlighting), MathJax (LaTeX), Font Awesome (icons)

### Project Structure
```
src/
├── components/          # React components
│   ├── Header.tsx      # Server connection, model selection
│   ├── Sidebar.tsx     # Chat list and navigation
│   ├── ChatMessage.tsx # Individual message rendering
│   ├── ChatContainer.tsx # Message list display
│   └── MessageInput.tsx # User input with image upload
├── contexts/           # React Context providers
│   ├── ChatContext.tsx # Chat state context
│   └── ConnectionContext.tsx # Connection state context
├── hooks/              # Custom React hooks
│   ├── useChats.ts    # Chat management state
│   └── useConnection.ts # Server connection state
├── services/           # API layer
│   └── lmStudioApi.ts # LM Studio API client
├── types/              # TypeScript definitions
│   └── index.ts       # Shared types (Chat, Message, Model)
├── styles/             # Global styles
│   └── globals.css    # CSS variables and base styles
├── App.tsx            # Main application component
└── main.tsx           # React entry point
```

### Core Components

**App.tsx** (Main Component): Sets up context providers and orchestrates the application:
- Wraps the app with `ConnectionProvider` and `ChatProvider`
- `AppContent` component consumes contexts using React 19's `use()` hook
- Manages message streaming and conversation history
- Auto-naming conversations based on first response

**Context Architecture**: Uses React 19's `use()` hook for cleaner context consumption:
- `ChatContext` (src/contexts/ChatContext.tsx): Provides chat state to all components
- `ConnectionContext` (src/contexts/ConnectionContext.tsx): Provides connection state to all components
- Components call `use(ChatContext)` or `use(ConnectionContext)` instead of `useContext()`

**useChats Hook** (src/hooks/useChats.ts): Manages chat sessions with:
- `createNewChat()`: Creates new chat with unique ID
- `deleteChat(chatId)`: Removes chat and handles current chat cleanup
- `switchChat(chat)`: Changes active conversation
- `addMessage(message)`: Appends message to current chat
- `updateChatName(chatId, name)`: Renames chat

**useConnection Hook** (src/hooks/useConnection.ts): Manages LM Studio connection with:
- `connect()`: Fetches available models from `/v1/models`
- `disconnect()`: Clears connection state
- `changeModel(modelId)`: Switches model and ejects previous one

**LMStudioApi Service** (src/services/lmStudioApi.ts): API client with:
- `getModels()`: Fetches available models
- `ejectModel(modelId)`: Unloads a model
- `streamChatCompletion()`: Async generator for streaming responses

**ChatMessage Component** (src/components/ChatMessage.tsx): Renders messages with:
- Markdown parsing via marked.js
- Syntax highlighting via highlight.js
- LaTeX rendering via MathJax
- Copy buttons for code blocks
- Image display support

### State Management

The app uses React 19 Context API with the `use()` hook for global state:
- **Chat State**: Provided by `ChatContext`, accessed via `use(ChatContext)` in components
  - Array of chat objects `{id, name, messages[]}`
  - Current chat reference
  - Methods: `createNewChat()`, `deleteChat()`, `switchChat()`, `addMessage()`, `updateChatName()`
- **Message State**: Each message has `{content, isUser, isImage, imageData?, text?, metrics?}`
- **Connection State**: Provided by `ConnectionContext`, accessed via `use(ConnectionContext)` in components
  - Tracks `isConnected`, `serverUrl`, `models[]`, `currentModel`, `api` instance
  - Methods: `connect()`, `disconnect()`, `changeModel()`

**Using the `use()` Hook**: React 19's `use()` hook provides cleaner syntax for reading context:
```typescript
// Instead of:
const context = useContext(ChatContext);

// Use:
const context = use(ChatContext)!;
```

### API Integration

All API calls go through the `LMStudioApi` service class:

1. **Model Fetching**: `GET /v1/models` returns `{data: [{id: string}]}`
2. **Model Ejection**: `POST /v1/model/eject` with `{model: string}`
3. **Chat Streaming**: `POST /v1/chat/completions` with SSE streaming

Conversation history is built in OpenAI format:
```typescript
[
  { role: 'system', content: systemPrompt },
  { role: 'user', content: messageText },
  { role: 'assistant', content: responseText }
]
```

For vision models, image messages use:
```typescript
{
  role: 'user',
  content: [
    { type: "text", text: promptText },
    { type: "image_url", image_url: { url: base64DataURL } }
  ]
}
```

### Deployment Architecture
- **Nginx**: Serves static files from `html/` and proxies `/v1/*` to LM Studio (localhost:1234)
- **Docker**: Containerized nginx server on port 8888
- **Build Output**: Vite builds to `html/` directory for nginx to serve

## Development Commands

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
# Starts Vite dev server on http://localhost:5173
# Hot reload enabled for instant feedback
```

### Build for Production
```bash
npm run build
# Runs TypeScript compiler (tsc) then Vite build
# Outputs to html/ directory for nginx deployment
```

### Preview Production Build
```bash
npm run preview
# Serves the html/ build locally
```

### Docker Deployment
```bash
# Build React app first
npm run build

# Then start Docker services
docker-compose up -d

# Access at http://localhost:8888
```

### Direct Docker Build
```bash
npm run build
docker build -t lmstudiowebui .
docker run -p 8888:8888 -v $(pwd)/html:/usr/share/nginx/html lmstudiowebui
```

## Code Modification Guidelines

### Adding New Components
1. Create `.tsx` file in `src/components/`
2. Import types from `src/types/`
3. Import and use context with `use()` hook: `import { use } from 'react';` then `const { state } = use(ChatContext)!;`
4. Use Tailwind classes with CSS variables (e.g., `bg-button`, `text-accent`)
5. Export component for use in `App.tsx`

### Modifying State Logic
- **Chat operations**: Edit `src/hooks/useChats.ts` (logic) or `src/contexts/ChatContext.tsx` (provider)
- **Connection logic**: Edit `src/hooks/useConnection.ts` (logic) or `src/contexts/ConnectionContext.tsx` (provider)
- **API calls**: Edit `src/services/lmStudioApi.ts`
- **Context consumption**: Components use React 19's `use()` hook to read context values

### Styling Changes
- **CSS variables**: Edit `src/styles/globals.css` (lines 1-12)
- **Tailwind config**: Edit `index.html` Tailwind config (lines 15-43)
- **Component styles**: Use Tailwind classes in component JSX

### Adding New Message Types
1. Update `Message` type in `src/types/index.ts`
2. Modify `ChatMessage.tsx` render logic
3. Update conversation history builder in `App.tsx` (buildConversationHistory)

### Changing Streaming Behavior
Edit `handleSendMessage` in `src/App.tsx` (lines 75-135)

## Important Notes

- **React 19**: Uses modern React 19 features including the `use()` hook for context consumption
- **Type Safety**: All components and hooks are fully typed with TypeScript
- **Context Architecture**: Global state managed via Context API, consumed with `use()` hook
- **External Dependencies**: Loaded via CDN in `index.html` (marked, highlight.js, MathJax, Font Awesome)
- **No Persistence**: All state is in-memory; refreshing clears chat history
- **Build Process**: TypeScript compilation runs before Vite build
- **API Proxying**: Nginx handles CORS and proxies to LM Studio backend
- **Image Handling**: Images converted to base64 data URLs for API requests
- **Streaming**: Uses async generators for real-time response rendering
