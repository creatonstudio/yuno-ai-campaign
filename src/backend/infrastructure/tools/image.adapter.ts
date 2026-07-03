import { IImageTool, ImageToolInput } from '../../application/ports';
import { configService } from '../config/config.service';

/**
 * Infrastructure implementation of Image Tool (GPT Image 2 equivalent).
 * Connects to OpenRouter Images API.
 */
export class ImageGeneratorAdapter implements IImageTool {
  async generateImage(input: ImageToolInput): Promise<string> {
    const config = configService.getConfig();
    const apiKey = config.openRouterApiKey || process.env.OPENROUTER_API_KEY;
    const model = config.openRouterImageModel || 'openai/gpt-image-2';

    if (!apiKey) {
      console.warn('[ImageGeneratorAdapter] OPENROUTER_API_KEY is missing. Using fallback.');
      const safePrompt = encodeURIComponent(input.prompt.substring(0, 800));
      const randomSeed = Math.floor(Math.random() * 1000000);
      return `https://image.pollinations.ai/prompt/${safePrompt}?seed=${randomSeed}&width=1024&height=1024&nologo=true`;
    }

    try {
      const response = await fetch("https://openrouter.ai/api/v1/images", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": "https://aistudio.google.com",
          "X-Title": "Political Campaign Agent"
        },
        body: JSON.stringify({
          model: model,
          prompt: input.prompt
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`OpenRouter Image API error: ${response.status} - ${errText}`);
      }

      const result = await response.json();
      const images = result.data ?? [];
      
      if (images.length > 0) {
        const image = images[0];
        if (image.b64_json) {
           return `data:image/png;base64,${image.b64_json}`;
        }
        if (image.url) {
           return image.url;
        }
      }
      
      throw new Error("No image data returned from API");
    } catch (error) {
      console.error('[ImageGeneratorAdapter] Error:', error);
      // Fallback
      const safePrompt = encodeURIComponent(input.prompt.substring(0, 800));
      return `https://image.pollinations.ai/prompt/${safePrompt}?width=1024&height=1024&nologo=true`;
    }
  }
}
