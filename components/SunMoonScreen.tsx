import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { Grid, Volume2, Volume1, PlayCircle, Square, Sun, Moon, CheckCircle2, XCircle, RotateCcw, ArrowRight } from 'lucide-react';
import { ALPHABET_DATA } from '../constants';
import { ArabicLetter } from '../types';
import { speechService } from '../services/geminiService';
import { useSounds } from '../hooks/useSounds';

interface SunMoonScreenProps {
  onBack: () => void;
}

type ActiveTab = 'rule' | 'letters' | 'practice';
type LetterGroup = 'sun' | 'moon';

interface AlWordEntry {
  group: LetterGroup;
  /** Sun: first consonant + Shadda + vowel (e.g. "تِّ"). Moon: unused (empty). */
  shaddaLetter?: string;
  /** Sun: letters after shaddaLetter. Moon: full root word after "الْ". */
  rest: string;
  /** Whether shaddaLetter connects to the letter on its left (false for د ذ ر ز). */
  connectsLeft?: boolean;
  fullArabic: string;
  transliteration: string;
  meaning: string;
}

// Ordered into 6 twin-shape pairs + Laam & Noon for easy beginner recognition
const SUN_LETTER_IDS = [3, 4, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 23, 25];
const MOON_LETTER_IDS = [1, 2, 5, 6, 7, 18, 19, 20, 21, 22, 24, 26, 27, 28];
const SUN_LETTER_SET = new Set(SUN_LETTER_IDS);

