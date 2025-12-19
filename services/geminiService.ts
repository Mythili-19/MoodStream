
import { GoogleGenAI, Type, GenerateContentResponse, Modality } from "@google/genai";
import { MoodAnalysis, Song } from "../types";

const API_KEY = process.env.API_KEY || "";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  async analyzeMood(input: string | { data: string; mimeType: string }): Promise<MoodAnalysis> {
    const isImage = typeof input !== 'string';
    const model = 'gemini-3-flash-preview';

    const prompt = isImage 
      ? "Analyze this person's facial expression and surroundings to determine their current emotional state. Suggest 5 specific songs that would fit this mood."
      : `The user says: "${input}". Analyze their emotional state and suggest 5 specific songs that would fit this mood.`;

    const contents = isImage 
      ? { parts: [ { inlineData: input }, { text: prompt } ] }
      : prompt;

    const response = await this.ai.models.generateContent({
      model,
      contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mood: { type: Type.STRING, description: "The primary emotion detected (e.g. Joyful, Melancholic, Energetic)" },
            description: { type: Type.STRING, description: "A brief explanation of the mood detection" },
            color: { type: Type.STRING, description: "A hex color code representing this mood" },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  artist: { type: Type.STRING },
                  album: { type: Type.STRING },
                  coverUrl: { type: Type.STRING },
                  mood: { type: Type.STRING },
                  genre: { type: Type.STRING }
                },
                required: ["title", "artist"]
              }
            }
          },
          required: ["mood", "description", "color", "recommendations"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    
    // Add fallback cover images if missing
    data.recommendations = data.recommendations.map((song: any, index: number) => ({
      ...song,
      id: song.id || `song-${index}`,
      coverUrl: song.coverUrl || `https://picsum.photos/seed/${encodeURIComponent(song.title)}/300/300`,
      album: song.album || "Unknown Album",
      genre: song.genre || "N/A"
    }));

    return data as MoodAnalysis;
  }

  // Live session helper
  async connectVoice(callbacks: any) {
    return this.ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-09-2025',
      callbacks,
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Puck' } }
        },
        systemInstruction: "You are an empathetic music therapist. Listen to the user's voice and tone. Chat with them briefly to understand their mood, then mention that you're picking some music for them. Keep it conversational."
      }
    });
  }
}

export const gemini = new GeminiService();
