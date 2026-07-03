import { IAIService } from '../../application/ports';
import { configService } from '../config/config.service';

/**
 * Infrastructure implementation of AI Service using OpenRouter.
 * Connects to models like DeepSeek.
 */
export class OpenRouterAdapter implements IAIService {
  
  private getApiKey(): string {
    const config = configService.getConfig();
    return config.openRouterApiKey || process.env.OPENROUTER_API_KEY || '';
  }

  async generateContent(prompt: string, model: string = "deepseek/deepseek-chat", images?: string[]): Promise<string> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      console.warn('[OpenRouterAdapter] OPENROUTER_API_KEY is missing. Simulating output for architecture demo.');
      return `[Generated Content from ${model}] Placeholder response for prompt: ${prompt}`;
    }

    try {
      let messageContent: any = prompt;
      if (images && images.length > 0) {
        messageContent = [
          { type: "text", text: prompt },
          ...images.slice(0, 16).map(url => ({ type: "image_url", image_url: { url } }))
        ];
      }

      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://aistudio.google.com",
          "X-Title": "Political Campaign Agent"
        },
        body: JSON.stringify({
          model: model,
          messages: [
            {
              role: "user",
              content: messageContent
            }
          ]
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`OpenRouter API error: ${response.status} - ${errText}`);
      }

      const data = await response.json();
      return data.choices?.[0]?.message?.content || "";
    } catch (error) {
      console.error('[OpenRouterAdapter] Error:', error);
      throw error;
    }
  }
}
