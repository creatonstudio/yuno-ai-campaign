import { supabase } from '../db/supabase';

export interface WorkspaceFolder {
  id: string;
  parent_id: string | null;
  name: string;
  description: string;
  created_at: string;
}

export interface WorkspaceFile {
  id: string;
  folder_id: string | null;
  title: string;
  type: string;
  storage_path: string;
  summary: string;
  description: string;
  priority: string;
  visibility: string;
  metadata?: any;
  created_at: string;
}

export class WorkspaceDB {
  async getFolders(): Promise<WorkspaceFolder[]> {
    if (!supabase) return [];
    const { data, error } = await supabase.from('workspace_folders').select('*');
    if (error) {
      console.error('[WorkspaceDB] Error fetching folders:', error);
      return [];
    }
    const result = data || [];
    return result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  }

  async createFolder(folder: Omit<WorkspaceFolder, 'id' | 'created_at'>): Promise<WorkspaceFolder> {
    if (!supabase) throw new Error("Supabase is not configured");
    const { data, error } = await supabase.from('workspace_folders').insert([{
      ...folder,
      workspace_id: '00000000-0000-4000-8000-000000000001'
    }]).select().single();
    if (error) throw error;
    return data;
  }

  async updateFolder(id: string, updates: Partial<WorkspaceFolder>): Promise<WorkspaceFolder | null> {
    if (!supabase) return null;
    const { data, error } = await supabase.from('workspace_folders').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async deleteFolder(id: string): Promise<boolean> {
    if (!supabase) return false;
    const { error } = await supabase.from('workspace_folders').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  // Files CRUD
  async getFiles(): Promise<WorkspaceFile[]> {
    if (!supabase) return [];
    const { data, error } = await supabase.from('workspace_files').select('*');
    if (error) {
      console.error('[WorkspaceDB] Error fetching files:', error);
      return [];
    }
    const result = data || [];
    return result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  }

  async createFile(file: Omit<WorkspaceFile, 'id' | 'created_at'>): Promise<WorkspaceFile> {
    if (!supabase) throw new Error("Supabase is not configured");
    const { data, error } = await supabase.from('workspace_files').insert([{
      ...file,
      workspace_id: '00000000-0000-4000-8000-000000000001'
    }]).select().single();
    if (error) throw error;
    return data;
  }

  async updateFile(id: string, updates: Partial<WorkspaceFile>): Promise<WorkspaceFile | null> {
    if (!supabase) return null;
    const { data, error } = await supabase.from('workspace_files').update(updates).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async deleteFile(id: string): Promise<boolean> {
    if (!supabase) return false;
    const { error } = await supabase.from('workspace_files').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  async searchFiles(query: string): Promise<WorkspaceFile[]> {
    if (!supabase) return [];
    const lowerQuery = query.toLowerCase();
    const { data, error } = await supabase.from('workspace_files').select('*');
      
    if (error) {
       console.error('[WorkspaceDB] Error searching files:', error);
       return [];
    }
    
    return (data || []).filter(f => 
      (f.title && f.title.toLowerCase().includes(lowerQuery)) ||
      (f.summary && f.summary.toLowerCase().includes(lowerQuery)) ||
      (f.description && f.description.toLowerCase().includes(lowerQuery)) ||
      (f.metadata?.topics && f.metadata.topics.some((t: string) => t.toLowerCase().includes(lowerQuery)))
    );
  }
}

export const workspaceDB = new WorkspaceDB();
