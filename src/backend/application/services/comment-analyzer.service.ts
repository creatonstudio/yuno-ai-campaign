import { OpenRouterAdapter } from '../../infrastructure/ai/openrouter.adapter';
import { commentRepository } from '../../infrastructure/instagram/comment.repository';

export class CommentAnalyzerService {
  private aiService: OpenRouterAdapter;
  public processingState: Record<string, { total: number; processed: number; isRunning: boolean }> = {};

  constructor() {
    this.aiService = new OpenRouterAdapter();
  }

  async processCommentsBatch(postId: string, batchSize: number = 20) {
    if (this.processingState[postId]?.isRunning) {
      throw new Error("Already processing comments for this post");
    }

    const allComments = await commentRepository.getCommentsByPost(postId);
    const unprocessed = allComments.filter(c => !c.processed);

    if (unprocessed.length === 0) return 0;

    this.processingState[postId] = {
      total: unprocessed.length,
      processed: 0,
      isRunning: true
    };

    // Run asynchronously
    this.runBatchProcessing(postId, unprocessed, batchSize).catch(e => {
      console.error("[CommentAnalyzer] Error processing batch:", e);
      if (this.processingState[postId]) {
        this.processingState[postId].isRunning = false;
      }
    });

    return unprocessed.length;
  }

  private async runBatchProcessing(postId: string, comments: any[], batchSize: number) {
    for (let i = 0; i < comments.length; i += batchSize) {
      const batch = comments.slice(i, i + batchSize);
      
      const prompt = this.buildPrompt(batch);
      
      try {
        const response = await this.aiService.generateContent(prompt, "deepseek/deepseek-v4-flash");
        
        // Parse the JSON response
        let parsedResult: any = [];
        try {
          const jsonMatch = response.match(/```(?:json)?\n?([\s\S]*?)\n?```/);
          const rawJson = jsonMatch ? jsonMatch[1] : response.trim();
          parsedResult = JSON.parse(rawJson);
        } catch (e) {
          console.error("Failed to parse JSON from AI", response);
          continue; // Skip this batch on parse error
        }

        // Validate and save
        if (Array.isArray(parsedResult)) {
          for (const item of parsedResult) {
            if (item.instagram_comment_id && item.classification) {
              await commentRepository.updateCommentClassification(item.instagram_comment_id, item.classification);
            }
          }
        }

        this.processingState[postId].processed += batch.length;
        
      } catch (e) {
        console.error("OpenRouter API error in batch:", e);
        // Wait and retry could be added here
      }
    }
    
    this.processingState[postId].isRunning = false;
  }

  private buildPrompt(batch: any[]) {
    const commentsJson = batch.map(c => ({
      id: c.instagram_comment_id,
      text: c.text
    }));

    return `You are an AI assistant analyzing Instagram comments for a political campaign.
Classify each comment and return a JSON array matching exactly this structure. DO NOT return markdown formatting, just pure JSON.

Schema per comment:
{
  "instagram_comment_id": "the id provided",
  "classification": {
    "sentiment": "Supportive" | "Neutral" | "Critical",
    "primary_category": "string",
    "secondary_tags": ["tag1", "tag2"],
    "emotion": "string",
    "constructive": boolean,
    "toxicity": "None" | "Low" | "Medium" | "High",
    "topic": "string",
    "summary": "1 sentence summary",
    "confidence": 0.0 to 1.0
  }
}

Allowed secondary tags: Praise, Agreement, Disagreement, Constructive Criticism, Policy Suggestion, Question, Request, Complaint, Personal Experience, Fact Claim, Misinformation Concern, Sarcasm, Humor, Attack, Insult, Hate Speech, Profanity, Spam, Bot-like, Campaign Support, Campaign Opposition, Volunteer Interest, Donation Interest, Media Feedback, Debate Reaction, Leadership, Trust, Integrity, Corruption, Economy, Education, Healthcare, Infrastructure, Transportation, Housing, Environment, Agriculture, Employment, Taxes, Security, Religion, Culture, Local Issues, National Issues, Youth, Women, Senior Citizens, Business, Small Business, Technology, Foreign Policy, Other.

Allowed emotions: Hope, Anger, Fear, Joy, Pride, Disappointment, Frustration, Confusion, Concern, Excitement, Neutral.

Comments to process:
${JSON.stringify(commentsJson, null, 2)}`;
  }
}

export const commentAnalyzerService = new CommentAnalyzerService();
