import { supabase } from '../db/supabase';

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
  async getSchedules(): Promise<CampaignSchedule[]> {
    if (!supabase) return [];
    const { data, error } = await supabase.from('campaign_schedules').select('*').order('created_at', { ascending: false });
    if (error) {
       console.error('[SchedulerDB] Error loading DB:', error);
       return [];
    }
    return (data || []).map(this.mapFromDB);
  }

  async createSchedule(schedule: Omit<CampaignSchedule, 'id' | 'created_at'>): Promise<CampaignSchedule> {
    if (!supabase) throw new Error("Supabase is not configured");
    const dbSchedule = this.mapToDB({ ...schedule, workspace_id: '00000000-0000-4000-8000-000000000001' });
    const { data, error } = await supabase.from('campaign_schedules').insert([dbSchedule]).select().single();
    if (error) throw error;
    return this.mapFromDB(data);
  }

  async updateSchedule(id: string, updates: Partial<CampaignSchedule>): Promise<CampaignSchedule | null> {
    if (!supabase) return null;
    const { data, error } = await supabase.from('campaign_schedules').update(this.mapToDB(updates)).eq('id', id).select().single();
    if (error) throw error;
    return this.mapFromDB(data);
  }

  async deleteSchedule(id: string): Promise<boolean> {
    if (!supabase) return false;
    const { error } = await supabase.from('campaign_schedules').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
  
  private mapFromDB(data: any): CampaignSchedule {
     return {
         ...data,
         campaignType: data.campaign_type,
         workspaceId: data.workspace_id,
         createdAt: data.created_at,
         lastRunAt: data.last_run_at
     };
  }
  
  private mapToDB(data: any): any {
      const result: any = { ...data };
      if (data.campaignType !== undefined) { result.campaign_type = data.campaignType; delete result.campaignType; }
      if (data.workspaceId !== undefined) { result.workspace_id = data.workspaceId; delete result.workspaceId; }
      if (data.createdAt !== undefined) { result.created_at = data.createdAt; delete result.createdAt; }
      if (data.lastRunAt !== undefined) { result.last_run_at = data.lastRunAt; delete result.lastRunAt; }
      return result;
  }
}

export const schedulerDB = new SchedulerDB();
