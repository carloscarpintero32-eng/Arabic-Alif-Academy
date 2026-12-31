
import React, { useState, useCallback, useRef, useLayoutEffect, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Smartphone, RotateCcw } from 'lucide-react';
import { AppState } from './types';
import { speechService } from './services/geminiService';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ModulesScreen, ModuleId } from './components/ModulesScreen';
import { LetterSelectionScreen } from './components/LetterSelectionScreen';
import { TashkeelScreen } from './components/TashkeelScreen';
import { TheoryScreen } from './components/TheoryScreen';
import { LessonScreen } from './components/LessonScreen';
import { GamePrompt } from './components/GamePrompt';
import { MiniGame } from './components/MiniGame';
import { InstructionsScreen } from './components/InstructionsScreen';
import { HarakatScreen } from './components/HarakatScreen';
import { TanweenScreen } from './components/TanweenScreen';
import { SunMoonScreen } from './components/SunMoonScreen';
import { EndScreen } from './components/EndScreen';
import { palette } from './utils/moroccanTheme';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [batchIndex, setBatchIndex] = useState(0);
  const [testMode, setTestMode] = useState<'current' | 'all'>('current');
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
  const [gameQuestionsCount, setGameQuestionsCount] = useState(10);
  const mainRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const resetScroll = () => {
      if (mainRef.current) {
        mainRef.current.scrollTop = 0;
      }
      window.scrollTo(0, 0);
      document.body.scrollTop = 0;
      document.documentElement.scrollTop = 0;
    };

    resetScroll();
    const rafId = requestAnimationFrame(resetScroll);
    return () => cancelAnimationFrame(rafId);
  }, [appState, batchIndex, currentLetterIndex]);

  // Attempt programmatic orientation lock & configure native iOS Status Bar
  useEffect(() => {
    try {
      if (screen?.orientation && 'lock' in screen.orientation) {
        (screen.orientation as any).lock('portrait').catch(() => { });
      }
    } catch (_) { }

    if (Capacitor.isNativePlatform()) {
      StatusBar.setStyle({ style: Style.Light }).catch(() => { });
    }
  }, []);

  const showWelcome = useCallback(() => {
    speechService.stop();
    setAppState(AppState.WELCOME);
  }, []);

  const startAlphabetJourney = useCallback(() => {
    speechService.stop();
    setAppState(AppState.THEORY);
  }, []);

  const showInstructions = useCallback(() => {
    speechService.stop();
    setAppState(AppState.INSTRUCTIONS);
  }, []);

  const proceedToModules = useCallback(() => {
    speechService.stop();
    setAppState(AppState.MODULES);
  }, []);

  const proceedToGroupSelection = useCallback(() => {
    speechService.stop();
    setAppState(AppState.LETTER_SELECTION);
  }, []);

  const proceedToTashkeel = useCallback(() => {
    speechService.stop();
    setAppState(AppState.TASHKEEL);
  }, []);

  const handleSelectModule = useCallback((moduleId: ModuleId) => {
    speechService.stop();
    if (moduleId === 'alphabet') {
      setAppState(AppState.LETTER_SELECTION);
    } else if (moduleId === 'tashkeel') {
      setAppState(AppState.TASHKEEL);
    }
  }, []);

  const handleGroupSelect = useCallback((batch: number) => {
    setBatchIndex(batch);
    setCurrentLetterIndex(0);
    setAppState(AppState.LESSON);
  }, []);

  const handleHarakatSelect = useCallback(() => {
    speechService.stop();
    setAppState(AppState.HARAKAT);
  }, []);

  const handleTanweenSelect = useCallback(() => {
    speechService.stop();
    setAppState(AppState.TANWEEN);
  }, []);

  const handleSunMoonSelect = useCallback(() => {
    speechService.stop();
    setAppState(AppState.SUN_MOON);
  }, []);

  const handleTestKnowledge = useCallback(() => {
    speechService.stop();
    setBatchIndex(3);
    setTestMode('all');
    setGameQuestionsCount(20);
    setAppState(AppState.MINI_GAME);
  }, []);

  const handleLessonComplete = useCallback(() => {
    setGameQuestionsCount(10);
    setAppState(AppState.MINI_GAME);
  }, []);

  const handleBatchTwoStart = useCallback((mode: 'current' | 'all') => {
    setTestMode(mode);
    setGameQuestionsCount(10);
    setAppState(AppState.MINI_GAME);
  }, []);

  const renderContent = () => {
    switch (appState) {
      case AppState.WELCOME:
        return <WelcomeScreen onStart={startAlphabetJourney} />;
      case AppState.MODULES:
        return (
          <ModulesScreen
            onSelectModule={handleSelectModule}
            onHome={showWelcome}
            onShowGuide={startAlphabetJourney}
          />
        );
      case AppState.LETTER_SELECTION:
        return (
          <LetterSelectionScreen
            onSelectGroup={handleGroupSelect}
            onTestKnowledge={handleTestKnowledge}
            onBack={proceedToModules}
          />
        );
      case AppState.TASHKEEL:
        return (
          <TashkeelScreen
            onSelectHarakat={handleHarakatSelect}
            onSelectTanween={handleTanweenSelect}
            onSelectSunMoon={handleSunMoonSelect}
            onBack={proceedToModules}
          />
        );
      case AppState.THEORY:
        return <TheoryScreen onContinue={proceedToModules} onShowGuide={showInstructions} />;
      case AppState.INSTRUCTIONS:
        return <InstructionsScreen onContinue={proceedToModules} onBack={startAlphabetJourney} />;
      case AppState.LESSON:
        return (
          <LessonScreen
            batchIndex={batchIndex}
            onBackToModules={proceedToGroupSelection}
            onComplete={batchIndex >= 1 ? () => setAppState(AppState.GAME_PROMPT) : handleLessonComplete}
            currentLetterIndex={currentLetterIndex}
            setCurrentLetterIndex={setCurrentLetterIndex}
          />
        );
      case AppState.GAME_PROMPT:
        return <GamePrompt batchIndex={batchIndex} onSelect={handleBatchTwoStart} onBackToModules={proceedToGroupSelection} />;
      case AppState.MINI_GAME:
        return (
          <MiniGame
            batchIndex={batchIndex}
            testMode={testMode}
            totalQuestions={gameQuestionsCount}
            onExit={proceedToGroupSelection}
            onBackToModules={proceedToGroupSelection}
          />
        );
      case AppState.HARAKAT:
        return <HarakatScreen onBack={proceedToTashkeel} />;
      case AppState.TANWEEN:
        return <TanweenScreen onBack={proceedToTashkeel} />;
      case AppState.SUN_MOON:
        return <SunMoonScreen onBack={proceedToTashkeel} />;
      case AppState.END:
        return <EndScreen />;
      default:
        return <WelcomeScreen onStart={startAlphabetJourney} />;
    }
  };

  return (
    <div
      className="min-h-screen h-[100dvh] flex items-center justify-center p-0 sm:p-4"
      style={{ background: `radial-gradient(circle at top, ${palette.limewash} 0%, ${palette.warmSand} 45%, #EBDDC8 100%)` }}
    >
      {/* Phone frame with Moroccan gold border */}
      <div
        className="w-full h-full sm:h-[92vh] sm:aspect-[9/18] sm:max-w-[450px] sm:rounded-[3rem] shadow-2xl overflow-hidden flex flex-col relative sm:border-2"
        style={{
          background: palette.plaster,
          borderColor: palette.borderStrong,
          boxShadow: `0 24px 60px ${palette.shadow}`,
        }}
      >
        {/* Top safe-area spacer for iOS status bar */}
        <div
          className="w-full shrink-0"
          style={{
            height: 'env(safe-area-inset-top, 0px)',
            background: palette.plaster,
          }}
        />

        {/* Progress bar */}
        {(appState === AppState.LESSON || appState === AppState.MINI_GAME) && (
          <div className="w-full h-1 shrink-0" style={{ background: palette.softClay }}>
            <div
              className="h-full transition-all duration-500"
              style={{
                background: `linear-gradient(90deg, ${palette.saffronGold}, ${palette.terracotta})`,
                width: appState === AppState.LESSON ? `${((currentLetterIndex + 1) / 7) * 100}%` : '100%',
              }}
            />
          </div>
        )}

        <main
          ref={mainRef}
          key={`${appState}-${batchIndex}-${currentLetterIndex}`}
          className={`flex-1 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] flex flex-col overflow-y-auto overflow-x-hidden ${appState === AppState.WELCOME ? 'pt-5' : 'pt-3'
            }`}
          style={{ background: palette.plaster }}
        >
          {renderContent()}
        </main>
      </div>

      {/* Landscape prohibition screen for mobile devices */}
      <div
        id="landscape-blocker"
        className="hidden fixed inset-0 z-[99999] flex-col items-center justify-center p-6 text-center select-none"
        style={{
          background: `radial-gradient(circle at top, ${palette.limewash} 0%, ${palette.warmSand} 45%, #EBDDC8 100%)`,
        }}
      >
        <div
          className="max-w-xs p-6 rounded-3xl border-2 shadow-2xl flex flex-col items-center space-y-4"
          style={{
            background: palette.plaster,
            borderColor: palette.borderStrong,
            boxShadow: `0 24px 60px ${palette.shadow}`,
          }}
        >
          <div className="relative w-16 h-16 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 shadow-inner">
            <Smartphone className="w-8 h-8 animate-bounce" />
            <div className="absolute -bottom-1 -right-1 bg-amber-500 text-white rounded-full p-1 shadow-md">
              <RotateCcw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '3s' }} />
            </div>
          </div>

          <div className="space-y-1">
            <h2 className="text-lg font-black text-slate-800 tracking-tight">Portrait Mode Required</h2>
            <p className="text-xs font-semibold text-slate-600 leading-relaxed">
              Alif Academy is designed exclusively for portrait orientation. Please rotate your device upright to continue.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;
