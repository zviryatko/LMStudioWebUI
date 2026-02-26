import { useState, useRef, useEffect, use } from 'react';
import { ChatContext } from '../contexts/ChatContext';

export const Sidebar = () => {
  const {
    chats,
    currentChat,
    createNewChat,
    switchChat,
    deleteChat
  } = use(ChatContext)!;

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    show: boolean;
    x: number;
    y: number;
    chatId: number | null;
  }>({ show: false, x: 0, y: 0, chatId: null });
  const contextMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
        setContextMenu({ show: false, x: 0, y: 0, chatId: null });
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  const handleContextMenu = (e: React.MouseEvent, chatId: number) => {
    e.preventDefault();
    setContextMenu({
      show: true,
      x: e.pageX,
      y: e.pageY,
      chatId
    });
  };

  const handleDelete = () => {
    if (contextMenu.chatId !== null) {
      deleteChat(contextMenu.chatId);
      setContextMenu({ show: false, x: 0, y: 0, chatId: null });
    }
  };

  return (
    <>
      <div
        id="chat-sidebar"
        className={`bg-inputBg border-r border-gray-800 transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-0 overflow-hidden' : 'w-64'
        }`}
      >
        <button
          id="toggle-sidebar"
          className="absolute top-2.5 right-2.5 bg-button rounded-full w-7 h-7 text-text hover:bg-accent z-10"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <i className="fas fa-bars"></i>
        </button>
        {!isCollapsed && (
          <div className="sidebar-content p-4">
            <div id="chat-sidebar-header" className="flex justify-between items-center mb-4 text-lg font-semibold">
              <span>Chats</span>
            </div>
            <button
              id="new-chat-button"
              className="w-full p-2 rounded bg-button text-text cursor-pointer mb-4 hover:bg-accent"
              onClick={createNewChat}
            >
              <i className="fas fa-plus"></i> New Chat
            </button>
            <ul id="chat-list" className="list-none p-0 m-0">
              {chats.map(chat => (
                <li
                  key={chat.id}
                  className={`p-2 mb-1 rounded cursor-pointer hover:bg-background ${
                    currentChat?.id === chat.id ? 'bg-background' : ''
                  }`}
                  onClick={() => switchChat(chat)}
                  onContextMenu={(e) => handleContextMenu(e, chat.id)}
                >
                  {chat.name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {contextMenu.show && (
        <div
          ref={contextMenuRef}
          className="absolute bg-button text-text p-2 rounded cursor-pointer text-sm z-50"
          style={{ left: contextMenu.x, top: contextMenu.y }}
          onClick={handleDelete}
        >
          Delete Chat
        </div>
      )}
    </>
  );
};
