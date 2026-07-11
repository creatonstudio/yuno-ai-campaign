import { IAIService, IImageTool, IMessagingTool, IWorkspaceService } from '../ports';
import { ContentArtifact } from '../../domain/entities';
import { simulationEmitter } from '../../infrastructure/events/simulation-emitter';

export interface CampaignSchedule {
  id?: string;
  date: string;
  time: string;
  repeat: string;
  campaignType: string;
  workspaceId: string;
  prompt: string;
}

/**
 * Core Use Case: Generates a political campaign post.
 * Implements the Agent pipeline: Scheduler -> Agent -> Workspace -> ImageTool -> Reviewer -> Telegram
 */
export class GenerateCampaignUseCase {
  constructor(
    private readonly aiService: IAIService,
    private readonly imageTool: IImageTool,
    private readonly messagingTool: IMessagingTool,
    private readonly workspaceService: IWorkspaceService
  ) {}

  private logEvent(scheduleId: string | undefined, message: string, status: 'INFO' | 'ERROR' | 'SUCCESS' = 'INFO') {
    console.log(`[UseCase] ${message}`);
    simulationEmitter.emit('log', { scheduleId: scheduleId || 'manual', message, status, timestamp: new Date().toISOString() });
  }

  async execute(schedule?: CampaignSchedule): Promise<void> {
    const scheduleId = schedule?.id;
    this.logEvent(scheduleId, 'Starting autonomous political campaign generation cycle...');
    
    let eventName = 'Indonesia Event';
    let eventContext = 'National updates and campaign announcements.';
    
    if (schedule) {
       eventName = schedule.campaignType;
       eventContext = schedule.prompt;
    } else {
      const events = await this.workspaceService.getUpcomingEvents('Indonesia');
      if (events.length === 0) {
        this.logEvent(scheduleId, 'No upcoming events found. Skipping cycle.', 'INFO');
        return;
      }
      eventName = events[0].name;
      eventContext = events[0].context;
    }

    this.logEvent(scheduleId, `Processing event/schedule: ${eventName}`);

    try {
      // 2. Understand task & Initial Retrieval
      this.logEvent(scheduleId, `Searching workspace for context: ${eventName}`);
      let searchResults = await this.workspaceService.searchWorkspace(eventName);
      
      const requiredKeywords = [
        'brand guideline',
        'tone',
        'audience',
        'writing guide',
        'visual guide',
        'logo',
        'candidate'
      ];

      const keywordSynonyms: Record<string, string[]> = {
        'candidate': ['candidate', 'person', 'founder', 'human', 'man', 'woman'],
        'logo': ['logo', 'icon', 'brandmark', 'symbol'],
        'brand guideline': ['brand guideline', 'brand', 'guideline', 'style guide']
      };

      const checkKeywordMatch = (file: any, keyword: string) => {
         const terms = keywordSynonyms[keyword] || [keyword];
         return terms.some(term => 
            file.title?.toLowerCase().includes(term) || 
            file.description?.toLowerCase().includes(term) ||
            file.summary?.toLowerCase().includes(term) ||
            (file.metadata?.topics && file.metadata.topics.some((t: string) => t.toLowerCase().includes(term))) ||
            (file.metadata?.person && file.metadata.person.toLowerCase().includes(term))
         );
      };

      // Fallback search to ensure we have as much context as possible
      for (const keyword of requiredKeywords) {
          const termsToSearch = keywordSynonyms[keyword] || [keyword];
          let fallbackResults: any[] = [];
          for (const term of termsToSearch) {
              const results = await this.workspaceService.searchWorkspace(term);
              fallbackResults = [...fallbackResults, ...results];
          }
          searchResults = [...searchResults, ...fallbackResults];
      }

      // Remove duplicates from searchResults
      const uniqueResults = Array.from(new Map(searchResults.map(item => [item.id, item])).values());
      searchResults = uniqueResults;

      // 6. Build Context Object (Art Director context)
      const contextObject = searchResults.map(file => {
          return JSON.stringify({
            id: file.id,
            title: file.title,
            summary: file.summary,
            description: file.description,
            type: file.type,
            metadata: file.metadata
          });
      }).join('\n');

      this.logEvent(scheduleId, `Built workspace context with ${searchResults.length} files. Forwarding to Art Director (deepseek-v4-pro)...`);

      // 8. Art Director Agent (DeepSeek)
      const artDirectorPrompt = `You are an elite Art Director and Political Campaign Strategist. Your goal is to create a design brief for an Image Generation Agent.

You are focusing on a political candidate's personal branding. It is crucial to show the candidate's face, family/coworkers depending on the event, and highlight their personality.

You have access to the following workspace assets (provided as JSON):
${contextObject}

Understand the campaign brief.
Event/Campaign Type: ${eventName}. 
Context/Prompt: ${eventContext}. 
Target Audience: Indonesian voters.

Read the available workspace files carefully.
Select the best reference images (logos, candidate photos, brand guidelines) up to 14 maximum. Use their IDs.
Formulate a highly detailed image generation prompt covering copywriting, poster style, vibes, and tone.

Respond ONLY in JSON matching this exact format:
{
  "copywriting": "...",
  "image_generation_prompt": "...",
  "reference_image_ids": ["id1", "id2"]
}`;
      
      this.logEvent(scheduleId, 'Generating Art Director Brief...');
      const artDirectorResponse = await this.aiService.generateContent(artDirectorPrompt, 'deepseek/deepseek-v4-pro');
      
      // Parse JSON
      let artDirectorData: any = {};
      try {
          // Attempt to extract JSON if model wrapped it in markdown code blocks
          const jsonMatch = artDirectorResponse.match(/```(?:json)?\n?([\s\S]*?)\n?```/);
          const rawJson = jsonMatch ? jsonMatch[1] : artDirectorResponse.trim();
          artDirectorData = JSON.parse(rawJson);
      } catch (err: any) {
          throw new Error(`[Agent Error] Failed to parse Art Director output as JSON: ${err.message}\nOutput: ${artDirectorResponse}`);
      }
      
      const captionContent = artDirectorData.copywriting || "Default caption";
      const imageBrief = artDirectorData.image_generation_prompt || "Default prompt";
      const referenceImageIds = artDirectorData.reference_image_ids || [];

      // Collect reference images
      const referenceAssets = searchResults.filter(f => referenceImageIds.includes(f.id));
      const attachedAssets = referenceAssets
          .filter(f => f.type === 'image' && f.storage_path)
          .map(f => f.storage_path as string);
          
      const logoFile = referenceAssets.find(f => f.metadata?.entity_type === 'logo' || f.title.toLowerCase().includes('logo'));
      const founderFile = referenceAssets.find(f => f.metadata?.entity === 'founder' || f.title.toLowerCase().includes('founder') || f.title.toLowerCase().includes('candidate'));
      
      let brandColors: string[] = [];
      const brandColorFile = searchResults.find(f => f.title.toLowerCase().includes('brand') || f.title.toLowerCase().includes('color'));
      if (brandColorFile && brandColorFile.metadata?.topics) {
          brandColors = brandColorFile.metadata.topics;
      }
      
      const imageGenerationInput = {
        prompt: imageBrief,
        attachedAssets: attachedAssets.length > 0 ? attachedAssets : undefined,
        logoUrl: logoFile ? logoFile.storage_path : undefined,
        founderPhotoUrl: founderFile ? founderFile.storage_path : undefined,
        brandColors: brandColors.length > 0 ? brandColors : undefined
      };

      this.logEvent(scheduleId, `Calling Image Tool with the following input format:
Prompt: ${imageGenerationInput.prompt}
Attached Images count: ${imageGenerationInput.attachedAssets?.length || 0}
Logo URL passed: ${imageGenerationInput.logoUrl || 'None'}
Founder Photo URL passed: ${imageGenerationInput.founderPhotoUrl || 'None'}
Brand Colors passed: ${imageGenerationInput.brandColors?.join(', ') || 'None'}
Max references limited to: 14 (will be enforced by ImageAdapter)`);

      this.logEvent(scheduleId, `Agent requested image generation. Waiting for human approval...`);
      
      let allAssetsWithNames: {name: string, url: string}[] = [];
      if (attachedAssets.length > 0) {
          allAssetsWithNames.push(...referenceAssets.filter(f => f.type === 'image' && f.storage_path).map(f => ({ name: f.title, url: f.storage_path as string })));
      }
      if (logoFile && logoFile.storage_path) allAssetsWithNames.push({ name: logoFile.title, url: logoFile.storage_path });
      if (founderFile && founderFile.storage_path) allAssetsWithNames.push({ name: founderFile.title, url: founderFile.storage_path });
      
      allAssetsWithNames = allAssetsWithNames.slice(0, 14);

      let finalPreviewPrompt = imageBrief;
      if (brandColors.length > 0) {
          finalPreviewPrompt += `\nIncorporate these brand colors: ${brandColors.join(', ')}`;
      }

      const previewPayload: any[] = [];
      
      for (const asset of allAssetsWithNames) {
          try {
              // Attempt to read local file or fetch URL
              let base64Data = "";
              let mimeType = "image/jpeg";

              if (asset.url.startsWith('http')) {
                  const resp = await fetch(asset.url);
                  if (resp.ok) {
                      const buffer = await resp.arrayBuffer();
                      base64Data = Buffer.from(buffer).toString('base64');
                      mimeType = resp.headers.get('content-type') || 'image/jpeg';
                  }
              } else {
                  const fs = await import('fs/promises');
                  const path = await import('path');
                  const buffer = await fs.readFile(asset.url);
                  base64Data = buffer.toString('base64');
                  const ext = path.extname(asset.url).toLowerCase();
                  if (ext === '.png') mimeType = 'image/png';
                  else if (ext === '.webp') mimeType = 'image/webp';
              }

              if (base64Data) {
                  previewPayload.push({
                      type: 'image',
                      data: base64Data.substring(0, 50) + '... (truncated for preview)',
                      mime_type: mimeType,
                      _debug_fileName: asset.name // Added for human review as requested
                  });
              }
          } catch (e) {
              // ignore
          }
      }

      previewPayload.push({
          type: 'text',
          text: finalPreviewPrompt
      });
      
      const approvalData = {
        scheduleId: scheduleId || 'manual',
        input: imageGenerationInput,
        previewPayload: previewPayload
      };
      
      simulationEmitter.emit('pending_image_approval', approvalData);

      // Wait for approval
      const isApproved = await new Promise((resolve) => {
        const handler = (data: { scheduleId: string, approved: boolean }) => {
          if (data.scheduleId === (scheduleId || 'manual')) {
            simulationEmitter.off('resolve_image_approval', handler);
            resolve(data.approved);
          }
        };
        simulationEmitter.on('resolve_image_approval', handler);
      });

      if (!isApproved) {
        throw new Error('Image generation was rejected by user.');
      }

      this.logEvent(scheduleId, `Image generation approved. Proceeding...`);
      
      const imageUrl = await this.imageTool.generateImage(imageGenerationInput);

      // 11. Review (Save to Workspace)
      this.logEvent(scheduleId, 'Reviewing and Saving Artifact to Workspace...');
      const artifact: ContentArtifact = {
        id: crypto.randomUUID(),
        eventId: 'scheduled',
        textContent: captionContent,
        imageUrl: imageUrl,
        status: 'REVIEW',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      await this.workspaceService.saveArtifact(artifact);
      
      // Save directly to Workspace Generated Folder
      try {
        const { workspaceDB } = await import('../../infrastructure/workspace/workspace.db');
        const folders = await workspaceDB.getFolders();
        let generatedFolder = folders.find(f => f.name === 'Generated');
        if (!generatedFolder) {
            generatedFolder = await workspaceDB.createFolder({ parent_id: null, name: 'Generated', description: 'Generated artifacts' });
        }
        await workspaceDB.createFile({
            folder_id: generatedFolder.id,
            title: `${eventName} - Generated Draft`,
            type: 'markdown',
            storage_path: imageUrl, // store image url for now
            summary: captionContent.substring(0, 100) + '...',
            description: captionContent,
            priority: 'normal',
            visibility: 'private',
            metadata: { type: 'generated_campaign' }
        } as any);
      } catch(e) {
        console.error('[UseCase] Failed saving to workspace db directly:', e);
      }

      // 12. Telegram
      this.logEvent(scheduleId, 'Sending generated draft to Reviewer via Telegram...');
      await this.messagingTool.sendForReview(artifact.textContent, artifact.imageUrl);
      // Emit an artifact event to easily show the result
      simulationEmitter.emit('artifact', { scheduleId: scheduleId || 'manual', artifact });

      this.logEvent(scheduleId, `Cycle completed successfully for event: ${eventName}`, 'SUCCESS');
      
    } catch (error: any) {
      this.logEvent(scheduleId, `Error processing event ${eventName}: ${error.message}`, 'ERROR');
    }
  }
}

