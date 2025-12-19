
export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  mood: string;
  genre: string;
}

export interface MoodAnalysis {
  mood: string;
  description: string;
  color: string;
  recommendations: Song[];
}

export enum DetectionMode {
  TEXT = 'text',
  CAMERA = 'camera',
  VOICE = 'voice'
}
