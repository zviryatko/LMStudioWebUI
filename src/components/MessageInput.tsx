import { useState, useRef, KeyboardEvent } from 'react';

interface MessageInputProps {
  onSendMessage: (message: string, image?: string) => void;
  disabled: boolean;
}

export const MessageInput = ({ onSendMessage, disabled }: MessageInputProps) => {
  const [message, setMessage] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setPendingImage(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSend = () => {
    if (!message.trim() && !pendingImage) return;

    onSendMessage(message || "What's in this image?", pendingImage || undefined);
    setMessage('');
    setPendingImage(null);
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !disabled) {
      handleSend();
    }
  };

  return (
    <div id="input-container" className="p-3 flex items-center gap-2 bg-background rounded-lg mt-2">
      <button
        id="upload-button"
        className="bg-button text-text rounded-full w-7 h-7 flex items-center justify-center hover:bg-accent"
        onClick={() => fileInputRef.current?.click()}
        disabled={disabled}
      >
        <i className="fas fa-image"></i>
      </button>
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleImageUpload}
      />
      {pendingImage && (
        <div id="image-preview" className="flex items-center">
          <img
            src={pendingImage}
            alt="Preview"
            style={{ maxWidth: '50px', maxHeight: '50px', borderRadius: 'var(--border-radius)' }}
          />
          <button
            className="ml-2 text-xs bg-button rounded px-2 py-1"
            onClick={() => setPendingImage(null)}
          >
            Remove
          </button>
        </div>
      )}
      <input
        type="text"
        id="user-input"
        placeholder="Type a message..."
        disabled={disabled}
        className="flex-grow p-2 rounded bg-background text-text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onKeyPress={handleKeyPress}
      />
      <button
        id="send-button"
        className="bg-button text-text rounded-full w-7 h-7 flex items-center justify-center hover:bg-accent"
        onClick={handleSend}
        disabled={disabled}
      >
        <i className="fas fa-paper-plane"></i>
      </button>
    </div>
  );
};
