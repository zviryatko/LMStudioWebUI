import { createContext, ReactNode } from 'react';
import { useConnection } from '../hooks/useConnection';
import { Model } from '../types';
import { LMStudioApi } from '../services/lmStudioApi';

interface ConnectionContextType {
  isConnected: boolean;
  serverUrl: string;
  setServerUrl: (url: string) => void;
  models: Model[];
  currentModel: string;
  connectionStatus: string;
  api: LMStudioApi | null;
  connect: () => Promise<boolean>;
  disconnect: () => void;
  changeModel: (modelId: string) => Promise<void>;
}

export const ConnectionContext = createContext<ConnectionContextType | null>(null);

interface ConnectionProviderProps {
  children: ReactNode;
}

export const ConnectionProvider = ({ children }: ConnectionProviderProps) => {
  const connectionState = useConnection();

  return (
    <ConnectionContext.Provider value={connectionState}>
      {children}
    </ConnectionContext.Provider>
  );
};
