export * from './emotional-timeline';
export * from './share';

export type EmotionType =
  | 'joy'
  | 'melancholy'
  | 'nostalgia'
  | 'anticipation'
  | 'grief'
  | 'wonder'
  | 'love';

export type PrivacyLevel = 'public' | 'friends' | 'private';

export type RenderFormat = 'trailer' | 'documentary' | 'timeline' | 'future';

export type RenderJobStatus =
  | 'queued'
  | 'processing'
  | 'complete'
  | 'failed'
  | 'cancelled';

export type CinematicStyle =
  | 'vintage-super8'
  | 'modern-minimalist'
  | 'cinematic-epic'
  | 'dreamy-soft-focus'
  | 'black-white-noir'
  | 'vibrant-technicolor'
  | 'raw-documentary'
  | 'animated-watercolor';

export type SubscriptionTier = 'free' | 'plus' | 'pro';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string | null;
  avatarUrl: string | null;
  subscriptionTier: SubscriptionTier;
  subscriptionStatus: 'active' | 'trialing' | 'past_due' | 'cancelled';
  stripeCustomerId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MemoryTag {
  type: 'person' | 'place' | 'date' | 'object';
  value: string;
  confidence: number;
}

export interface Memory {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  date: string | null;
  location: string | null;
  privacyLevel: PrivacyLevel;
  dominantEmotion: EmotionType | null;
  emotionScores: Record<EmotionType, number>;
  tags: MemoryTag[];
  assetUrls: string[];
  embeddingId: string | null;
  status: 'pending' | 'processed' | 'failed';
  createdAt: string;
  updatedAt: string;
}

export interface Scene {
  id: string;
  memoryId: string;
  order: number;
  visualDescription: string;
  emotionalBeat: EmotionType;
  cameraAngle: string;
  colorPalette: string[];
  musicMood: string;
  generatedImageUrl: string | null;
  narrationText: string | null;
  durationSeconds: number;
}

export interface RenderJob {
  id: string;
  userId: string;
  memoryId: string;
  format: RenderFormat;
  style: CinematicStyle;
  status: RenderJobStatus;
  progress: number;
  outputUrl: string | null;
  thumbnailUrl: string | null;
  previewUrl: string | null;
  shareToken: string | null;
  durationSeconds: number | null;
  costCents: number | null;
  errorMessage: string | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export interface EmotionalTimeline {
  userId: string;
  lifeChapters: LifeChapter[];
  emotionTrend: EmotionDataPoint[];
  lastComputedAt: string;
}

export interface LifeChapter {
  id: string;
  userId: string;
  name: string;
  startDate: string;
  endDate: string;
  dominantEmotion: EmotionType;
  representativeMemoryId: string | null;
  memoryCount: number;
}

export interface EmotionDataPoint {
  date: string;
  emotion: EmotionType;
  score: number;
  memoryId: string;
}

export interface FutureMemory {
  id: string;
  userId: string;
  title: string;
  description: string;
  targetDate: string;
  isUnlocked: boolean;
  unlockedAt: string | null;
  generatedScenarioUrl: string | null;
  createdAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  stripeSubscriptionId: string;
  tier: SubscriptionTier;
  status: 'active' | 'trialing' | 'past_due' | 'cancelled' | 'paused';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
}

export interface ShareLink {
  token: string;
  renderJobId: string;
  memoryTitle: string;
  creatorName: string | null;
  videoUrl: string;
  thumbnailUrl: string;
  viewCount: number;
  expiresAt: string | null;
  createdAt: string;
}
