import { IAIService, IWorkspaceService } from '../ports';
import { WorkspaceFile } from '../../infrastructure/workspace/workspace.db';

export class IngestFileUseCase {
  constructor(
    private readonly aiService: IAIService,
    private readonly workspaceService: IWorkspaceService,
    private readonly fileAdapter: any // Abstract this properly in a real scenario
  ) {}

  async execute(
    folderId: string | null,
    fileName: string,
    fileType: string,
    fileBuffer: Buffer
  ): Promise<WorkspaceFile> {
    console.log(`[IngestFileUseCase] Ingesting file: ${fileName}`);

    // 1. Save file locally (simulating Supabase Storage)
    const storagePath = await this.fileAdapter.saveFile(fileName, fileBuffer, fileType);

    // 2. Determine if it's an image
    const isImage = fileType.startsWith('image/');
    let base64Image = '';
    if (isImage) {
      base64Image = `data:${fileType};base64,${fileBuffer.toString('base64')}`;
    }

    // 3. Run DeepSeek V4 Flash for Analysis
    const textContent = isImage ? 'Image provided.' : fileBuffer.toString('utf-8');
    
    let prompt = `Analyze this file.\n\nReturn JSON strictly in the following format:\n{\n  "summary": "...",\n  "description": "...",\n  "topics": ["..."],\n  "purpose": "...",\n  "usage_rules": "...",\n  "relationships": ["..."],\n  "suggested_tags": ["..."],\n  "entity": "...",\n  "entity_type": "...",\n  "priority": "..."\n}\n\nFile Content:\n${textContent.substring(0, 5000)}`;

    if (isImage) {
      prompt += `\n\nFor images also analyze and include in JSON:\n  "person": "...",\n  "logo": "...",\n  "document": "...",\n  "background": "...",\n  "business_usage": "...",\n  "avoid_usage": "..."`;
    }

    console.log(`[IngestFileUseCase] Requesting DeepSeek V4 Flash analysis...`);
    
    // Fallback parsing strategy in case model output includes markdown blocks
    let rawResult = '{}';
    try {
      rawResult = await this.aiService.generateContent(
        prompt, 
        'deepseek/deepseek-v4-flash',
        isImage ? [base64Image] : undefined
      );
    } catch (e) {
      console.error('[IngestFileUseCase] AI Analysis failed, proceeding with fallback JSON', e);
    }

    let metadata: any = {};
    try {
      const jsonMatch = rawResult.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        metadata = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.warn('[IngestFileUseCase] Failed to parse JSON from AI output. Using empty metadata.');
    }

    // 4. Generate Embedding (Simulated)
    const mockEmbedding = [0.1, 0.2, -0.1]; // Mock embedding
    console.log(`[IngestFileUseCase] Generated embedding: ${mockEmbedding.length} dimensions`);

    // 5. Save to Workspace Database
    const newFile = await this.workspaceService.createFile({
      folder_id: folderId,
      title: fileName,
      type: isImage ? 'image' : (fileName.endsWith('.pdf') ? 'pdf' : (fileName.endsWith('.docx') ? 'docx' : 'markdown')),
      storage_path: storagePath,
      summary: metadata.summary || 'No summary available.',
      description: metadata.description || '',
      priority: metadata.priority || 'normal',
      visibility: 'private',
      metadata: metadata // Extending db file to save all extracted JSON
    } as any);

    console.log(`[IngestFileUseCase] File ${fileName} successfully ingested and saved.`);
    return newFile;
  }
}
