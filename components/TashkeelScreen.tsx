import React from 'react';
import { Zap, Lock, Grid as GridIcon, Sun, Sparkles, BookOpen } from 'lucide-react';
import { useSounds } from '../hooks/useSounds';

interface TashkeelScreenProps {
  onSelectHarakat: () => void;
  onSelectTanween: () => void;
  onBack: () => void;
}

export const TashkeelScreen: React.FC<TashkeelScreenProps> = ({
  onSelectHarakat,
  onSelectTanween,
  onBack,
}) => {
  const { playSelect, playNavigation } = useSounds();

  const handleHarakatSelect = () => {
    playSelect();
    onSelectHarakat();
  };

  const handleTanweenSelect = () => {
    playSelect();
    onSelectTanween();
  };

  const handleBack = () => {
    playNavigation();
    onBack();
  };

  const upcomingRules = [
    {
      id: 'sun-moon',
      title: 'Sun & Moon Letters',
      subtitle: 'Pronouncing "Al-" (الـ)',
      preview: 'الشَّمْس • الْقَمَر',
      icon: <Sun className="w-4 h-4" />,
    },
    {
      id: 'madd',
      title: 'Long Vowels (Madd)',
      subtitle: 'Stretched aa • ii • uu sounds',
      preview: 'بَا • بِي • بُو',
      icon: <BookOpen className="w-4 h-4" />,
    },
  ];

  return (
    <div className="flex flex-col h-full justify-between animate-fadeIn select-none space-y-2.5">
      {/* Header */}
      <div className="space-y-0.5 shrink-0">
        <div className="flex items-baseline justify-between">
          <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
            Tashkeel
          </h2>
          <span className="arabic-text text-lg font-bold text-purple-700 leading-none">
            التَّشْكِيل
          </span>
        </div>
        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">
          Reading Rules &amp; Pronunciation Marks
        </p>
      </div>

      {/* Rules List */}
      <div className="flex flex-col flex-1 min-h-0 gap-2">
        {/* Active: Harakat Marks */}
        <button
          onClick={handleHarakatSelect}
          className="group py-3 px-4 rounded-2xl border-2 border-purple-300 hover:border-purple-500 bg-purple-100/40 transition-all transform flex items-center justify-between text-left shadow-sm active:translate-y-0.5 flex-1 min-h-0 cursor-pointer"
        >
          <div className="flex flex-col items-start min-w-0">
            <h3 className="text-[15px] font-black text-slate-800 leading-tight">
              Harakat Marks
            </h3>
            <p className="text-[11px] text-slate-600 font-semibold leading-tight mt-0.5">
              Short vowels, silent stop &amp; emphasis
            </p>
            <div className="flex items-center gap-4 text-2xl arabic-text text-purple-700 whitespace-nowrap mt-1.5 leading-none select-none">
              <span className="inline-block translate-y-1" title="Fatha">َ</span>
              <span className="inline-block -translate-y-1.5" title="Kasra">ِ</span>
              <span className="inline-block translate-y-1" title="Damma">ُ</span>
              <span className="inline-block translate-y-1" title="Sukun">ْ</span>
              <span className="inline-block translate-y-1" title="Shadda">ّ</span>
            </div>
          </div>
          <div className="bg-white w-9 h-9 rounded-full shadow-inner flex items-center justify-center text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors shrink-0 ml-2">
            <Zap className="w-4 h-4" />
          </div>
        </button>

        {/* Active: Tanween (Double Vowels) */}
        <button
          onClick={handleTanweenSelect}
          className="group py-3 px-4 rounded-2xl border-2 border-teal-300 hover:border-teal-500 bg-teal-100/40 transition-all transform flex items-center justify-between text-left shadow-sm active:translate-y-0.5 flex-1 min-h-0 cursor-pointer"
        >
          <div className="flex flex-col items-start min-w-0">
            <h3 className="text-[15px] font-black text-slate-800 leading-tight">
              Tanween (Double Vowels)
            </h3>
            <p className="text-[11px] text-slate-600 font-semibold leading-tight mt-0.5">
              -an • -in • -un indefinite endings
            </p>
            <div className="flex items-center gap-4 text-2xl arabic-text text-teal-700 whitespace-nowrap mt-1.5 leading-none select-none">
              <span className="inline-block translate-y-1" title="Fathatain">ً</span>
              <span className="inline-block -translate-y-1.5" title="Kasratain">ٍ</span>
              <span className="inline-block translate-y-1" title="Dammatain">ٌ</span>
            </div>
          </div>
          <div className="bg-white w-9 h-9 rounded-full shadow-inner flex items-center justify-center text-teal-700 group-hover:bg-teal-700 group-hover:text-white transition-colors shrink-0 ml-2">
            <Sparkles className="w-4 h-4" />
          </div>
        </button>

        {/* Upcoming Reading Rules */}
        {upcomingRules.map((rule) => (
          <div
            key={rule.id}
            className="py-2.5 px-4 rounded-2xl border-2 border-slate-200 bg-slate-100/60 opacity-70 flex items-center justify-between text-left shadow-sm flex-1 min-h-0 cursor-not-allowed"
          >
            <div className="flex flex-col items-start min-w-0">
              <div className="flex items-center space-x-2">
                <h3 className="text-[15px] font-black text-slate-700 leading-tight">
                  {rule.title}
                </h3>
              </div>
              <p className="text-[11px] text-slate-500 font-semibold leading-tight mt-0.5">
                {rule.subtitle}
              </p>
              <div className="flex items-center space-x-2 mt-1">
                <span className="arabic-text text-base font-bold text-slate-500 leading-none">
                  {rule.preview}
                </span>
                <span className="inline-flex items-center space-x-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 bg-white/80 px-2 py-0.5 rounded-full border border-slate-200">
                  <Lock className="w-2.5 h-2.5" />
                  <span>Soon</span>
                </span>
              </div>
            </div>
            <div className="bg-white/70 w-9 h-9 rounded-full shadow-inner flex items-center justify-center text-slate-400 shrink-0 ml-2">
              {rule.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Back Button */}
      <div className="flex justify-center shrink-0 pt-0.5">
        <button
          onClick={handleBack}
          className="flex items-center space-x-1.5 bg-slate-200/90 text-slate-700 px-7 py-2 rounded-xl text-xs font-bold hover:bg-slate-300 active:scale-95 transition-all shadow-sm"
        >
          <GridIcon className="w-3.5 h-3.5" />
          <span>Back to Modules</span>
        </button>
      </div>
    </div>
  );
};
