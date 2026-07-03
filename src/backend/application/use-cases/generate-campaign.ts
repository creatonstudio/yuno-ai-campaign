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

      let missingKeywords = requiredKeywords.filter(keyword => {
         return !searchResults.some(file => 
           file.title.toLowerCase().includes(keyword) || 
           file.description.toLowerCase().includes(keyword) ||
           file.summary.toLowerCase().includes(keyword) ||
           (file.metadata?.topics && file.metadata.topics.some((t: string) => t.toLowerCase().includes(keyword)))
         );
      });

      // If something is missing: search again.
      if (missingKeywords.length > 0) {
          this.logEvent(scheduleId, `Missing required assets: ${missingKeywords.join(', ')}. Searching again...`);
          for (const keyword of missingKeywords) {
              const fallbackResults = await this.workspaceService.searchWorkspace(keyword);
              searchResults = [...searchResults, ...fallbackResults];
          }
          
          // Re-evaluate missing keywords
          missingKeywords = requiredKeywords.filter(keyword => {
             return !searchResults.some(file => 
               file.title.toLowerCase().includes(keyword) || 
               file.description.toLowerCase().includes(keyword) ||
               file.summary.toLowerCase().includes(keyword) ||
               (file.metadata?.topics && file.metadata.topics.some((t: string) => t.toLowerCase().includes(keyword)))
             );
          });
      }

      // 3. Validate Context (If still missing: stop generation)
      if (missingKeywords.length > 0) {
          throw new Error(`[Agent Error] Missing required assets: ${missingKeywords.join(', ')}. The workspace is the source of truth. Cannot generate from memory.`);
      }

      // Remove duplicates from searchResults
      const uniqueResults = Array.from(new Map(searchResults.map(item => [item.id, item])).values());
      searchResults = uniqueResults;

      // 4 & 5. Read relevant files & Collect assets
      const attachedAssets = searchResults
          .filter(f => f.type === 'image')
          .map(f => f.storage_path || ''); // Placeholder until real storage

      const logoFile = searchResults.find(f => f.metadata?.entity_type === 'logo' || f.title.toLowerCase().includes('logo'));
      const founderFile = searchResults.find(f => f.metadata?.entity === 'founder' || f.title.toLowerCase().includes('founder') || f.title.toLowerCase().includes('candidate'));
      const brandColorFile = searchResults.find(f => f.title.toLowerCase().includes('brand') || f.title.toLowerCase().includes('color'));
      let brandColors: string[] = [];
      if (brandColorFile && brandColorFile.metadata?.topics) {
          brandColors = brandColorFile.metadata.topics; // fallback strategy
      }

      // 6. Build Context Object
      const contextObject = searchResults.map(file => {
          return `Title: ${file.title}\nSummary: ${file.summary}\nDescription: ${file.description}\nTopics: ${file.metadata?.topics?.join(', ') || 'None'}\n`;
      }).join('\n---\n');

      this.logEvent(scheduleId, `Built context with ${searchResults.length} files. Required assets validated.`);

      // 8. Generate Caption
      const captionPrompt = `Task: Write a compelling political campaign social media post.
Event/Campaign Type: ${eventName}. 
Context/Prompt: ${eventContext}. 
Target Audience: Indonesian voters.

Workspace Context (Source of Truth):
${contextObject}

Instructions: 
Use ONLY the provided workspace context. Do not hallucinate or invent business information. 
Make the post engaging.`;
      
      this.logEvent(scheduleId, 'Generating Caption content...');
      const captionContent = await this.aiService.generateContent(captionPrompt, 'deepseek/deepseek-chat');

      // 9. Generate Image Brief
      const imageBriefPrompt = `Based on the following campaign caption and context, generate a precise, high-quality image generation prompt (max 1000 characters) for an AI image generator (like DALL-E) to create a political campaign poster.

Context:
${contextObject}

Caption:
${captionContent}

Provide ONLY the image generation prompt text, nothing else.`;
      
      this.logEvent(scheduleId, 'Drafting Image Brief...');
      const imageBrief = await this.aiService.generateContent(imageBriefPrompt, 'deepseek/deepseek-chat');

      // 10. Call Image Tool
      this.logEvent(scheduleId, 'Calling Image Tool generation...');
      const imageUrl = await this.imageTool.generateImage({
        prompt: imageBrief.trim(),
        attachedAssets: attachedAssets.length > 0 ? attachedAssets : undefined,
        logoUrl: logoFile ? logoFile.storage_path : undefined,
        founderPhotoUrl: founderFile ? founderFile.storage_path : undefined,
        brandColors: brandColors.length > 0 ? brandColors : undefined
      });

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

