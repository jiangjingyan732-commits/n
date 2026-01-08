
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { DictionaryEntry } from "../types";

const API_KEY = process.env.API_KEY || "";

export const translateText = async (text: string): Promise<DictionaryEntry> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Translate the following English word, phrase, or sentence to Chinese: "${text}". 
    Provide a concise, direct, non-textbook explanation. Focus on real-world usage and cultural nuance. 
    Include standard IPA phonetic symbols for words or short phrases.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          input: { type: Type.STRING },
          phonetic: { type: Type.STRING, description: "Standard IPA phonetic symbols between slashes, e.g., /əˈbɪl.ə.ti/. Return empty string for long sentences." },
          definition: { type: Type.STRING, description: "Direct Chinese definition" },
          partOfSpeech: { type: Type.STRING, description: "N/A if it's a long sentence" },
          tone: { type: Type.STRING, description: "Casual, formal, sarcastic, etc." },
          usageScenarios: { type: Type.STRING, description: "Where is this typically used?" },
          culturalContext: { type: Type.STRING, description: "Cultural origin or background" },
          examples: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                english: { type: Type.STRING },
                chinese: { type: Type.STRING }
              },
              required: ["english", "chinese"]
            }
          },
          relatedWords: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                word: { type: Type.STRING },
                difference: { type: Type.STRING }
              },
              required: ["word", "difference"]
            }
          }
        },
        required: ["input", "phonetic", "definition", "partOfSpeech", "tone", "usageScenarios", "culturalContext", "examples", "relatedWords"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateSpeech = async (text: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Failed to generate audio");
  return base64Audio;
};

// PCM decoding helpers
export function decodeBase64ToUint8(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
