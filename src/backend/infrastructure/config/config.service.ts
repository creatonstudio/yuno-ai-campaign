import fs from 'fs/promises';
import path from 'path';

export interface AppConfig {
  openRouterApiKey: string;
  openRouterImageModel?: string;
  telegramBotToken: string;
  telegramChatId: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
}

export class ConfigService {
  private configPath = path.join(process.cwd(), 'settings.json');
  private config: AppConfig = {
    openRouterApiKey: process.env.OPENROUTER_API_KEY || '',
    openRouterImageModel: process.env.OPENROUTER_IMAGE_MODEL || 'openai/gpt-image-2',
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
    telegramChatId: process.env.TELEGRAM_CHAT_ID || '',
    supabaseUrl: process.env.SUPABASE_URL || '',
    supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
  };

  constructor() {
    this.loadConfig().catch(console.error);
  }

  async loadConfig() {
    try {
      const data = await fs.readFile(this.configPath, 'utf-8');
      const savedConfig = JSON.parse(data);
      this.config = { ...this.config, ...savedConfig };
    } catch (error: any) {
      if (error.code !== 'ENOENT') {
        console.error('[ConfigService] Error loading config:', error);
      }
    }
  }

  async saveConfig(newConfig: Partial<AppConfig>) {
    this.config = { ...this.config, ...newConfig };
    await fs.writeFile(this.configPath, JSON.stringify(this.config, null, 2));
  }

  getConfig(): AppConfig {
    return this.config;
  }
}

export const configService = new ConfigService();
