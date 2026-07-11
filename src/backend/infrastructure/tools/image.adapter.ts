import { IImageTool, ImageToolInput } from '../../application/ports';
import { configService } from '../config/config.service';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs/promises';
import path from 'path';

/**
 * Infrastructure implementation of Image Tool (GPT Image 2 equivalent).
 * Connects to OpenRouter Images API and Gemini Interactions API.
 */
export class ImageGeneratorAdapter implements IImageTool {
  private async getAssetData(urlOrPath: string): Promise<{ data: string; mimeType: string }> {
    if (urlOrPath.startsWith('http')) {
      const resp = await fetch(urlOrPath);
      if (!resp.ok) throw new Error(`Failed to fetch URL: ${urlOrPath}`);
      const buffer = await resp.arrayBuffer();
      return {
        data: Buffer.from(buffer).toString('base64'),
        mimeType: resp.headers.get('content-type') || 'image/jpeg'
      };
    } else {
      // Local path
      const buffer = await fs.readFile(urlOrPath);
      const ext = path.extname(urlOrPath).toLowerCase();
      let mimeType = 'image/jpeg';
      if (ext === '.png') mimeType = 'image/png';
      if (ext === '.webp') mimeType = 'image/webp';
      if (ext === '.gif') mimeType = 'image/gif';
      return {
        data: buffer.toString('base64'),
        mimeType
      };
    }
  }

  async generateImage(input: ImageToolInput): Promise<string> {
    const config = configService.getConfig();
    const model = config.openRouterImageModel || 'gemini-3.1-flash-lite-image';

    try {
      if (model === 'gemini-3.1-flash-image' || model === 'gemini-3.1-flash-lite-image') {
        const geminiApiKey = process.env.GEMINI_API_KEY;
        if (!geminiApiKey) {
          throw new Error('GEMINI_API_KEY is missing for Gemini image generation.');
        }

        const ai = new GoogleGenAI({ apiKey: geminiApiKey });
        
        // Prepare inputs
        const geminiInput: any[] = [];
        
        let allImages = [...(input.attachedAssets || [])];
        if (input.logoUrl) allImages.push(input.logoUrl);
        if (input.founderPhotoUrl) allImages.push(input.founderPhotoUrl);
        
        // Limit to 14 images max as requested
        allImages = allImages.slice(0, 14);

        // Fetch and encode images
        for (const url of allImages) {
          try {
            const { data, mimeType } = await this.getAssetData(url);
            geminiInput.push({
              type: 'image',
              data: data,
              mime_type: mimeType
            });
          } catch (err) {
            console.warn(`[ImageGeneratorAdapter] Failed to fetch attached asset ${url}`, err);
          }
        }

        let finalPrompt = input.prompt;
        if (input.brandColors && input.brandColors.length > 0) {
          finalPrompt += `\nIncorporate these brand colors: ${input.brandColors.join(', ')}`;
        }

        geminiInput.push({
          type: 'text',
          text: finalPrompt
        });

        const interaction = await ai.interactions.create({
          model: model,
          input: geminiInput,
          response_modalities: ['image'],
          generation_config: {
            image_config: {
              aspect_ratio: "16:9",
              image_size: "1K"
            },
          },
        });

        for (const step of interaction.steps) {
          if (step.type === 'model_output') {
            const imageContent = step.content?.find(c => c.type === 'image');
            if (imageContent && imageContent.data) {
              const mimeType = imageContent.mime_type || 'image/png';
              return `data:${mimeType};base64,${imageContent.data}`;
            }
          }
        }
        
        throw new Error('No image returned from Gemini');
      } else {
        // OpenRouter fallback
        const apiKey = configService.getOpenRouterApiKey();
        if (!apiKey) {
          console.warn('[ImageGeneratorAdapter] OPENROUTER_API_KEY is missing. Using fallback.');
          const safePrompt = encodeURIComponent(input.prompt.substring(0, 800));
          const randomSeed = Math.floor(Math.random() * 1000000);
          return `https://image.pollinations.ai/prompt/${safePrompt}?seed=${randomSeed}&width=1024&height=1024&nologo=true`;
        }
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
      }
    } catch (error) {
      console.error('[ImageGeneratorAdapter] Error:', error);
      // Fallback
      const safePrompt = encodeURIComponent(input.prompt.substring(0, 800));
      return `https://image.pollinations.ai/prompt/${safePrompt}?width=1024&height=1024&nologo=true`;
    }
  }
}
