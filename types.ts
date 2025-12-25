export enum AppStep {
  LANDING = 'landing',
  UPLOAD = 'upload',
  STAGING = 'staging',
  VIDEO_GEN = 'video_gen',
  PREVIEW = 'preview'
}

export interface StagingStyle {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  promptSuffix: string;
}

export interface StagingState {
  originalImage: string | null;
  stagedImage: string | null;
  stagedVideoUrl: string | null;
  selectedStyle: StagingStyle | null;
  credits: number;
}

/**
 * Interface for the AI Studio key selection utility.
 * Moved inside declare global to ensure it merges with existing global definitions
 * and avoids "subsequent property declarations must have the same type" errors.
 */
declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }

  interface Window {
    // Removed readonly modifier to match existing global declarations and resolve modifier mismatch errors.
    aistudio: AIStudio;
  }
}