const SUN_MOON_WORDS: Record<number, AlWordEntry> = {
  // 14 Moon Letters (clear الْـ with Sukun)
  1: { group: 'moon', rest: 'أَسَد', fullArabic: 'الْأَسَد', transliteration: 'Al-Asad', meaning: 'The Lion' },
  2: { group: 'moon', rest: 'بَطَّة', fullArabic: 'الْبَطَّة', transliteration: 'Al-Baṭṭah', meaning: 'The Duck' },
  5: { group: 'moon', rest: 'جَمَل', fullArabic: 'الْجَمَل', transliteration: 'Al-Jamal', meaning: 'The Camel' },
  6: { group: 'moon', rest: 'حَلِيب', fullArabic: 'الْحَلِيب', transliteration: 'Al-Ḥalīb', meaning: 'The Milk' },
  7: { group: 'moon', rest: 'خَيْمَة', fullArabic: 'الْخَيْمَة', transliteration: 'Al-Khaymah', meaning: 'The Tent' },
  18: { group: 'moon', rest: 'عَسَل', fullArabic: 'الْعَسَل', transliteration: 'Al-ʿAsal', meaning: 'The Honey' },
  19: { group: 'moon', rest: 'غَزَال', fullArabic: 'الْغَزَال', transliteration: 'Al-Ghazāl', meaning: 'The Gazelle' },
  20: { group: 'moon', rest: 'فِيل', fullArabic: 'الْفِيل', transliteration: 'Al-Fīl', meaning: 'The Elephant' },
  21: { group: 'moon', rest: 'قَلَم', fullArabic: 'الْقَلَم', transliteration: 'Al-Qalam', meaning: 'The Pen' },
  22: { group: 'moon', rest: 'كِتَاب', fullArabic: 'الْكِتَاب', transliteration: 'Al-Kitāb', meaning: 'The Book' },
  24: { group: 'moon', rest: 'مَوْز', fullArabic: 'الْمَوْز', transliteration: 'Al-Mawz', meaning: 'The Banana' },
  26: { group: 'moon', rest: 'هِلَال', fullArabic: 'الْهِلَال', transliteration: 'Al-Hilāl', meaning: 'The Crescent' },
  27: { group: 'moon', rest: 'وَلَد', fullArabic: 'الْوَلَد', transliteration: 'Al-Walad', meaning: 'The Boy' },
  28: { group: 'moon', rest: 'يَد', fullArabic: 'الْيَد', transliteration: 'Al-Yad', meaning: 'The Hand' },

  // 14 Sun Letters (silent ل + Shadda on following letter)
  3: { group: 'sun', shaddaLetter: 'تِّ', rest: 'مْسَاح', connectsLeft: true, fullArabic: 'التِّمْسَاح', transliteration: 'At-Timsāḥ', meaning: 'The Crocodile' },
  4: { group: 'sun', shaddaLetter: 'ثَّ', rest: 'عْلَب', connectsLeft: true, fullArabic: 'الثَّعْلَب', transliteration: 'Ath-Thaʿlab', meaning: 'The Fox' },
  8: { group: 'sun', shaddaLetter: 'دِّ', rest: 'يك', connectsLeft: false, fullArabic: 'الدِّيك', transliteration: 'Ad-Dīk', meaning: 'The Rooster' },
  9: { group: 'sun', shaddaLetter: 'ذِّ', rest: 'ئْب', connectsLeft: false, fullArabic: 'الذِّئْب', transliteration: 'Adh-Dhiʾb', meaning: 'The Wolf' },
  10: { group: 'sun', shaddaLetter: 'رُّ', rest: 'مَّان', connectsLeft: false, fullArabic: 'الرُّمَّان', transliteration: 'Ar-Rummān', meaning: 'The Pomegranate' },
  11: { group: 'sun', shaddaLetter: 'زَّ', rest: 'رَافَة', connectsLeft: false, fullArabic: 'الزَّرَافَة', transliteration: 'Az-Zarāfah', meaning: 'The Giraffe' },
  12: { group: 'sun', shaddaLetter: 'سَّ', rest: 'مَكَة', connectsLeft: true, fullArabic: 'السَّمَكَة', transliteration: 'As-Samakah', meaning: 'The Fish' },
  13: { group: 'sun', shaddaLetter: 'شَّ', rest: 'مْعَة', connectsLeft: true, fullArabic: 'الشَّمْعَة', transliteration: 'Ash-Shamʿah', meaning: 'The Candle' },
  14: { group: 'sun', shaddaLetter: 'صَّ', rest: 'قْر', connectsLeft: true, fullArabic: 'الصَّقْر', transliteration: 'Aṣ-Ṣaqr', meaning: 'The Falcon' },
  15: { group: 'sun', shaddaLetter: 'ضِّ', rest: 'فْدَع', connectsLeft: true, fullArabic: 'الضِّفْدَع', transliteration: 'Aḍ-Ḍifdaʿ', meaning: 'The Frog' },
  16: { group: 'sun', shaddaLetter: 'طَّ', rest: 'يَّارَة', connectsLeft: true, fullArabic: 'الطَّيَّارَة', transliteration: 'Aṭ-Ṭayyārah', meaning: 'The Plane' },
  17: { group: 'sun', shaddaLetter: 'ظَّ', rest: 'رْف', connectsLeft: true, fullArabic: 'الظَّرْف', transliteration: 'Aẓ-Ẓarf', meaning: 'The Envelope' },
  23: { group: 'sun', shaddaLetter: 'لَّ', rest: 'يْمُون', connectsLeft: true, fullArabic: 'اللَّيْمُون', transliteration: 'Al-Laymūn', meaning: 'The Lemon' },
  25: { group: 'sun', shaddaLetter: 'نَّ', rest: 'حْلَة', connectsLeft: true, fullArabic: 'النَّحْلَة', transliteration: 'An-Naḥlah', meaning: 'The Bee' },
};

const ANCHOR_SUN: AlWordEntry = {
  group: 'sun',
  shaddaLetter: 'شَّ',
  rest: 'مْس',
  connectsLeft: true,
  fullArabic: 'الشَّمْس',
  transliteration: 'Ash-Shams',
  meaning: 'The Sun',
};

const ANCHOR_MOON: AlWordEntry = {
  group: 'moon',
  rest: 'قَمَر',
  fullArabic: 'الْقَمَر',
  transliteration: 'Al-Qamar',
  meaning: 'The Moon',
};

const ZWJ = '\u200D';

