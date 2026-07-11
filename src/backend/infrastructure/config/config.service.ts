import fs from 'fs/promises';
import path from 'path';

export interface AppConfig {
  openRouterImageModel?: string;
}

export class ConfigService {
  private configPath = path.join(process.cwd(), 'settings.json');
  private config: AppConfig = {
    openRouterImageModel: process.env.OPENROUTER_IMAGE_MODEL || 'gemini-3.1-flash-image',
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

  getOpenRouterApiKey(): string {
    return process.env.OPENROUTER_API_KEY || '';
  }

  getTelegramBotToken(): string {
    return process.env.TELEGRAM_BOT_TOKEN || '';
  }

  getTelegramChatId(): string {
    return process.env.TELEGRAM_CHAT_ID || '';
  }

  getSupabaseUrl(): string {
    return process.env.SUPABASE_URL || '';
  }

  getSupabaseKey(): string {
    return process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  }
}

export const configService = new ConfigService();
