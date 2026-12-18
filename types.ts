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
