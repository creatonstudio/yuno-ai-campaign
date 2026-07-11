import fs from 'fs/promises';
import path from 'path';

export interface InstagramComment {
  id: string;
  instagram_comment_id: string;
  instagram_post_id: string;
  username: string;
  text: string;
  timestamp: string;
  parent_comment_id: string | null;
  reply_count: number;
  processed: boolean;
  classification?: CommentClassification;
}

export interface CommentClassification {
  sentiment: 'Supportive' | 'Neutral' | 'Critical';
  primary_category: string;
  secondary_tags: string[];
  emotion: string;
  constructive: boolean;
  toxicity: 'None' | 'Low' | 'Medium' | 'High';
  topic: string;
  summary: string;
  confidence: number;
}

export class CommentRepository {
  private dbPath: string;

  constructor() {
    this.dbPath = path.join(process.cwd(), 'data', 'comments.json');
    this.initDb();
  }

  private async initDb() {
    try {
      await fs.mkdir(path.dirname(this.dbPath), { recursive: true });
      try {
        await fs.access(this.dbPath);
      } catch {
        await fs.writeFile(this.dbPath, JSON.stringify([]));
      }
    } catch (e) {
      console.error('[CommentRepository] Failed to initialize DB', e);
    }
  }

  private async readData(): Promise<InstagramComment[]> {
    try {
      const data = await fs.readFile(this.dbPath, 'utf-8');
      return JSON.parse(data);
    } catch (e) {
      return [];
    }
  }

  private async writeData(data: InstagramComment[]): Promise<void> {
    await fs.writeFile(this.dbPath, JSON.stringify(data, null, 2));
  }

  async saveComments(comments: InstagramComment[]): Promise<void> {
    const data = await this.readData();
    const existingIds = new Set(data.map(c => c.instagram_comment_id));
    
    let added = 0;
    for (const comment of comments) {
      if (!existingIds.has(comment.instagram_comment_id)) {
        data.push(comment);
        added++;
      }
    }
    
    if (added > 0) {
      await this.writeData(data);
    }
  }

  async getUnprocessedComments(limit: number = 100): Promise<InstagramComment[]> {
    const data = await this.readData();
    return data.filter(c => !c.processed).slice(0, limit);
  }

  async updateCommentClassification(commentId: string, classification: CommentClassification): Promise<void> {
    const data = await this.readData();
    const index = data.findIndex(c => c.instagram_comment_id === commentId);
    
    if (index !== -1) {
      data[index].processed = true;
      data[index].classification = classification;
      await this.writeData(data);
    }
  }

  async getCommentsByPost(postId: string): Promise<InstagramComment[]> {
    const data = await this.readData();
    if (postId === 'all') return data;
    return data.filter(c => c.instagram_post_id === postId);
  }

  async getAnalytics(postId: string) {
    const comments = await this.getCommentsByPost(postId);
    const processed = comments.filter(c => c.processed && c.classification);
    
    if (processed.length === 0) return null;

    let supportive = 0, neutral = 0, critical = 0;
    let constructiveCount = 0;
    const emotions: Record<string, number> = {};
    const topics: Record<string, number> = {};
    const tags: Record<string, number> = {};

    for (const c of processed) {
      const cls = c.classification!;
      
      if (cls.sentiment === 'Supportive') supportive++;
      else if (cls.sentiment === 'Neutral') neutral++;
      else if (cls.sentiment === 'Critical') critical++;

      if (cls.constructive) constructiveCount++;

      emotions[cls.emotion] = (emotions[cls.emotion] || 0) + 1;
      topics[cls.topic] = (topics[cls.topic] || 0) + 1;
      
      for (const tag of cls.secondary_tags) {
        tags[tag] = (tags[tag] || 0) + 1;
      }
    }

    const totalProcessed = processed.length;

    return {
      totalComments: comments.length,
      processedCount: totalProcessed,
      sentiment: {
        supportive: Math.round((supportive / totalProcessed) * 100),
        neutral: Math.round((neutral / totalProcessed) * 100),
        critical: Math.round((critical / totalProcessed) * 100)
      },
      constructiveCount,
      emotions: Object.entries(emotions).sort((a, b) => b[1] - a[1]).slice(0, 5),
      topics: Object.entries(topics).sort((a, b) => b[1] - a[1]).slice(0, 5),
      tags: Object.entries(tags).sort((a, b) => b[1] - a[1]).slice(0, 10),
    };
  }
}

export const commentRepository = new CommentRepository();
