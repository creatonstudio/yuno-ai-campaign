import { ContentArtifact, EventEntity } from '../domain/entities';

// AI Module Port
export interface IAIService {
  generateContent(prompt: string, model: string, images?: string[]): Promise<string>;
}

// Tool Module Ports
export interface ImageToolInput {
  prompt: string;
  attachedAssets?: string[];
  brandColors?: string[];
  logoUrl?: string;
  founderPhotoUrl?: string;
}

export interface IImageTool {
  generateImage(input: ImageToolInput): Promise<string>;
}

export interface IMessagingTool {
  sendForReview(content: string, imageUrl?: string): Promise<void>;
}

// Workspace Module Port
export interface IWorkspaceService {
  saveArtifact(artifact: ContentArtifact): Promise<void>;
  getUpcomingEvents(country: string): Promise<EventEntity[]>;
  createFile(fileData: any): Promise<any>;
  searchWorkspace(query: string): Promise<any[]>;
}
