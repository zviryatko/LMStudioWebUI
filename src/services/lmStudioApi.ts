import { Model, ChatCompletionRequest } from '../types';

export class LMStudioApi {
  constructor(private baseUrl: string) {}

  async getModels(): Promise<Model[]> {
    const response = await fetch(`${this.baseUrl}/v1/models`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });

    if (!response.ok) {
      throw new Error('Failed to fetch models');
    }

    const data = await response.json();
    return data.data || [];
  }

  async ejectModel(modelId: string): Promise<void> {
    await fetch(`${this.baseUrl}/v1/model/eject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: modelId })
    });
  }

  async *streamChatCompletion(
    request: ChatCompletionRequest
  ): AsyncGenerator<{ content?: string; reasoning?: string; done: boolean; usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number } }> {
    const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      throw new Error('Server response was not ok');
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const decoder = new TextDecoder();
    let done = false;

    while (!done) {
      const { value, done: doneReading } = await reader.read();
      done = doneReading;

      if (value) {
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(line => line.trim() !== '');

        for (const line of lines) {
          if (line.startsWith('data:')) {
            const dataStr = line.slice(5).trim();
            if (dataStr === '[DONE]') {
              yield { done: true };
              return;
            }

            try {
              const parsed = JSON.parse(dataStr);
              const delta = parsed.choices[0]?.delta;

              if (delta) {
                yield {
                  content: delta.content,
                  reasoning: delta.reasoning,
                  done: false,
                  usage: parsed.usage
                };
              } else if (parsed.usage) {
                yield { done: false, usage: parsed.usage };
              }
            } catch (err) {
              console.error('Error parsing stream chunk', err);
            }
          } else if (line.startsWith('event:')) {
            const eventType = line.slice(6).trim();
            if (eventType === 'error') {
              throw new Error('Received error event from server');
            }
          }
        }
      }
    }
  }
}
