import fs from 'fs/promises';
import path from 'path';

export interface CampaignSchedule {
  id: string;
  date: string;
  time: string;
  repeat: string;
  campaignType: string;
  workspaceId: string;
  prompt: string;
  createdAt: string;
  lastRunAt?: string;
}

export class SchedulerDB {
  private dbPath = path.join(process.cwd(), 'scheduler.db.json');
  private data: { schedules: CampaignSchedule[] } = { schedules: [] };

  constructor() {
    this.init().catch(console.error);
  }

  private async init() {
    try {
      const fileData = await fs.readFile(this.dbPath, 'utf-8');
      this.data = JSON.parse(fileData);
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        // Init empty
        this.data.schedules = [];
        await this.save();
      } else {
        console.error('[SchedulerDB] Error loading DB:', error);
      }
    }
  }

  private async save() {
    await fs.writeFile(this.dbPath, JSON.stringify(this.data, null, 2));
  }

  async getSchedules(): Promise<CampaignSchedule[]> {
    return this.data.schedules;
  }

  async createSchedule(schedule: Omit<CampaignSchedule, 'id' | 'createdAt'>): Promise<CampaignSchedule> {
    const newSchedule: CampaignSchedule = {
      ...schedule,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    this.data.schedules.push(newSchedule);
    await this.save();
    return newSchedule;
  }

  async updateSchedule(id: string, updates: Partial<CampaignSchedule>): Promise<CampaignSchedule | null> {
    const index = this.data.schedules.findIndex(s => s.id === id);
    if (index === -1) return null;
    this.data.schedules[index] = { ...this.data.schedules[index], ...updates };
    await this.save();
    return this.data.schedules[index];
  }

  async deleteSchedule(id: string): Promise<boolean> {
    const initialLen = this.data.schedules.length;
    this.data.schedules = this.data.schedules.filter(s => s.id !== id);
    if (this.data.schedules.length !== initialLen) {
      await this.save();
      return true;
    }
    return false;
  }
}

export const schedulerDB = new SchedulerDB();
