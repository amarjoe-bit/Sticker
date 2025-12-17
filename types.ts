export interface StickerImage {
  id: string;
  originalData: string; // Base64 of original upload
  generatedData?: string; // Base64 of generated sticker
  mimeType: string;
  prompt: string;
  status: 'idle' | 'generating' | 'complete' | 'error';
  error?: string;
  timestamp: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface ImageEditRequest {
  imageData: string;
  mimeType: string;
  prompt: string;
}
