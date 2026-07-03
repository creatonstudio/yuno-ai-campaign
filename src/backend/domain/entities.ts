/**
 * Core Domain Entities for the AI Content Agent Platform.
 * Isolated from infrastructure and frameworks.
 */

export type ArtifactStatus = 'DRAFT' | 'REVIEW' | 'PUBLISHED' | 'FAILED';

export interface EventEntity {
  id: string;
  name: string;
  date: string;
  country: string;
  context: string;
}

export interface ContentArtifact {
  id: string;
  eventId: string;
  textContent: string;
  imageUrl?: string;
  status: ArtifactStatus;
  createdAt: Date;
  updatedAt: Date;
}
