import { GoogleGenAI } from '@google/genai';

/**
 * Serverseitiger Gemini-Client.
 * Der API-Schlüssel wird ausschließlich serverseitig über `process.env.GEMINI_API_KEY`
 * gelesen und gelangt niemals in den Browser.
 */
export function getGeminiClient(options?: { apiVersion?: string }): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }
  return new GoogleGenAI({
    apiKey,
    ...(options?.apiVersion ? { apiVersion: options.apiVersion } : {}),
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export const GEMINI_MODELS = {
  dialogue: 'gemini-4-hydrogen',
  transcribe: 'gemini-3.5-transcribe',
  tts: 'gemini-3.8-flash-lite-tts',
} as const;