const ColoredAlWord: React.FC<{ entry: AlWordEntry; sizeClass?: string }> = ({
  entry,
  sizeClass = 'text-3xl',
}) => {
  if (entry.group === 'sun') {
    const joinLeft = entry.connectsLeft !== false;
    return (
      <span className={`arabic-text font-bold leading-none ${sizeClass}`} dir="rtl">
        <span className="text-slate-700">ا</span>
        <span className="text-slate-400/75" title="Silent Lam">
          ل{ZWJ}
        </span>
        <span className="text-amber-600" title="Doubled Sun letter with Shadda">
          {ZWJ}
          {entry.shaddaLetter}
          {joinLeft ? ZWJ : ''}
        </span>
        <span className="text-slate-800">
          {joinLeft ? ZWJ : ''}
          {entry.rest}
        </span>
      </span>
    );
  }

  return (
    <span className={`arabic-text font-bold leading-none ${sizeClass}`} dir="rtl">
      <span className="text-indigo-700" title="Pronounced Lam with Sukun">
        الْ{ZWJ}
      </span>
      <span className="text-slate-800">
        {ZWJ}
        {entry.rest}
      </span>
    </span>
  );
};

const PRACTICE_ROUNDS = 10;

const pickRandomLetter = (excludeId?: number): ArabicLetter => {
  const candidates = excludeId
    ? ALPHABET_DATA.filter((l) => l.id !== excludeId)
    : ALPHABET_DATA;
  return candidates[Math.floor(Math.random() * candidates.length)];
};

