import { IMessagingTool } from '../../application/ports';
import { configService } from '../config/config.service';

/**
 * Infrastructure implementation for the Reviewer integration via Telegram.
 */
export class TelegramAdapter implements IMessagingTool {
  
  private getConfig() {
    const config = configService.getConfig();
    const botToken = config.telegramBotToken || process.env.TELEGRAM_BOT_TOKEN || '';
    const chatId = config.telegramChatId || process.env.TELEGRAM_CHAT_ID || '';
    return { botToken, chatId, baseUrl: botToken ? `https://api.telegram.org/bot${botToken}` : '' };
  }

  async sendForReview(content: string, imageUrl?: string): Promise<void> {
    const { botToken, chatId, baseUrl } = this.getConfig();
    
    if (!botToken || !chatId) {
      console.warn('[TelegramAdapter] Missing Telegram credentials. Simulating dispatch.');
      console.log(`[TelegramAdapter] Dispatching to Chat ${chatId || 'MOCK_CHAT'}: ${content.substring(0, 50)}...`);
      return;
    }

    try {
      let res;
      
      const captionText = `🔍 *REVIEW REQUIRED*\n\n${content}`;
      const safeCaption = captionText.length > 1024 ? captionText.substring(0, 1020) + '...' : captionText;
      const safeText = captionText.length > 4096 ? captionText.substring(0, 4090) + '...' : captionText;
      
      if (imageUrl) {
        if (imageUrl.startsWith('data:image/')) {
          const form = new FormData();
          form.append('chat_id', chatId);
          form.append('caption', safeCaption);
          // Omit markdown parsing if we are truncating to avoid broken markdown tags, or just omit it for safety
          
          const matches = imageUrl.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
          if (matches && matches.length === 3) {
            const buffer = Buffer.from(matches[2], 'base64');
            const blob = new Blob([buffer], { type: matches[1] });
            form.append('photo', blob, 'image.png');
          }
          
          res = await fetch(`${baseUrl}/sendPhoto`, {
            method: 'POST',
            body: form
          });
        } else {
          // Send Photo with caption
          res = await fetch(`${baseUrl}/sendPhoto`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              chat_id: chatId,
              photo: imageUrl,
              caption: safeCaption,
              parse_mode: 'Markdown'
            })
          });
        }
      } else {
        // Send Text only
        res = await fetch(`${baseUrl}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            text: safeText,
            parse_mode: 'Markdown'
          })
        });
      }

      if (!res.ok) {
         const errText = await res.text();
         throw new Error(`Telegram API Error: ${res.status} ${errText}`);
      }
    } catch (error) {
      console.error('[TelegramAdapter] Failed to send message via Telegram:', error);
      throw error;
    }
  }
}
