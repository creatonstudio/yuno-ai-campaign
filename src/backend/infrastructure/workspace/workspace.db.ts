import fs from 'fs/promises';
import path from 'path';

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

export interface WorkspaceDBData {
  folders: WorkspaceFolder[];
  files: WorkspaceFile[];
}

export class WorkspaceDB {
  private dbPath = path.join(process.cwd(), 'workspace.db.json');
  private data: WorkspaceDBData = { folders: [], files: [] };

  constructor() {
    this.init().catch(console.error);
  }

  private async init() {
    try {
      const fileData = await fs.readFile(this.dbPath, 'utf-8');
      this.data = JSON.parse(fileData);
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        // Initialize default folders
        const defaultFolders = ['Brand', 'Assets', 'Knowledge', 'Templates', 'Generated'];
        this.data.folders = defaultFolders.map(name => ({
          id: crypto.randomUUID(),
          parent_id: null,
          name,
          description: `Default ${name} folder`,
          created_at: new Date().toISOString(),
        }));
        
        // Initialize default required files to satisfy Content Agent validation
        const brandFolder = this.data.folders.find(f => f.name === 'Brand')?.id || null;
        const assetsFolder = this.data.folders.find(f => f.name === 'Assets')?.id || null;
        
        this.data.files = [
          {
            id: crypto.randomUUID(),
            folder_id: brandFolder,
            title: 'Brand Guideline',
            type: 'pdf',
            storage_path: '/assets/brand-guideline.pdf',
            summary: 'The main brand guideline document detailing tone, audience, writing guide, and visual guide.',
            description: 'Contains instructions for tone, audience, writing guide, and visual guide.',
            priority: 'high',
            visibility: 'public',
            metadata: { topics: ['brand guideline', 'tone', 'audience', 'writing guide', 'visual guide'] },
            created_at: new Date().toISOString()
          },
          {
            id: crypto.randomUUID(),
            folder_id: assetsFolder,
            title: 'Official Campaign Logo',
            type: 'image',
            storage_path: '/assets/logo.png',
            summary: 'The official logo for the campaign.',
            description: 'Primary logo image.',
            priority: 'high',
            visibility: 'public',
            metadata: { entity_type: 'logo', topics: ['logo'] },
            created_at: new Date().toISOString()
          },
          {
            id: crypto.randomUUID(),
            folder_id: assetsFolder,
            title: 'Candidate Profile Photo',
            type: 'image',
            storage_path: '/assets/candidate.jpg',
            summary: 'The official candidate and founder photo.',
            description: 'Candidate profile picture.',
            priority: 'high',
            visibility: 'public',
            metadata: { entity: 'founder', topics: ['candidate', 'founder'] },
            created_at: new Date().toISOString()
          }
        ];
        
        await this.save();
      } else {
        console.error('[WorkspaceDB] Error loading DB:', error);
      }
    }
  }

  private async save() {
    await fs.writeFile(this.dbPath, JSON.stringify(this.data, null, 2));
  }

  // Folders CRUD
  async getFolders(): Promise<WorkspaceFolder[]> {
    return this.data.folders;
  }

  async createFolder(folder: Omit<WorkspaceFolder, 'id' | 'created_at'>): Promise<WorkspaceFolder> {
    const newFolder: WorkspaceFolder = {
      ...folder,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    this.data.folders.push(newFolder);
    await this.save();
    return newFolder;
  }

  async updateFolder(id: string, updates: Partial<WorkspaceFolder>): Promise<WorkspaceFolder | null> {
    const index = this.data.folders.findIndex(f => f.id === id);
    if (index === -1) return null;
    this.data.folders[index] = { ...this.data.folders[index], ...updates };
    await this.save();
    return this.data.folders[index];
  }

  async deleteFolder(id: string): Promise<boolean> {
    const initialLen = this.data.folders.length;
    this.data.folders = this.data.folders.filter(f => f.id !== id);
    if (this.data.folders.length !== initialLen) {
      await this.save();
      return true;
    }
    return false;
  }

  // Files CRUD
  async getFiles(): Promise<WorkspaceFile[]> {
    return this.data.files;
  }

  async createFile(file: Omit<WorkspaceFile, 'id' | 'created_at'>): Promise<WorkspaceFile> {
    const newFile: WorkspaceFile = {
      ...file,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    this.data.files.push(newFile);
    await this.save();
    return newFile;
  }

  async updateFile(id: string, updates: Partial<WorkspaceFile>): Promise<WorkspaceFile | null> {
    const index = this.data.files.findIndex(f => f.id === id);
    if (index === -1) return null;
    this.data.files[index] = { ...this.data.files[index], ...updates };
    await this.save();
    return this.data.files[index];
  }

  async deleteFile(id: string): Promise<boolean> {
    const initialLen = this.data.files.length;
    this.data.files = this.data.files.filter(f => f.id !== id);
    if (this.data.files.length !== initialLen) {
      await this.save();
      return true;
    }
    return false;
  }
  async searchFiles(query: string): Promise<WorkspaceFile[]> {
    const lowerQuery = query.toLowerCase();
    return this.data.files.filter(f => 
      f.title.toLowerCase().includes(lowerQuery) ||
      f.summary.toLowerCase().includes(lowerQuery) ||
      f.description.toLowerCase().includes(lowerQuery) ||
      (f.metadata?.topics && f.metadata.topics.some((t: string) => t.toLowerCase().includes(lowerQuery)))
    );
  }
}

export const workspaceDB = new WorkspaceDB();
