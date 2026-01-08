
import { generateSpeech, decodeBase64ToUint8, decodeAudioData } from "../services/gemini";

let audioContext: AudioContext | null = null;

export const playAudio = async (text: string) => {
  try {
    if (!audioContext) {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }

    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    const base64Audio = await generateSpeech(text);
    const audioData = decodeBase64ToUint8(base64Audio);
    const buffer = await decodeAudioData(audioData, audioContext);

    const source = audioContext.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContext.destination);
    source.start(0);
  } catch (error) {
    console.error("Audio playback error:", error);
  }
};
