import fs from 'fs/promises';
import path from 'path';
import { supabase } from '../db/supabase';

/**
 * Infrastructure implementation of the File module.
 * Responsible for downloading, caching, and storing artifacts in blob storage (e.g. Supabase Storage) or locally.
 */
export class FileAdapter {
  private readonly storageDir = path.join(process.cwd(), 'storage');

  constructor() {
    this.init();
  }

  private async init() {
    try {
      await fs.mkdir(this.storageDir, { recursive: true });
    } catch (error) {
      console.error('[FileAdapter] Failed to create storage directory:', error);
    }
  }

  async saveFile(fileName: string, data: Buffer, mimeType: string = 'application/octet-stream'): Promise<string> {
    if (supabase) {
       const uniqueFileName = `${Date.now()}-${fileName}`;
       const { data: uploadData, error } = await supabase.storage
          .from('workspace-assets')
          .upload(uniqueFileName, data, { contentType: mimeType });
          
       if (error) {
          console.error('[FileAdapter] Error uploading to Supabase Storage:', error);
       } else {
          const { data: publicUrlData } = supabase.storage.from('workspace-assets').getPublicUrl(uniqueFileName);
          return publicUrlData.publicUrl;
       }
    }
    
    const filePath = path.join(this.storageDir, fileName);
    await fs.writeFile(filePath, data);
    return filePath;
  }

  async fetchAndSaveExternalImage(url: string, fileName: string): Promise<string> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch external file: ${response.statusText}`);
    }
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    // Attempt to determine MIME type from response headers
    const contentType = response.headers.get('content-type') || 'image/png';
    return this.saveFile(fileName, buffer, contentType);
  }
}
