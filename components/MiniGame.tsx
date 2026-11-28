import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { ALPHABET_DATA } from '../constants';
import { ArabicLetter, LetterPosition } from '../types';
import { speechService } from '../services/geminiService';
import { useSounds } from '../hooks/useSounds';
import { AlertCircle, CheckCircle2, RotateCcw, LogOut, Trophy, XCircle, ArrowRight, Volume1 } from 'lucide-react';

interface MiniGameProps {
  batchIndex: number;
  testMode: 'current' | 'all';
  totalQuestions?: number;
  onExit: () => void;
  onBackToModules: () => void;
}

interface Question {
  targetLetter: ArabicLetter;
  targetForm: LetterPosition;
  options: ArabicLetter[];
}

export const MiniGame: React.FC<MiniGameProps> = ({ 
  batchIndex, 
  testMode, 
  totalQuestions = 10,
  onExit, 
  onBackToModules 
}) => {
  const [currentRound, setCurrentRound] = useState(0);
  const [score, setScore] = useState(0);
  const [userGuessId, setUserGuessId] = useState<number | null>(null);
  const [isRoundResolved, setIsRoundResolved] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const { playCorrect, playIncorrect, playCelebration, playClick, playNavigation } = useSounds();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  useEffect(() => {
    stopAudio();
    return () => {
      stopAudio();
    };
  }, [currentRound, isFinished, stopAudio]);

  const pool = useMemo(() => {
    if (totalQuestions === 20 || (batchIndex === 3 && testMode === 'all')) {
      return ALPHABET_DATA;
    }
    const currentBatchStart = batchIndex * 7;
    const currentBatchEnd = (batchIndex + 1) * 7;
    if (batchIndex === 0) return ALPHABET_DATA.slice(0, 7);
    return testMode === 'current'
      ? ALPHABET_DATA.slice(currentBatchStart, currentBatchEnd)
      : ALPHABET_DATA.slice(0, currentBatchEnd);
  }, [batchIndex, testMode, totalQuestions]);

  const generateQuestion = useCallback((): Question => {
    const targetLetter = pool[Math.floor(Math.random() * pool.length)];
    const forms: LetterPosition[] = ['isolated', 'initial', 'medial', 'final'];
    const targetForm = forms[Math.floor(Math.random() * forms.length)];
    let options = [targetLetter];
    const otherLetters = pool.filter(l => l.id !== targetLetter.id);
    const shuffledOthers = [...otherLetters].sort(() => 0.5 - Math.random());
    options.push(...shuffledOthers.slice(0, 3));
    options = options.sort(() => 0.5 - Math.random());
    return { targetLetter, targetForm, options };
  }, [pool]);

  const [question, setQuestion] = useState<Question>(generateQuestion());

  const handleGuess = (letter: ArabicLetter) => {
    if (isRoundResolved) return;
    setUserGuessId(letter.id);
    setIsRoundResolved(true);

    const isCorrect = letter.id === question.targetLetter.id;
    if (isCorrect) {
      setScore(prev => prev + 1);
      playCorrect();
    } else {
      playIncorrect();
    }
  };

  const playTargetWord = useCallback(async () => {
    stopAudio();
    const targetLetter = question.targetLetter;
    const targetForm = question.targetForm;
    const audioPath = `/words/letter-${targetLetter.id}-${targetForm}.wav`;
    const example = targetLetter.examples[targetForm];
    const fullWordText = `${example.prefix}${example.letter}${example.suffix}`;

    try {
      const audio = new Audio(audioPath);
      audioRef.current = audio;
      let isEnded = false;

      audio.addEventListener('ended', () => {
        isEnded = true;
        audioRef.current = null;
      });

      audio.addEventListener('error', () => {
        audioRef.current = null;
        if (!isEnded) {
          speechService.speak(fullWordText);
        }
      });

      await audio.play();
    } catch (error) {
      audioRef.current = null;
      speechService.speak(fullWordText);
    }
  }, [question, stopAudio]);

  const handleNext = () => {
    playClick();
    stopAudio();
    if (currentRound < totalQuestions - 1) {
      setCurrentRound(prev => prev + 1);
      setQuestion(generateQuestion());
      setUserGuessId(null);
      setIsRoundResolved(false);
    } else {
      setIsFinished(true);
      playCelebration();
    }
  };

  const handlePlayAgain = () => {
    playClick();
    stopAudio();
    setCurrentRound(0);
    setScore(0);
    setUserGuessId(null);
    setIsRoundResolved(false);
    setIsFinished(false);
    setQuestion(generateQuestion());
  };

  const handleExitWithSound = () => {
    stopAudio();
    playNavigation();
    onExit();
  };

  // Results View (Zero-scroll)
  if (isFinished) {
    const isPassing = score >= Math.ceil(totalQuestions * 0.6);
    return (
      <div className="flex flex-col items-center justify-between text-center animate-fadeIn h-full py-4 select-none">
        <div className="flex flex-col items-center space-y-3 my-auto">
          <div className={`p-4 rounded-full ${isPassing ? 'bg-green-100 text-green-600' : 'bg-amber-100 text-amber-600'}`}>
            {isPassing ? (
              <Trophy className="w-14 h-14 animate-bounce" />
            ) : (
              <AlertCircle className="w-14 h-14" />
            )}
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-800">{isPassing ? 'Mabrouk!' : 'Try Again!'}</h2>
            <p className="text-base text-slate-500 font-bold mt-0.5">Score: {score} / {totalQuestions}</p>
            <p className="text-xs text-slate-400 mt-1 max-w-[260px] mx-auto">
              {isPassing ? 'Great job mastering these letter shapes!' : 'Keep practicing to master all shapes!'}
            </p>
          </div>
        </div>

        <div className="flex flex-col space-y-2.5 w-full shrink-0">
          <button
            onClick={handlePlayAgain}
            className="w-full flex items-center justify-center space-x-2 bg-teal-700 text-white py-3.5 px-4 rounded-xl text-base font-black hover:bg-teal-800 active:scale-95 transition-all shadow-md"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
          <button
            onClick={handleExitWithSound}
            className="w-full flex items-center justify-center space-x-2 bg-white border border-slate-200 text-slate-600 py-2.5 px-4 rounded-xl text-sm font-bold hover:bg-slate-50 active:scale-95 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Finish Practicing</span>
          </button>
        </div>
      </div>
    );
  }

  const isCorrect = userGuessId === question.targetLetter.id;

  // Active Game View (Zero-scroll)
  return (
    <div className="flex flex-col h-full justify-between animate-fadeIn select-none space-y-2">
      {/* 1. Header Bar: Quit Button + Round Counter + Score */}
      <div className="flex items-center justify-between shrink-0">
        <button
          onClick={onBackToModules}
          className="flex items-center space-x-1.5 py-1 px-2.5 rounded-lg border border-slate-200 bg-white/80 text-slate-500 hover:bg-slate-100 active:scale-95 transition-all text-xs font-bold shadow-sm"
          title="Abandon practice"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Quit</span>
        </button>
        <div className="flex items-center space-x-2">
          <span className="text-xs font-black text-teal-700 bg-teal-50 border border-teal-200/70 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Round {currentRound + 1} / {totalQuestions}
          </span>
          <span className="text-xs font-black text-amber-700 bg-amber-50 border border-amber-200/70 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
            Score: {score}
          </span>
        </div>
      </div>

      {/* 2. Target Question Card: Centerpiece prompt */}
      <div className="flex flex-col items-center shrink-0 my-auto py-1">
        <div className="relative">
          <button
            onClick={playTargetWord}
            className={`bg-white border-4 ${
              isRoundResolved
                ? (isCorrect ? 'border-green-500 ring-4 ring-green-100' : 'border-red-500 ring-4 ring-red-100')
                : 'border-teal-700 hover:border-teal-600'
            } w-28 h-28 rounded-3xl flex items-center justify-center shadow-md transition-all duration-300 active:scale-95 group relative`}
            aria-label="Target letter shape, tap to listen"
          >
            <span className={`text-6xl arabic-text text-teal-700 transition-opacity ${isRoundResolved ? 'opacity-40' : 'opacity-100'}`}>
              {question.targetLetter[question.targetForm]}
            </span>
            <Volume1 className="absolute top-2.5 right-2.5 w-4 h-4 text-amber-500 group-hover:text-amber-600 transition-colors" />
            {isRoundResolved && (
              <div className="absolute inset-0 flex items-center justify-center animate-scaleIn">
                {isCorrect ? <CheckCircle2 className="w-12 h-12 text-green-500" /> : <XCircle className="w-12 h-12 text-red-500" />}
              </div>
            )}
          </button>
          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-teal-700 text-white px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest shadow-sm whitespace-nowrap">
            {question.targetForm} form
          </div>
        </div>

        <p className="text-slate-400 font-semibold text-[10px] mt-3.5 uppercase tracking-wider text-center leading-none">
          Identify the letter <span className="text-[9px] text-slate-400 font-normal lowercase">(tap card to listen)</span>
        </p>
      </div>

      {/* 3. 4 Options Grid: 2x2, responsive proportional height */}
      <div className="grid grid-cols-2 gap-2 flex-1 min-h-0 my-1">
        {question.options.map((letter) => {
          const isSelected = userGuessId === letter.id;
          const isTarget = letter.id === question.targetLetter.id;
          let style = "bg-white border-slate-300 text-slate-700 hover:border-teal-400 active:scale-95 shadow-sm";
          if (isRoundResolved) {
            if (isTarget) style = "bg-green-50 border-green-500 text-green-800 ring-2 ring-green-300/60";
            else if (isSelected) style = "bg-red-50 border-red-500 text-red-700 ring-2 ring-red-300/60";
            else style = "bg-slate-50 border-slate-200 text-slate-300 opacity-40 cursor-default";
          }
          return (
            <button
              key={letter.id}
              onClick={() => handleGuess(letter)}
              disabled={isRoundResolved}
              className={`rounded-xl border-2 transition-all flex flex-col items-center justify-center p-2 relative ${style}`}
            >
              <span className={`text-4xl arabic-text leading-tight ${
                isRoundResolved
                  ? isTarget ? 'text-green-700' : isSelected ? 'text-red-600' : 'text-slate-300'
                  : 'text-teal-700'
              }`}>
                {letter.isolated}
              </span>
              <span className="text-xs font-black uppercase tracking-wider mt-0.5">
                {letter.name}
              </span>
            </button>
          );
        })}
      </div>

      {/* 4. Bottom Action Area (fixed height so layout never jumps) */}
      <div className="shrink-0 h-12 flex items-center justify-center">
        {isRoundResolved ? (
          <button
            onClick={handleNext}
            className="w-full flex items-center justify-center space-x-2 bg-teal-700 text-white py-3 px-5 rounded-xl text-sm font-black hover:bg-teal-800 active:scale-95 transition-all shadow-md animate-fadeIn"
          >
            <span>{currentRound < totalQuestions - 1 ? 'Next Round' : 'View Results'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
            Tap an option above
          </span>
        )}
      </div>
    </div>
  );
};
