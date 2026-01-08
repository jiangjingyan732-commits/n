
import React, { useState } from 'react';
import { playAudio } from '../utils/audio';

interface AudioButtonProps {
  text: string;
  size?: 'sm' | 'md';
}

const AudioButton: React.FC<AudioButtonProps> = ({ text, size = 'md' }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) return;
    setIsPlaying(true);
    await playAudio(text);
    // Rough estimate for playback duration based on text length to reset state
    // In a real app, we would listen for the 'ended' event of the AudioBufferSourceNode
    setTimeout(() => setIsPlaying(false), Math.max(1000, text.length * 80));
  };

  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <button
      onClick={handlePlay}
      disabled={isPlaying}
      className={`p-2 rounded-full hover:bg-indigo-100 transition-colors duration-200 text-indigo-600 ${isPlaying ? 'opacity-50' : ''}`}
      title="Listen"
    >
      <svg className={iconSize} fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
      </svg>
    </button>
  );
};

export default AudioButton;
