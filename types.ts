export enum AppState {
  IDLE = 'idle',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  ERROR = 'error'
}

export type ToolMode = 'audio-video' | 'image-ocr' | 'text-utils';

export enum Role {
  USER = 'user',
  MODEL = 'model'
}

export interface Attachment {
  mimeType: string;
  data: string;
  previewUrl: string;
}

export interface Message {
  role: Role;
  text: string;
  attachments?: Attachment[];
}

export interface TranscriptionState {
  status: AppState;
  text: string;
  progress: number;
  fileName?: string;
  error?: string;
}

export interface ImageToolState {
  status: AppState;
  originalFile: File | null;
  previewUrl: string | null;
  extractedText: string;
  error?: string;
}

export interface TextUtilsState {
  status: AppState;
  inputText: string;
  outputText: string;
  mode: 'spellcheck' | 'case' | 'apa' | 'idle';
}
