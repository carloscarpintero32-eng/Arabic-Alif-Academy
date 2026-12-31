import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Grid, Volume2, Volume1, PlayCircle, Square } from 'lucide-react';
import { speechService } from '../services/geminiService';
import { useSounds } from '../hooks/useSounds';

interface TanweenScreenProps {
  onBack: () => void;
}

const TanweenMarkBadge: React.FC<{ id: string }> = ({ id }) => {
  const isBelow = id === 'kasratain';
  const circleCy = isBelow ? 15 : 25;

  return (
    <svg
      className="w-9 h-10 shrink-0"
      viewBox="0 0 34 40"
      fill="none"
      aria-hidden="true"
    >
      {/* Dotted circle placeholder for the letter */}
      <circle
        cx="17"
        cy={circleCy}
        r="7.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeDasharray="2.5 2"
        opacity="0.6"
      />

      {/* Fathatain: Two parallel slanted diagonal strokes directly above */}
      {id === 'fathatain' && (
        <>
          <path
            d="M 22.5 4.5 L 11.5 9"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M 22.5 9.5 L 11.5 14"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Kasratain: Two parallel slanted diagonal strokes directly below */}
      {id === 'kasratain' && (
        <>
          <path
            d="M 22.5 26 L 11.5 30.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M 22.5 31 L 11.5 35.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Dammatain: Twin curved waw loops directly above */}
      {id === 'dammatain' && (
        <>
          <path
            d="M 14 8.5 C 15.2 8.5 16 7.6 16 6.4 C 16 5.2 14.9 4.4 13.7 4.4 C 12.5 4.4 11.5 5.2 11.5 6.4 C 11.5 7.4 12.1 8.2 13.1 8.5 L 10.8 12.6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 21.2 8.5 C 22.4 8.5 23.2 7.6 23.2 6.4 C 23.2 5.2 22.1 4.4 20.9 4.4 C 19.7 4.4 18.7 5.2 18.7 6.4 C 18.7 7.4 19.3 8.2 20.3 8.5 L 18 12.6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
};

export const TanweenScreen: React.FC<TanweenScreenProps> = ({ onBack }) => {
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

  const tanweenMarks = [
    {
      id: 'fathatain',
      name: 'Fathatain',
      file: 'tanween-fathatain.wav',
      sound: '-an as in "ban"',
      example: 'بًا (ban)',
      wordExample: 'كِتَابًا',
      wordMeaning: 'kitāban • I read a book',
      ruleHint: 'Usually pairs with a silent Alif (ا)',
      color: 'bg-teal-50 border-teal-200 text-teal-700',
    },
    {
      id: 'kasratain',
      name: 'Kasratain',
      file: 'tanween-kasratain.wav',
      sound: '-in as in "bin"',
      example: 'بٍ (bin)',
      wordExample: 'بَيْتٍ',
      wordMeaning: 'kitābin • In a book',
      ruleHint: 'Double Kasra placed below the letter',
      color: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    },
    {
      id: 'dammatain',
      name: 'Dammatain',
      file: 'tanween-dammatain.wav',
      sound: '-un as in "moon"',
      example: 'بٌ (bun)',
      wordExample: 'كِتَابٌ',
      wordMeaning: 'kitābun • This is a book',
      ruleHint: 'Double Damma placed above the letter',
      color: 'bg-amber-50 border-amber-200 text-amber-700',
    },
  ];

  const playTanweenExample = useCallback(async (item: typeof tanweenMarks[0]) => {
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
      ['/lessons/tanween.wav'],
      token,
      () => setIsAudioPlaying(false),
    );

    if (!started && playbackTokenRef.current === token) {
      console.warn('Tanween audio file not found: /lessons/tanween.wav');
      setIsAudioPlaying(false);
    }
  }, [isAudioPlaying, stopAllAudio, playAudioCandidates]);

  return (
    <div className="flex flex-col h-full justify-between animate-fadeIn select-none space-y-2.5">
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
        <div className="flex items-baseline space-x-2">
          <h2 className="text-xl font-black text-slate-800 tracking-tight leading-none">Tanween</h2>
          <span className="arabic-text text-base font-bold text-teal-700 leading-none">التَّنْوِين</span>
        </div>
      </div>

      {/* 2. Slim Voice Lesson Banner */}
      <button
        onClick={playInstruction}
        className={`w-full shrink-0 flex items-center justify-center space-x-2 py-2 px-3 rounded-xl border transition-all transform active:scale-98 shadow-sm ${isAudioPlaying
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

      {/* 3. 3 Tanween Cards (1 button for each Tanween) */}
      <div className="flex flex-col flex-1 min-h-0 gap-2.5">
        {tanweenMarks.map((v) => {
          const isItemPlaying = playingMark === v.id;
          return (
            <button
              key={v.id}
              onClick={() => playTanweenExample(v)}
              className={`group py-3 px-4 rounded-2xl border-2 shadow-sm flex items-center justify-between text-left transition-all active:scale-98 flex-1 min-h-0 hover:shadow-md ${v.color} ${isItemPlaying ? 'ring-2 ring-teal-500 scale-[1.01]' : ''
                }`}
            >
              {/* Left Column: Name + Sound + Syllable + Word Example */}
              <div className="flex flex-col min-w-0 pr-2 space-y-1">
                <div className="flex items-baseline space-x-1.5 flex-wrap">
                  <h3 className="text-base font-black leading-tight text-slate-800">{v.name}</h3>
                  <span className="text-[11px] font-bold opacity-80 uppercase tracking-tight">({v.sound})</span>
                </div>
                <div className="text-xs font-semibold leading-tight flex items-center gap-2 flex-wrap">
                  <span>
                    Syllable: <span className="arabic-text text-xl font-bold">{v.example}</span>
                  </span>
                </div>
                <div className="text-[11px] font-medium leading-tight opacity-85 flex items-center gap-1.5 flex-wrap">
                  <span className="arabic-text text-base font-bold">{v.wordExample}</span>
                  <span>({v.wordMeaning})</span>
                </div>
                <p className="text-[10px] font-semibold opacity-70 leading-tight">
                  {v.ruleHint}
                </p>
              </div>

              {/* Right Column: Clean Vector Tanween Mark + Speaker Icon */}
              <div className="flex items-center space-x-2.5 shrink-0 ml-auto">
                <TanweenMarkBadge id={v.id} />
                <div className="w-9 h-9 rounded-full bg-white/80 shadow-inner flex items-center justify-center text-inherit group-hover:bg-white transition-colors">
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
          Tanween only appears at the end of indefinite words (meaning "a / an") and adds an "-n" sound without writing the letter Noon (ن).
        </p>
      </div>
    </div>
  );
};
