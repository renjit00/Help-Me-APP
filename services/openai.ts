export interface OpenAIMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface OpenAIRequestOptions {
  apiKey: string;
  model?: string;
  temperature?: number;
  maxTokens?: number;
}

class OpenAIService {
  private apiKey: string;
  private model: string;
  private baseURL = 'https://api.openai.com/v1/chat/completions';

  constructor(apiKey: string) {
    if (!apiKey) {
      throw new Error('OpenAI API key is required');
    }
    this.apiKey = apiKey;
    this.model = 'gpt-3.5-turbo';
  }

  private buildSystemPrompt(): string {
    return `You are a compassionate and professional support assistant. 
Your role is to help users articulate their concerns and provide constructive suggestions for their support request.
Keep responses concise, empathetic, and constructive.
Focus on helping the user express themselves clearly and effectively.
Provide a well-structured response that the user can adapt.`;
  }

  private buildUserPrompt(category: string, initialMessage: string): string {
    return `The user is seeking support in the category: "${category}"
    
They have provided this initial message:
"${initialMessage}"

Please help them improve and expand their message to be more clear and effective. Provide an improved version they can use, while maintaining their original tone and intent.`;
  }

  async generateMessage(
    category: string,
    initialMessage: string,
    options: Partial<OpenAIRequestOptions> = {}
  ): Promise<string> {
    try {
      const requestBody = {
        model: options.model || this.model,
        messages: [
          {
            role: 'system' as const,
            content: this.buildSystemPrompt(),
          },
          {
            role: 'user' as const,
            content: this.buildUserPrompt(category, initialMessage),
          },
        ],
        temperature: options.temperature ?? 0.7,
        max_tokens: options.maxTokens ?? 500,
      };

      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.error?.message || `OpenAI API error: ${response.statusText}`
        );
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;

      if (!content) {
        throw new Error('No response content from OpenAI');
      }

      return content;
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to generate message');
    }
  }

  async generateSuggestions(
    category: string,
    partialMessage: string
  ): Promise<string[]> {
    try {
      const prompt = `Given a support request in category "${category}" with this start:
"${partialMessage}"

Generate 3 brief suggestions (each 1-2 sentences) to continue writing. Make them constructive and empathetic.
Format as a JSON array of strings: ["suggestion1", "suggestion2", "suggestion3"]`;

      const requestBody = {
        model: this.model,
        messages: [
          {
            role: 'user' as const,
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 300,
      };

      const response = await fetch(this.baseURL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch suggestions');
      }

      const data = await response.json();
      const content = data.choices[0]?.message?.content;

      try {
        const suggestions = JSON.parse(content);
        return Array.isArray(suggestions) ? suggestions : [];
      } catch {
        return [];
      }
    } catch (error) {
      console.error('Error generating suggestions:', error);
      return [];
    }
  }
}

let openaiInstance: OpenAIService | null = null;

export function initializeOpenAI(apiKey: string): OpenAIService {
  if (!openaiInstance) {
    openaiInstance = new OpenAIService(apiKey);
  }
  return openaiInstance;
}

export function getOpenAIService(): OpenAIService {
  if (!openaiInstance) {
    throw new Error('OpenAI service not initialized. Call initializeOpenAI first.');
  }
  return openaiInstance;
}

export default OpenAIService;
