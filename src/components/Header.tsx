import { use } from 'react';
import { ConnectionContext } from '../contexts/ConnectionContext';

export const Header = () => {
  const {
    serverUrl,
    setServerUrl,
    models,
    currentModel,
    changeModel,
    isConnected,
    connect,
    disconnect,
    connectionStatus
  } = use(ConnectionContext)!;

  const handleConnect = async () => {
    if (isConnected) {
      disconnect();
    } else {
      await connect();
    }
  };

  return (
    <>
      <div
        id="server-url-container"
        className="flex flex-wrap justify-between items-center p-3 bg-inputBg shadow-[var(--shadow)]"
      >
        <input
          type="text"
          id="server-url"
          placeholder="Enter LM Studio server address"
          className="flex-grow p-2 mr-2 mb-2 rounded bg-background text-text"
          value={serverUrl}
          onChange={(e) => setServerUrl(e.target.value)}
          disabled={isConnected}
        />
        <select
          id="model-select"
          disabled={!isConnected}
          className="p-2 text-sm mr-2 mb-2 rounded bg-background text-text"
          value={currentModel}
          onChange={(e) => changeModel(e.target.value)}
        >
          {models.length === 0 ? (
            <option value="">Select a model</option>
          ) : (
            models.map(model => (
              <option key={model.id} value={model.id}>
                {model.id}
              </option>
            ))
          )}
        </select>
        <button
          id="connect-button"
          className="px-4 py-2 bg-button text-text rounded hover:bg-accent transition-colors"
          onClick={handleConnect}
        >
          <i className="fas fa-plug"></i> {isConnected ? 'Disconnect' : 'Connect'}
        </button>
      </div>
      <div
        id="connection-status"
        className="w-full text-center p-2 text-xs bg-inputBg text-gray-300"
        style={{ color: isConnected ? 'var(--accent-color)' : '#f44336' }}
      >
        {connectionStatus}
      </div>
    </>
  );
};
