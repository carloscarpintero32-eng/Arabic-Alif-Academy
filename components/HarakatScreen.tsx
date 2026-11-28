import React, { useState, useCallback, useRef } from 'react';
import { Grid, Volume2, Volume1, PlayCircle } from 'lucide-react';
import { speechService } from '../services/geminiService';
import { useSounds } from '../hooks/useSounds';

interface HarakatScreenProps {
  onBack: () => void;
}

const HarakatMarkBadge: React.FC<{ id: string }> = ({ id }) => {
  const isBelow = id === 'kasra';
  const circleCy = isBelow ? 17 : 23;

  return (
    <svg
      className="w-8 h-9 shrink-0"
      viewBox="0 0 34 40"
      fill="none"
      aria-hidden="true"
    >
      {/* Reduced-size dotted circle placeholder for the letter */}
      <circle
        cx="17"
        cy={circleCy}
        r="8"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeDasharray="2.5 2"
        opacity="0.6"
      />

      {/* Fatha: Slanted diagonal stroke directly above */}
      {id === 'fatha' && (
        <path
          d="M 22 6.5 L 12 11"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      )}

      {/* Kasra: Slanted diagonal stroke directly below */}
      {id === 'kasra' && (
        <path
          d="M 22 29 L 12 33.5"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      )}

      {/* Damma: Curved waw loop + tail directly above */}
      {id === 'damma' && (
        <path
          d="M 17.5 7.2 C 18.8 7.2 19.8 6.2 19.8 4.8 C 19.8 3.4 18.5 2.5 17 2.5 C 15.5 2.5 14.2 3.4 14.2 4.8 C 14.2 6 15 7 16.2 7.2 L 13.5 11.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Sukun: Small open circle directly above */}
      {id === 'sukun' && (
        <circle
          cx="17"
          cy="6.5"
          r="3.2"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      )}

      {/* Shadda: 3-tooth crown / 'w' shape directly above */}
      {id === 'shadda' && (
        <path
          d="M 12 5.5 Q 12 9 14.5 9 Q 17 9 17 5.5 Q 17 9 19.5 9 Q 22 9 22 5.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
};

export const HarakatScreen: React.FC<HarakatScreenProps> = ({ onBack }) => {
  const { playNavigation } = useSounds();
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [playingMark, setPlayingMark] = useState<string | null>(null);

  const markAudioRef = useRef<HTMLAudioElement | null>(null);
  const instructionAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopAllAudio = useCallback(() => {
    if (markAudioRef.current) {
      markAudioRef.current.pause();
      markAudioRef.current.currentTime = 0;
      markAudioRef.current = null;
    }
    if (instructionAudioRef.current) {
      instructionAudioRef.current.pause();
      instructionAudioRef.current.currentTime = 0;
      instructionAudioRef.current = null;
    }
    setPlayingMark(null);
    setIsAudioPlaying(false);
  }, []);

  const handleBack = () => {
    stopAllAudio();
    playNavigation();
    onBack();
  };

  const harakat = [
    { id: 'fatha', name: 'Fatha', file: 'harakat-fatha.wav', mark: '◌َ', sound: 'a as in "apple"', example: 'بَ (ba)', color: 'bg-teal-50 border-teal-200 text-teal-700' },
    { id: 'kasra', name: 'Kasra', file: 'harakat-kasra.wav', mark: '◌ِ', sound: 'i as in "sit"', example: 'بِ (bi)', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
    { id: 'damma', name: 'Damma', file: 'harakat-damma.wav', mark: '◌ُ', sound: 'u as in "blue"', example: 'بُ (bu)', color: 'bg-amber-50 border-amber-200 text-amber-700' },
    { id: 'sukun', name: 'Sukun', file: 'harakat-sukun.wav', mark: '◌ْ', sound: 'Silent - stop', example: 'بْ (b)', color: 'bg-slate-50 border-slate-200 text-slate-700' },
    { id: 'shadda', name: 'Shadda', file: 'harakat-shadda.wav', mark: '◌ّ', sound: 'Doubles letter - emphasis', example: 'بّ (bb)', color: 'bg-purple-50 border-purple-200 text-purple-700' },
  ];

  const playHarakatExample = useCallback(async (item: typeof harakat[0]) => {
    if (isAudioPlaying) return;

    if (markAudioRef.current) {
      markAudioRef.current.pause();
      markAudioRef.current.currentTime = 0;
      markAudioRef.current = null;
    }

    setPlayingMark(item.id);
    const primaryPath = `/lessons/${item.file}`;

    try {
      const audio = new Audio(primaryPath);
      markAudioRef.current = audio;

      audio.addEventListener('ended', () => {
        setPlayingMark((current) => (current === item.id ? null : current));
        markAudioRef.current = null;
      });

      audio.addEventListener('error', () => {
        const fallbackPath = `/lessons/${item.id}.wav`;
        const fallbackAudio = new Audio(fallbackPath);
        markAudioRef.current = fallbackAudio;

        fallbackAudio.addEventListener('ended', () => {
          setPlayingMark((current) => (current === item.id ? null : current));
          markAudioRef.current = null;
        });

        fallbackAudio.addEventListener('error', () => {
          console.warn(`Audio file not found: ${primaryPath} or ${fallbackPath}. Falling back to speech synthesizer.`);
          setPlayingMark((current) => (current === item.id ? null : current));
          markAudioRef.current = null;
          const arabicPart = item.example.split(' ')[0];
          speechService.speak(arabicPart);
        });

        fallbackAudio.play().catch(() => {
          setPlayingMark((current) => (current === item.id ? null : current));
          markAudioRef.current = null;
          const arabicPart = item.example.split(' ')[0];
          speechService.speak(arabicPart);
        });
      });

      await audio.play();
    } catch (error) {
      console.warn(`Failed to play harakat audio:`, error);
      setPlayingMark((current) => (current === item.id ? null : current));
      markAudioRef.current = null;
      const arabicPart = item.example.split(' ')[0];
      speechService.speak(arabicPart);
    }
  }, [isAudioPlaying]);

  const playInstruction = useCallback(async () => {
    if (isAudioPlaying) return;

    if (markAudioRef.current) {
      markAudioRef.current.pause();
      markAudioRef.current.currentTime = 0;
      markAudioRef.current = null;
      setPlayingMark(null);
    }

    setIsAudioPlaying(true);
    const audioPath = `/lessons/harakat.wav`;

    try {
      const audio = new Audio(audioPath);
      instructionAudioRef.current = audio;

      audio.addEventListener('ended', () => {
        setIsAudioPlaying(false);
        instructionAudioRef.current = null;
      });

      audio.addEventListener('error', () => {
        console.warn(`Harakat audio file not found: ${audioPath}`);
        setIsAudioPlaying(false);
        instructionAudioRef.current = null;
      });

      await audio.play();
    } catch (error) {
      console.warn(`Failed to play harakat audio:`, error);
      setIsAudioPlaying(false);
      instructionAudioRef.current = null;
    }
  }, [isAudioPlaying]);

  return (
    <div className="flex flex-col h-full justify-between animate-fadeIn select-none space-y-2">
      {/* 1. Header Bar with Back Button */}
      <div className="flex items-center justify-between shrink-0">
        <button
          onClick={handleBack}
          className="flex items-center space-x-1.5 py-1 px-2.5 rounded-lg border border-slate-200 bg-white/80 text-slate-600 hover:bg-slate-100 active:scale-95 transition-all text-xs font-bold shadow-sm"
          title="Back to Study Center"
        >
          <Grid className="w-3.5 h-3.5 text-teal-700" />
          <span>Study Center</span>
        </button>
        <h2 className="text-xl font-black text-slate-800 tracking-tight leading-none">Harakat Marks</h2>
      </div>

      {/* 2. Slim Voice Lesson Banner */}
      <button
        onClick={playInstruction}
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

      {/* 3. 5 Harakat Cards (expanded height, reduced gaps between buttons) */}
      <div className="flex flex-col flex-1 min-h-0 gap-1.5">
        {harakat.map((v) => {
          const isItemPlaying = playingMark === v.id;
          return (
            <button
              key={v.name}
              disabled={isAudioPlaying}
              onClick={() => playHarakatExample(v)}
              className={`group py-2.5 px-3.5 rounded-xl border-2 shadow-sm flex items-center justify-between text-left transition-all active:scale-98 flex-1 min-h-0 ${v.color} ${
                isAudioPlaying ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'
              } ${isItemPlaying ? 'ring-2 ring-teal-500 scale-[1.01]' : ''}`}
            >
              {/* Left Column: Name + Sound + Example */}
              <div className="flex flex-col min-w-0 pr-2">
                <div className="flex items-baseline space-x-1.5">
                  <h3 className="text-[15px] font-black leading-tight text-slate-800">{v.name}</h3>
                  <span className="text-[11px] font-bold opacity-75 uppercase tracking-tight">({v.sound})</span>
                </div>
                <div className="text-xs font-medium leading-tight mt-0.5">
                  Example: <span className="arabic-text text-lg font-bold">{v.example}</span>
                </div>
              </div>

              {/* Right Column: Clean Mark with Reduced Dotted Circle + Speaker Icon */}
              <div className="flex items-center space-x-2 shrink-0 ml-auto">
                <HarakatMarkBadge id={v.id} />
                <div className="w-8 h-8 rounded-full bg-white/80 shadow-inner flex items-center justify-center text-inherit group-hover:bg-white transition-colors">
                  {isItemPlaying ? (
                    <Volume2 className="w-4 h-4 animate-pulse text-inherit" />
                  ) : (
                    <Volume1 className="w-4 h-4 opacity-60 group-hover:opacity-100 text-inherit" />
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* 4. Compact Info Note Pill */}
      <div className="bg-teal-700 text-white py-2 px-3 rounded-xl flex items-center space-x-2.5 shadow-sm shrink-0">
        <div className="bg-white/20 p-1.5 rounded-lg shrink-0">
          <Volume2 className="w-4 h-4 text-teal-100" />
        </div>
        <p className="text-[10px] font-medium leading-tight text-teal-50">
          These marks are often omitted in newspapers! Readers use context to know the correct vowels.
        </p>
      </div>
    </div>
  );
};