export const SunMoonScreen: React.FC<SunMoonScreenProps> = ({ onBack }) => {
  const { playNavigation, playSelect, playCorrect, playIncorrect, playCelebration } = useSounds();

  const [activeTab, setActiveTab] = useState<ActiveTab>('rule');
  const [selectedGroup, setSelectedGroup] = useState<LetterGroup>('sun');
  const [isVoiceLessonPlaying, setIsVoiceLessonPlaying] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const sunLetters = useMemo(
    () => SUN_LETTER_IDS.map((id) => ALPHABET_DATA.find((l) => l.id === id)!).filter(Boolean),
    [],
  );
  const moonLetters = useMemo(
    () => MOON_LETTER_IDS.map((id) => ALPHABET_DATA.find((l) => l.id === id)!).filter(Boolean),
    [],
  );

  const [selectedLetter, setSelectedLetter] = useState<ArabicLetter>(() => sunLetters[0]);

  // Practice tab state
  const [practiceLetter, setPracticeLetter] = useState<ArabicLetter>(() => pickRandomLetter());
  const [practiceGuess, setPracticeGuess] = useState<LetterGroup | null>(null);
  const [practiceRound, setPracticeRound] = useState(1);
  const [practiceScore, setPracticeScore] = useState(0);
  const [practiceFinished, setPracticeFinished] = useState(false);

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
    setPlayingId(null);
    setIsVoiceLessonPlaying(false);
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

  const playVoiceLesson = useCallback(async () => {
    if (isVoiceLessonPlaying) {
      stopAllAudio();
      return;
    }

    stopAllAudio();
    const token = playbackTokenRef.current;
    setIsVoiceLessonPlaying(true);

    const started = await playAudioCandidates(
      ['/lessons/sun-moon.wav'],
      token,
      () => setIsVoiceLessonPlaying(false),
    );

    if (!started && playbackTokenRef.current === token) {
      console.warn('Sun & Moon voice lesson not found: /lessons/sun-moon.wav');
      setIsVoiceLessonPlaying(false);
    }
  }, [isVoiceLessonPlaying, stopAllAudio, playAudioCandidates]);

  const playAnchorCard = useCallback(async (id: 'sun-anchor' | 'moon-anchor', wavPath: string, arabicText: string) => {
    if (playingId === id) {
      stopAllAudio();
      return;
    }

    stopAllAudio();
    const token = playbackTokenRef.current;
    setPlayingId(id);

    const started = await playAudioCandidates(
      [wavPath],
      token,
      () => setPlayingId((current) => (current === id ? null : current)),
    );

    if (!started && playbackTokenRef.current === token) {
      await speechService.speak(arabicText);
      if (playbackTokenRef.current === token) {
        setPlayingId((current) => (current === id ? null : current));
      }
    }
  }, [playingId, stopAllAudio, playAudioCandidates]);

  const playAlWord = useCallback(async (letter: ArabicLetter) => {
    const id = `word-${letter.id}`;
    stopAllAudio();
    const token = playbackTokenRef.current;
    setPlayingId(id);

    const entry = SUN_MOON_WORDS[letter.id];
    const fallbackText = entry ? entry.fullArabic : `${letter.examples.initial.letter}${letter.examples.initial.suffix}`;

    const started = await playAudioCandidates(
      [`/lessons/sun-moon-${letter.id}.wav`, `/words/letter-${letter.id}-initial.wav`],
      token,
      () => setPlayingId((current) => (current === id ? null : current)),
    );

    if (!started && playbackTokenRef.current === token) {
      await speechService.speak(fallbackText);
      if (playbackTokenRef.current === token) {
        setPlayingId((current) => (current === id ? null : current));
      }
    }
  }, [stopAllAudio, playAudioCandidates]);

  const handleTabChange = (tab: ActiveTab) => {
    stopAllAudio();
    playSelect();
    setActiveTab(tab);
  };

  const handleGroupToggle = (group: LetterGroup) => {
    stopAllAudio();
    playSelect();
    setSelectedGroup(group);
    setSelectedLetter(group === 'sun' ? sunLetters[0] : moonLetters[0]);
  };

  const handleLetterTileClick = (letter: ArabicLetter) => {
    setSelectedLetter(letter);
    playAlWord(letter);
  };

  const handlePracticeGuess = (guess: LetterGroup) => {
    if (practiceGuess !== null) return;
    setPracticeGuess(guess);

    const correctGroup: LetterGroup = SUN_LETTER_SET.has(practiceLetter.id) ? 'sun' : 'moon';
    if (guess === correctGroup) {
      setPracticeScore((prev) => prev + 1);
      playCorrect();
    } else {
      playIncorrect();
    }
  };

  const handleNextPractice = () => {
    stopAllAudio();
    if (practiceRound >= PRACTICE_ROUNDS) {
      setPracticeFinished(true);
      playCelebration();
      return;
    }
    playSelect();
    setPracticeRound((prev) => prev + 1);
    setPracticeGuess(null);
    setPracticeLetter((prev) => pickRandomLetter(prev.id));
  };

  const handleRestartPractice = () => {
    stopAllAudio();
    playSelect();
    setPracticeRound(1);
    setPracticeScore(0);
    setPracticeGuess(null);
    setPracticeFinished(false);
    setPracticeLetter(pickRandomLetter());
  };

  const activeLetters = selectedGroup === 'sun' ? sunLetters : moonLetters;
  const selectedIsSun = SUN_LETTER_SET.has(selectedLetter.id);
  const selectedWordEntry = SUN_MOON_WORDS[selectedLetter.id];
  const practiceCorrectGroup: LetterGroup = SUN_LETTER_SET.has(practiceLetter.id) ? 'sun' : 'moon';
  const practiceWordEntry = SUN_MOON_WORDS[practiceLetter.id];

  return (
    <div className="flex flex-col h-full justify-between animate-fadeIn select-none space-y-2">
      {/* 1. Header Bar */}
      <div className="flex items-center justify-between shrink-0">
        <button
          onClick={handleBack}
          className="flex items-center space-x-1.5 py-1 px-2.5 rounded-lg border border-slate-200 bg-white/80 text-slate-600 hover:bg-slate-100 active:scale-95 transition-all text-xs font-bold shadow-sm"
          title="Back to Reading Rules"
        >
          <Grid className="w-3.5 h-3.5 text-purple-600" />
          <span>Reading Rules</span>
        </button>
        <div className="flex items-baseline space-x-1.5">
          <h2 className="text-lg font-black text-slate-800 tracking-tight leading-none">Sun &amp; Moon</h2>
          <span className="arabic-text text-sm font-bold text-amber-700 leading-none">شَمْسِيَّة وَقَمَرِيَّة</span>
        </div>
      </div>

      {/* 2. Slim Voice Lesson Banner */}
      <button
        onClick={playVoiceLesson}
        className={`w-full shrink-0 flex items-center justify-center space-x-2 py-2 px-3 rounded-xl border transition-all transform active:scale-98 shadow-sm ${
          isVoiceLessonPlaying
            ? 'bg-amber-100 border-amber-300 text-amber-800 ring-2 ring-amber-400/40 hover:bg-amber-200/80'
            : 'bg-amber-50/90 border-amber-200 text-amber-800 hover:bg-amber-100'
        }`}
      >
        {isVoiceLessonPlaying ? (
          <Square className="w-3.5 h-3.5 text-amber-700 fill-amber-700" />
        ) : (
          <PlayCircle className="w-4 h-4 text-amber-600" />
        )}
        <span className="text-xs font-extrabold uppercase tracking-wider">
          {isVoiceLessonPlaying ? 'Stop Voice Lesson' : 'Play Voice Lesson'}
        </span>
      </button>

      {/* 3. 3-Tab Segmented Bar */}
      <div className="grid grid-cols-3 gap-1 bg-slate-200/70 p-1 rounded-xl shrink-0">
        {(
          [
            { id: 'rule', label: 'The Rule' },
            { id: 'letters', label: 'Letters (28)' },
            { id: 'practice', label: 'Practice' },
          ] as Array<{ id: ActiveTab; label: string }>
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`py-1.5 px-2 rounded-lg text-xs font-extrabold transition-all ${
                isActive
                  ? 'bg-white text-slate-800 shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4. Active Tab Content */}
      {activeTab === 'rule' && (
        <div className="flex flex-col flex-1 min-h-0 justify-between space-y-2">
          <div className="flex flex-col flex-1 min-h-0 gap-2">
            {/* Sun Anchor Card */}
            <button
              onClick={() => playAnchorCard('sun-anchor', '/lessons/sun-shams.wav', 'الشَّمْس')}
              className={`group py-3 px-4 rounded-2xl border-2 border-amber-300 bg-amber-50/90 text-amber-900 shadow-sm flex items-center justify-between text-left transition-all active:scale-98 flex-1 min-h-0 hover:shadow-md ${
                playingId === 'sun-anchor' ? 'ring-2 ring-amber-500 scale-[1.01]' : ''
              }`}
            >
              <div className="flex flex-col min-w-0 pr-2 space-y-1">
                <div className="flex items-center space-x-1.5">
                  <Sun className="w-4 h-4 text-amber-600 shrink-0" />
                  <h3 className="text-[15px] font-black text-slate-800 leading-tight">Sun Letters (14)</h3>
                </div>
                <div className="flex items-baseline space-x-2.5">
                  <ColoredAlWord entry={ANCHOR_SUN} sizeClass="text-2xl" />
                  <span className="text-xs font-bold text-amber-700">Ash-Shams (The Sun)</span>
                </div>
                <p className="text-[11px] font-semibold text-slate-700 leading-snug">
                  <span className="text-slate-400 font-bold">Silent ل</span> + <span className="text-amber-700 font-extrabold">doubled letter (ّ)</span>
                </p>
                <p className="text-[10px] font-bold text-amber-800/80 leading-tight">
                  Tongue-tip letters
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-white/85 shadow-inner flex items-center justify-center text-amber-700 shrink-0 ml-1">
                {playingId === 'sun-anchor' ? (
                  <Volume2 className="w-4 h-4 animate-pulse" />
                ) : (
                  <Volume1 className="w-4 h-4 opacity-70 group-hover:opacity-100" />
                )}
              </div>
            </button>

            {/* Moon Anchor Card */}
            <button
              onClick={() => playAnchorCard('moon-anchor', '/lessons/moon-qamar.wav', 'الْقَمَر')}
              className={`group py-3 px-4 rounded-2xl border-2 border-indigo-300 bg-indigo-50/80 text-indigo-900 shadow-sm flex items-center justify-between text-left transition-all active:scale-98 flex-1 min-h-0 hover:shadow-md ${
                playingId === 'moon-anchor' ? 'ring-2 ring-indigo-500 scale-[1.01]' : ''
              }`}
            >
              <div className="flex flex-col min-w-0 pr-2 space-y-1">
                <div className="flex items-center space-x-1.5">
                  <Moon className="w-4 h-4 text-indigo-600 shrink-0" />
                  <h3 className="text-[15px] font-black text-slate-800 leading-tight">Moon Letters (14)</h3>
                </div>
                <div className="flex items-baseline space-x-2.5">
                  <ColoredAlWord entry={ANCHOR_MOON} sizeClass="text-2xl" />
                  <span className="text-xs font-bold text-indigo-700">Al-Qamar (The Moon)</span>
                </div>
                <p className="text-[11px] font-semibold text-slate-700 leading-snug">
                  <span className="text-indigo-700 font-extrabold">Clear الْ</span> pronounced as <strong>"Al-"</strong> with Sukun
                </p>
                <p className="text-[10px] font-bold text-indigo-800/80 leading-tight">
                  Lips &amp; back-of-mouth letters • Easy to say with "Al-"
                </p>
              </div>
              <div className="w-9 h-9 rounded-full bg-white/85 shadow-inner flex items-center justify-center text-indigo-700 shrink-0 ml-1">
                {playingId === 'moon-anchor' ? (
                  <Volume2 className="w-4 h-4 animate-pulse" />
                ) : (
                  <Volume1 className="w-4 h-4 opacity-70 group-hover:opacity-100" />
                )}
              </div>
            </button>
          </div>

          {/* Cheat-Code Info Pill */}
          <div className="bg-teal-700 text-white py-2 px-3 rounded-xl flex items-center space-x-2.5 shadow-sm shrink-0">
            <div className="bg-white/20 p-1.5 rounded-lg shrink-0">
              <Sun className="w-4 h-4 text-amber-200" />
            </div>
            <p className="text-[10px] font-medium leading-tight text-teal-50">
              <strong>Color key:</strong> Faded <span className="arabic-text text-xs font-bold text-slate-300">ل</span> + <strong className="text-amber-200">amber Shadda</strong> = Sun • <strong className="text-indigo-200">Bold الْ</strong> = Moon.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'letters' && (
        <div className="flex flex-col flex-1 min-h-0 justify-between space-y-2">
          {/* Sun / Moon Toggle */}
          <div className="grid grid-cols-2 gap-1.5 shrink-0">
            <button
              onClick={() => handleGroupToggle('sun')}
              className={`py-1.5 px-3 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all ${
                selectedGroup === 'sun'
                  ? 'bg-amber-100 border-amber-400 text-amber-900 shadow-sm'
                  : 'bg-white/70 border-slate-200 text-slate-600 hover:bg-amber-50/50'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-600" />
              <span>Sun Letters (14)</span>
            </button>
            <button
              onClick={() => handleGroupToggle('moon')}
              className={`py-1.5 px-3 rounded-xl border-2 text-xs font-extrabold flex items-center justify-center space-x-1.5 transition-all ${
                selectedGroup === 'moon'
                  ? 'bg-indigo-100 border-indigo-400 text-indigo-900 shadow-sm'
                  : 'bg-white/70 border-slate-200 text-slate-600 hover:bg-indigo-50/50'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-indigo-600" />
              <span>Moon Letters (14)</span>
            </button>
          </div>

          {/* 14-Letter Grid (4 cols keeps all 6 Sun twin pairs side-by-side) */}
          <div className="grid grid-cols-4 gap-1.5 shrink-0" dir="rtl">
            {activeLetters.map((letter) => {
              const isSelected = selectedLetter.id === letter.id;
              return (
                <button
                  key={letter.id}
                  onClick={() => handleLetterTileClick(letter)}
                  className={`py-2 px-1 rounded-xl border-2 flex flex-col items-center justify-center transition-all active:scale-95 ${
                    isSelected
                      ? selectedGroup === 'sun'
                        ? 'bg-amber-100 border-amber-500 text-amber-900 shadow-sm scale-[1.02]'
                        : 'bg-indigo-100 border-indigo-500 text-indigo-900 shadow-sm scale-[1.02]'
                      : 'bg-white/90 border-slate-200 text-slate-800 hover:border-slate-300'
                  }`}
                >
                  <span className="arabic-text text-xl font-bold leading-none">{letter.isolated}</span>
                  <span className="text-[9px] font-bold text-slate-500 mt-0.5 leading-none" dir="ltr">
                    {letter.name}
                  </span>
                </button>
              );
            })}

            {/* Pattern Hint Tile filling the remaining 2 slots on Row 4 */}
            <div
              dir="ltr"
              className={`col-span-2 rounded-xl border px-2.5 py-1.5 flex items-center justify-center text-center ${
                selectedGroup === 'sun'
                  ? 'bg-amber-50/80 border-amber-200 text-amber-800'
                  : 'bg-indigo-50/80 border-indigo-200 text-indigo-800'
              }`}
            >
              <span className="text-[10px] font-bold leading-tight">
                {selectedGroup === 'sun'
                  ? 'Tongue-tip letters'
                  : 'Lips & back-of-mouth letters'}
              </span>
            </div>
          </div>

          {/* Spotlight Card with Color-Coded الـ Display & Audio */}
          <button
            onClick={() => playAlWord(selectedLetter)}
            className={`group flex-1 min-h-0 w-full rounded-2xl border-2 px-4 py-2.5 shadow-sm flex items-center justify-between text-left transition-all active:scale-98 ${
              selectedIsSun
                ? 'bg-amber-50/90 border-amber-300 hover:border-amber-400'
                : 'bg-indigo-50/80 border-indigo-300 hover:border-indigo-400'
            } ${playingId === `word-${selectedLetter.id}` ? 'ring-2 ring-teal-500' : ''}`}
          >
            <div className="flex flex-col justify-center min-w-0 pr-2">
              <div className="flex items-center space-x-1.5">
                <span
                  className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                    selectedIsSun
                      ? 'bg-amber-200/80 text-amber-900'
                      : 'bg-indigo-200/80 text-indigo-900'
                  }`}
                >
                  {selectedIsSun ? <Sun className="w-2.5 h-2.5" /> : <Moon className="w-2.5 h-2.5" />}
                  <span>{selectedIsSun ? 'Sun' : 'Moon'}</span>
                </span>
                <span className="text-xs font-black text-slate-700">
                  {selectedLetter.name} ({selectedLetter.transliteration})
                </span>
              </div>

              <div className="flex items-baseline space-x-2.5 mt-1.5 flex-wrap">
                <ColoredAlWord entry={selectedWordEntry} sizeClass="text-3xl" />
                <span className="text-xs font-extrabold text-slate-700">
                  {selectedWordEntry.transliteration}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  ({selectedWordEntry.meaning})
                </span>
              </div>

              <p className="text-[10px] font-semibold text-slate-600 mt-1 leading-tight">
                {selectedIsSun ? (
                  <>
                    <span className="text-slate-400 font-bold">Silent ل</span> +{' '}
                    <span className="text-amber-700 font-bold">Shadda on {selectedLetter.name}</span>
                  </>
                ) : (
                  <>
                    <span className="text-indigo-700 font-bold">Clear الْ</span> — pronounce "Al-" before {selectedLetter.name}
                  </>
                )}
              </p>
            </div>

            <div className="w-10 h-10 rounded-full bg-white shadow-inner flex items-center justify-center text-teal-700 shrink-0">
              {playingId === `word-${selectedLetter.id}` ? (
                <Volume2 className="w-5 h-5 animate-pulse" />
              ) : (
                <Volume1 className="w-5 h-5 opacity-70 group-hover:opacity-100" />
              )}
            </div>
          </button>
        </div>
      )}

      {activeTab === 'practice' && (
        <div className="flex flex-col flex-1 min-h-0 justify-between space-y-2.5">
          {practiceFinished ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-white/90 rounded-2xl border-2 border-teal-200 p-5 text-center space-y-3 shadow-sm">
              <div className="w-14 h-14 rounded-full bg-amber-100 border-2 border-amber-300 flex items-center justify-center text-amber-600">
                <Sun className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-xl font-black text-slate-800">Practice Complete!</h3>
                <p className="text-sm font-bold text-teal-700 mt-0.5">
                  Score: {practiceScore} / {PRACTICE_ROUNDS}
                </p>
              </div>
              <p className="text-xs text-slate-600 font-medium max-w-xs leading-relaxed">
                {practiceScore >= 8
                  ? 'Awesome job spotting Sun and Moon letters!'
                  : 'Nice work! Review the Sun and Moon letters in the Letters tab and try another round.'}
              </p>
              <button
                onClick={handleRestartPractice}
                className="flex items-center space-x-2 bg-teal-700 text-white px-6 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider hover:bg-teal-800 active:scale-95 transition-all shadow-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          ) : (
            <>
              {/* Score & Round Pill */}
              <div className="flex items-center justify-between px-1 shrink-0">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  Question {practiceRound} of {PRACTICE_ROUNDS}
                </span>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-700 bg-teal-100/70 px-2.5 py-0.5 rounded-full">
                  Score: {practiceScore}
                </span>
              </div>

              {/* Prompt Card */}
              <div className="flex-1 min-h-0 bg-white/95 rounded-2xl border-2 border-slate-200 shadow-sm p-4 flex flex-col items-center justify-center text-center space-y-2">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  Listen &amp; decide: Sun or Moon?
                </span>
                <div className="arabic-text text-6xl font-bold text-slate-800 leading-none py-1">
                  {practiceLetter.isolated}
                </div>
                <div className="text-sm font-black text-slate-700">
                  {practiceLetter.name} <span className="text-slate-400 font-bold">({practiceLetter.transliteration})</span>
                </div>

                {/* Audio Clue Pill — plays الـ clip; reveals color-coded word after guess */}
                <button
                  onClick={() => playAlWord(practiceLetter)}
                  className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 ${
                    playingId === `word-${practiceLetter.id}`
                      ? 'bg-teal-100 border-teal-400 text-teal-800'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-teal-50'
                  }`}
                >
                  <Volume2 className={`w-3.5 h-3.5 text-teal-700 ${playingId === `word-${practiceLetter.id}` ? 'animate-pulse' : ''}`} />
                  {practiceGuess === null ? (
                    <>
                      <span>Hear "{practiceWordEntry.meaning}"</span>
                    </>
                  ) : (
                    <>
                      <ColoredAlWord entry={practiceWordEntry} sizeClass="text-lg" />
                      <span className="text-[11px] text-slate-600">{practiceWordEntry.transliteration}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Answer Buttons or Feedback */}
              {practiceGuess === null ? (
                <div className="grid grid-cols-2 gap-2.5 shrink-0">
                  <button
                    onClick={() => handlePracticeGuess('sun')}
                    className="py-3.5 px-3 rounded-2xl border-2 border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-black text-sm flex items-center justify-center space-x-2 shadow-sm active:scale-95 transition-all"
                  >
                    <Sun className="w-5 h-5 text-amber-600" />
                    <span>Sun</span>
                  </button>
                  <button
                    onClick={() => handlePracticeGuess('moon')}
                    className="py-3.5 px-3 rounded-2xl border-2 border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 font-black text-sm flex items-center justify-center space-x-2 shadow-sm active:scale-95 transition-all"
                  >
                    <Moon className="w-5 h-5 text-indigo-600" />
                    <span>Moon</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2 shrink-0">
                  <div
                    className={`py-2 px-3 rounded-xl border-2 flex items-center space-x-2.5 ${
                      practiceGuess === practiceCorrectGroup
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-rose-50 border-rose-300 text-rose-900'
                    }`}
                  >
                    {practiceGuess === practiceCorrectGroup ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                    <p className="text-[11px] font-bold leading-tight text-left">
                      {practiceGuess === practiceCorrectGroup ? 'Correct! ' : 'Not quite — '}
                      <strong>{practiceWordEntry.transliteration}</strong> is a{' '}
                      <strong>{practiceCorrectGroup === 'sun' ? 'Sun' : 'Moon'}</strong> word:{' '}
                      {practiceCorrectGroup === 'sun'
                        ? 'silent ل + Shadda.'
                        : 'clear الْ ("Al-").'}
                    </p>
                  </div>
                  <button
                    onClick={handleNextPractice}
                    className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow-sm active:scale-98 transition-all"
                  >
                    <span>{practiceRound >= PRACTICE_ROUNDS ? 'See Results' : 'Next Letter'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
