import { useState, useCallback } from 'react';
import { LMStudioApi } from '../services/lmStudioApi';
import { Model } from '../types';

export const useConnection = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [serverUrl, setServerUrl] = useState(window.location.origin);
  const [models, setModels] = useState<Model[]>([]);
  const [currentModel, setCurrentModel] = useState<string>('');
  const [connectionStatus, setConnectionStatus] = useState('Disconnected');
  const [api, setApi] = useState<LMStudioApi | null>(null);

  const connect = useCallback(async () => {
    if (!serverUrl) {
      setConnectionStatus('Please enter a valid server address');
      return false;
    }

    try {
      setConnectionStatus('Connecting...');
      const apiInstance = new LMStudioApi(serverUrl);
      const fetchedModels = await apiInstance.getModels();

      if (fetchedModels.length === 0) {
        throw new Error('No models available');
      }

      setApi(apiInstance);
      setModels(fetchedModels);
      setCurrentModel(fetchedModels[0].id);
      setIsConnected(true);
      setConnectionStatus('Connected');
      return true;
    } catch (error) {
      console.error('Connection error:', error);
      setConnectionStatus('Failed to connect');
      setIsConnected(false);
      return false;
    }
  }, [serverUrl]);

  const disconnect = useCallback(() => {
    setIsConnected(false);
    setConnectionStatus('Disconnected');
    setCurrentModel('');
    setApi(null);
  }, []);

  const changeModel = useCallback(async (newModelId: string) => {
    if (api && currentModel && currentModel !== newModelId) {
      try {
        await api.ejectModel(currentModel);
      } catch (error) {
        console.error('Error ejecting model:', error);
      }
    }
    setCurrentModel(newModelId);
  }, [api, currentModel]);

  return {
    isConnected,
    serverUrl,
    setServerUrl,
    models,
    currentModel,
    connectionStatus,
    api,
    connect,
    disconnect,
    changeModel
  };
};
