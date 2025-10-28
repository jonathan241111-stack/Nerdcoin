import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getChatResponse } from '@/lib/chat-service';
import type { ChatCompletionMessageParam } from 'openai/resources/chat';

vi.mock('openai', () => ({
  default: class MockOpenAI {
    constructor() {
      return {
        chat: {
          completions: {
            create: vi.fn().mockImplementation(async () => ({
              [Symbol.asyncIterator]: async function* () {
                yield {
                  choices: [{
                    delta: {
                      reasoning_content: 'Test reasoning'
                    }
                  }]
                };
                yield {
                  choices: [{
                    delta: {
                      content: 'Test response'
                    }
                  }]
                };
              }
            }))
          }
        }
      };
    }
  }
}));

describe('chat-service', () => {
  const mockHistory: ChatCompletionMessageParam[] = [
    { role: 'user', content: 'Previous message' }
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset environment before each test
    process.env.VITE_OPENAI_API_KEY = 'test-key';
  });

  it('returns combined response with reasoning', async () => {
    const response = await getChatResponse('Test message', mockHistory);
    expect(response).toContain('Test reasoning');
    expect(response).toContain('Test response');
  });

  it('handles empty message', async () => {
    await expect(() => getChatResponse('', mockHistory))
      .rejects
      .toThrow('Bericht mag niet leeg zijn');
  });

  it('handles missing API key', async () => {
    process.env.VITE_OPENAI_API_KEY = '';
    await expect(() => getChatResponse('Test', mockHistory))
      .rejects
      .toThrow('API key niet geconfigureerd');
  });
});