import React, { useState, useCallback, useRef, useEffect } from 'react';
import { ALPHABET_DATA } from '../constants';
import { useSounds } from '../hooks/useSounds';
import { ArrowRight, ArrowLeft, PlayCircle, Volume2, Grid as GridIcon, Volume1 } from 'lucide-react';
import { Example } from '../types';

interface LessonScreenProps {
  batchIndex: number;
  onComplete: () => void;
  onBackToModules: () => void;
  currentLetterIndex: number;
  setCurrentLetterIndex: (index: number) => void;
}

const HighlightedWord: React.FC<{ example: Example }> = ({ example }) => {
  return (
    <div className="flex flex-col items-center leading-tight">
      <div className="text-2xl arabic-text dir-rtl">
        <span className="text-slate-400">{example.prefix}</span>
        <span className="text-teal-700 font-bold">{example.letter}</span>
        <span className="text-slate-400">{example.suffix}</span>
      </div>
      <div className="text-[9px] text-slate-500 font-bold uppercase tracking-tight">
        {example.translation}
      </div>
    </div>
  );
};

export const LessonScreen: React.FC<LessonScreenProps> = ({ 
  batchIndex, 
  onComplete, 
  onBackToModules,
  currentLetterIndex,
  setCurrentLetterIndex
}) => {
  const letters = ALPHABET_DATA.slice(batchIndex * 7, (batchIndex + 1) * 7);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isWordPlaying, setIsWordPlaying] = useState(false);
  const currentLetter = letters[currentLetterIndex];
  const { playClick, playNavigation } = useSounds();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAllAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsAudioPlaying(false);
    setIsWordPlaying(false);
  }, []);

  // Cleanup audio on letter change or unmount
  useEffect(() => {
    stopAllAudio();
    return () => {
      stopAllAudio();
    };
  }, [currentLetterIndex, stopAllAudio]);

  const playInstruction = useCallback(async () => {
    if (isAudioPlaying || !currentLetter) return;

    stopAllAudio();
    setIsAudioPlaying(true);

    const audioPath = `/lessons/letter-${currentLetter.id}.wav`;

    try {
      const audio = new Audio(audioPath);
      audioRef.current = audio;

      audio.addEventListener('ended', () => {
        setIsAudioPlaying(false);
        audioRef.current = null;
      });

      audio.addEventListener('error', () => {
        console.warn(`Audio file not found: ${audioPath}`);
        setIsAudioPlaying(false);
        audioRef.current = null;
      });

      await audio.play();
    } catch (error) {
      console.warn(`Failed to play audio for letter ${currentLetter.name}:`, error);
      setIsAudioPlaying(false);
      audioRef.current = null;
    }
  }, [currentLetter, isAudioPlaying, stopAllAudio]);

  const playWord = useCallback(async (example: Example, position: string) => {
    if (isAudioPlaying || isWordPlaying) return;

    stopAllAudio();
    setIsWordPlaying(true);

    const audioPath = `/words/letter-${currentLetter.id}-${position}.wav`;

    try {
      const audio = new Audio(audioPath);
      audioRef.current = audio;

      audio.addEventListener('ended', () => {
        setIsWordPlaying(false);
        audioRef.current = null;
      });

      audio.addEventListener('error', () => {
        console.warn(`Word audio file not found: ${audioPath}`);
        setIsWordPlaying(false);
        audioRef.current = null;
      });

      await audio.play();
    } catch (error) {
      console.warn(`Failed to play word audio for ${example.translation}:`, error);
      setIsWordPlaying(false);
      audioRef.current = null;
    }
  }, [currentLetter, isAudioPlaying, isWordPlaying, stopAllAudio]);

  const handleNext = () => {
    playClick();
    stopAllAudio();

    if (currentLetterIndex < letters.length - 1) {
      setCurrentLetterIndex(currentLetterIndex + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    playClick();
    stopAllAudio();
    setCurrentLetterIndex(currentLetterIndex - 1);
  };

  const handleBack = () => {
    stopAllAudio();
    playNavigation();
    onBackToModules();
  };

  if (!currentLetter) return <div className="p-10 text-center">Loading...</div>;

  return (
    <div className="flex flex-col h-full justify-between animate-fadeIn select-none space-y-2">
      {/* 1. Header Row */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <button
            onClick={handleBack}
            className="flex items-center space-x-1.5 py-1 px-2.5 rounded-lg border border-slate-200 bg-white/80 text-slate-600 hover:bg-slate-100 active:scale-95 transition-all text-xs font-bold shadow-sm"
            title="Back to Groups"
          >
            <GridIcon className="w-3.5 h-3.5 text-teal-700" />
            <span>Groups</span>
          </button>
          <h2 className="text-lg font-black text-slate-800 tracking-tight leading-none">
            Letter {currentLetter.name}
            <span className="text-slate-400 text-xs font-semibold uppercase ml-1.5">/{currentLetter.transliteration}/</span>
          </h2>
        </div>
        <span className="text-xs font-black text-teal-700 bg-teal-50 border border-teal-200/70 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
          {currentLetterIndex + 1} / {letters.length}
        </span>
      </div>

      {/* 2. Slim Voice Lesson Banner */}
      <button
        onClick={() => playInstruction()}
        disabled={isAudioPlaying}
        className={`w-full shrink-0 flex items-center justify-center space-x-2 py-2 px-3 rounded-xl border transition-all transform active:scale-98 shadow-sm ${
          isAudioPlaying
            ? 'bg-amber-100 border-amber-300 text-amber-800 ring-2 ring-amber-400/40 cursor-not-allowed'
            : 'bg-amber-50/90 border-amber-200 text-amber-800 hover:bg-amber-100'
        }`}
      >
        {isAudioPlaying ? (
          <Volume2 className="w-4 h-4 text-amber-600 animate-pulse" />
        ) : (
          <PlayCircle className="w-4 h-4 text-amber-600" />
        )}
        <span className="text-xs font-extrabold uppercase tracking-wider">
          {isAudioPlaying ? 'Playing Tutorial...' : 'Play Voice Lesson'}
        </span>
      </button>

      {/* 3. Shapes Grid (2x2, flex-1 to fill available space proportionally) */}
      <div className="grid grid-cols-2 gap-2 flex-1 min-h-0">
        {[
          { label: 'Isolated', shape: currentLetter.isolated, ex: currentLetter.examples.isolated, position: 'isolated' },
          { label: 'Initial', shape: currentLetter.initial, ex: currentLetter.examples.initial, position: 'initial' },
          { label: 'Medial', shape: currentLetter.medial, ex: currentLetter.examples.medial, position: 'medial' },
          { label: 'Final', shape: currentLetter.final, ex: currentLetter.examples.final, position: 'final' },
        ].map((state) => (
          <button
            key={state.label}
            disabled={isAudioPlaying || isWordPlaying}
            onClick={() => playWord(state.ex, state.position)}
            className={`group relative bg-white border-2 rounded-xl p-2.5 text-center shadow-sm flex flex-col items-center justify-between transition-all ${
              isAudioPlaying || isWordPlaying
                ? 'border-slate-300 opacity-60 cursor-not-allowed'
                : 'border-slate-300 hover:border-teal-400 hover:shadow-md active:scale-95'
            }`}
          >
            {/* Top row: Form label + speaker icon */}
            <div className="w-full flex items-center justify-between leading-none">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{state.label}</span>
              <Volume1 className="w-3.5 h-3.5 text-amber-500 opacity-70 group-hover:opacity-100 transition-opacity" />
            </div>

            {/* Main Arabic Letter Form */}
            <span className="text-5xl arabic-text text-teal-700 leading-none group-hover:scale-105 transition-transform my-auto">
              {state.shape}
            </span>

            {/* Example Word */}
            <HighlightedWord example={state.ex} />
          </button>
        ))}
      </div>

      {/* 4. Compact Teacher's Note */}
      <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 shrink-0">
        <h4 className="text-[9px] font-black text-slate-400 uppercase tracking-wider mb-0.5 leading-none">Teacher's Note</h4>
        <p className="text-[11px] text-slate-600 leading-snug line-clamp-2">
          {[currentLetter.englishComparison, currentLetter.mouthTips].filter(Boolean).join(' ')}
        </p>
      </div>

      {/* 5. Bottom Navigation Controls (Single row) */}
      <div className="flex items-center space-x-2 shrink-0 pt-0.5">
        {currentLetterIndex > 0 && (
          <button
            onClick={handlePrevious}
            className="flex items-center justify-center space-x-1.5 bg-white border border-slate-200 text-slate-600 py-3 px-4 rounded-xl text-xs font-bold hover:bg-slate-50 active:scale-95 transition-all shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Prev</span>
          </button>
        )}

        <button
          onClick={handleNext}
          className="flex-1 flex items-center justify-center space-x-2 bg-teal-700 text-white py-3 px-5 rounded-xl text-sm font-black hover:bg-teal-800 active:scale-95 transition-all shadow-md"
        >
          <span>{currentLetterIndex === letters.length - 1 ? 'Start Practice' : 'Next Letter'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
