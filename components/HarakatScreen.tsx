import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Grid, Volume2, Volume1, PlayCircle, Square } from 'lucide-react';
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

  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const playbackTokenRef = useRef(0);

  const stopAllAudio = useCallback(() => {
    playbackTokenRef.current += 1;
    if (activeAudioRef.current) {
      const audio = activeAudioRef.current;
      activeAudioRef.current = null;
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute('src');
      audio.load();
    }
    speechService.stop();
    setPlayingMark(null);
    setIsAudioPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAllAudio();
    };
  }, [stopAllAudio]);

  const handleBack = () => {
    stopAllAudio();
    playNavigation();
    onBack();
  };

  const playAudioCandidates = useCallback(async (
    paths: string[],
    token: number,
    onEnded: () => void,
  ): Promise<boolean> => {
    for (const path of paths) {
      if (playbackTokenRef.current !== token) return true;

      const started = await new Promise<boolean>((resolve) => {
        const audio = new Audio();
        audio.preload = 'auto';
        activeAudioRef.current = audio;

        let settled = false;
        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          resolve(ok);
        };

        const handleError = () => {
          if (activeAudioRef.current === audio) {
            activeAudioRef.current = null;
          }
          finish(false);
        };

        const handleEnded = () => {
          if (activeAudioRef.current === audio) {
            activeAudioRef.current = null;
          }
          if (playbackTokenRef.current === token) {
            onEnded();
          }
        };

        audio.addEventListener('error', handleError, { once: true });
        audio.addEventListener('ended', handleEnded, { once: true });
        audio.src = path;

        audio.play()
          .then(() => {
            if (playbackTokenRef.current !== token) {
              audio.pause();
              audio.currentTime = 0;
              finish(true);
              return;
            }
            finish(true);
          })
          .catch((error) => {
            if (playbackTokenRef.current !== token || error?.name === 'AbortError') {
              finish(true);
              return;
            }
            if (activeAudioRef.current === audio) {
              activeAudioRef.current = null;
            }
            finish(false);
          });
      });

      if (started) return true;
    }

    return false;
  }, []);

  const harakat = [
    { id: 'fatha', name: 'Fatha', file: 'harakat-fatha.wav', mark: '◌َ', sound: 'a as in "apple"', example: 'بَ (ba)', color: 'bg-teal-50 border-teal-200 text-teal-700' },
    { id: 'kasra', name: 'Kasra', file: 'harakat-kasra.wav', mark: '◌ِ', sound: 'i as in "sit"', example: 'بِ (bi)', color: 'bg-emerald-50 border-emerald-200 text-emerald-700' },
    { id: 'damma', name: 'Damma', file: 'harakat-damma.wav', mark: '◌ُ', sound: 'u as in "blue"', example: 'بُ (bu)', color: 'bg-amber-50 border-amber-200 text-amber-700' },
    { id: 'sukun', name: 'Sukun', file: 'harakat-sukun.wav', mark: '◌ْ', sound: 'Silent - stop', example: 'بْ (b)', color: 'bg-slate-50 border-slate-200 text-slate-700' },
    { id: 'shadda', name: 'Shadda', file: 'harakat-shadda.wav', mark: '◌ّ', sound: 'Doubles letter - emphasis', example: 'بّ (bb)', color: 'bg-purple-50 border-purple-200 text-purple-700' },
  ];

  const playHarakatExample = useCallback(async (item: typeof harakat[0]) => {
    if (playingMark === item.id) {
      stopAllAudio();
      return;
    }

    stopAllAudio();
    const token = playbackTokenRef.current;
    setPlayingMark(item.id);

    const started = await playAudioCandidates(
      [`/lessons/${item.file}`, `/lessons/${item.id}.wav`],
      token,
      () => setPlayingMark((current) => (current === item.id ? null : current)),
    );

    if (!started && playbackTokenRef.current === token) {
      console.warn(`Audio file not found for ${item.id}. Falling back to speech synthesizer.`);
      const arabicPart = item.example.split(' ')[0];
      await speechService.speak(arabicPart);
      if (playbackTokenRef.current === token) {
        setPlayingMark((current) => (current === item.id ? null : current));
      }
    }
  }, [playingMark, stopAllAudio, playAudioCandidates]);

  const playInstruction = useCallback(async () => {
    if (isAudioPlaying) {
      stopAllAudio();
      return;
    }

    stopAllAudio();
    const token = playbackTokenRef.current;
    setIsAudioPlaying(true);

    const started = await playAudioCandidates(
      ['/lessons/harakat.wav'],
      token,
      () => setIsAudioPlaying(false),
    );

    if (!started && playbackTokenRef.current === token) {
      console.warn('Harakat audio file not found: /lessons/harakat.wav');
      setIsAudioPlaying(false);
    }
  }, [isAudioPlaying, stopAllAudio, playAudioCandidates]);

  return (
    <div className="flex flex-col h-full justify-between animate-fadeIn select-none space-y-2">
      {/* 1. Header Bar with Back Button */}
      <div className="flex items-center justify-between shrink-0">
        <button
          onClick={handleBack}
          className="flex items-center space-x-1.5 py-1 px-2.5 rounded-lg border border-slate-200 bg-white/80 text-slate-600 hover:bg-slate-100 active:scale-95 transition-all text-xs font-bold shadow-sm"
          title="Back to Reading Rules"
        >
          <Grid className="w-3.5 h-3.5 text-purple-600" />
          <span>Reading Rules</span>
        </button>
        <h2 className="text-xl font-black text-slate-800 tracking-tight leading-none">Harakat Marks</h2>
      </div>

      {/* 2. Slim Voice Lesson Banner */}
      <button
        onClick={playInstruction}
        className={`w-full shrink-0 flex items-center justify-center space-x-2 py-2 px-3 rounded-xl border transition-all transform active:scale-98 shadow-sm ${
          isAudioPlaying
            ? 'bg-amber-100 border-amber-300 text-amber-800 ring-2 ring-amber-400/40 hover:bg-amber-200/80'
            : 'bg-amber-50/90 border-amber-200 text-amber-800 hover:bg-amber-100'
        }`}
      >
        {isAudioPlaying ? (
          <Square className="w-3.5 h-3.5 text-amber-700 fill-amber-700" />
        ) : (
          <PlayCircle className="w-4 h-4 text-amber-600" />
        )}
        <span className="text-xs font-extrabold uppercase tracking-wider">
          {isAudioPlaying ? 'Stop Voice Lesson' : 'Play Voice Lesson'}
        </span>
      </button>

      {/* 3. 5 Harakat Cards (expanded height, reduced gaps between buttons) */}
      <div className="flex flex-col flex-1 min-h-0 gap-1.5">
        {harakat.map((v) => {
          const isItemPlaying = playingMark === v.id;
          return (
            <button
              key={v.name}
              onClick={() => playHarakatExample(v)}
              className={`group py-2.5 px-3.5 rounded-xl border-2 shadow-sm flex items-center justify-between text-left transition-all active:scale-98 flex-1 min-h-0 hover:shadow-md ${v.color} ${
                isItemPlaying ? 'ring-2 ring-teal-500 scale-[1.01]' : ''
              }`}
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
