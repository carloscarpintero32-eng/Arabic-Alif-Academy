import React from 'react';
import { BookOpen, Sparkles, Headphones, PenTool, ChevronRight, Lock, Home, HelpCircle } from 'lucide-react';
import { useSounds } from '../hooks/useSounds';

export type ModuleId = 'alphabet' | 'tashkeel' | 'vocabulary' | 'writing';

interface ModulesScreenProps {
  onSelectModule: (moduleId: ModuleId) => void;
  onHome: () => void;
  onShowGuide: () => void;
}

export const ModulesScreen: React.FC<ModulesScreenProps> = ({
  onSelectModule,
  onHome,
  onShowGuide,
}) => {
  const { playSelect, playNavigation } = useSounds();

  const handleModuleClick = (moduleId: ModuleId, isActive: boolean) => {
    if (!isActive) return;
    playSelect();
    onSelectModule(moduleId);
  };

  const handleHome = () => {
    playNavigation();
    onHome();
  };

  const handleGuide = () => {
    playNavigation();
    onShowGuide();
  };

  const modules: Array<{
    id: ModuleId;
    title: string;
    description: string;
    arabicTag: string;
    icon: React.ReactNode;
    iconBg: string;
    cardStyle: string;
    chevronColor: string;
    active: boolean;
  }> = [
    {
      id: 'alphabet',
      title: 'Alphabet Master',
      description: '28 letters, 4 forms & quizzes',
      arabicTag: 'الحُرُوف',
      icon: <BookOpen className="w-5 h-5" />,
      iconBg: 'bg-teal-700 text-white',
      cardStyle: 'border-teal-300 hover:border-teal-500 bg-teal-100/40',
      chevronColor: 'text-teal-700 group-hover:bg-teal-700 group-hover:text-white',
      active: true,
    },
    {
      id: 'tashkeel',
      title: 'Tashkeel (Reading Rules)',
      description: 'Harakat, Tanween & reading marks',
      arabicTag: 'التَّشْكِيل',
      icon: <Sparkles className="w-5 h-5" />,
      iconBg: 'bg-purple-600 text-white',
      cardStyle: 'border-purple-300 hover:border-purple-500 bg-purple-100/40',
      chevronColor: 'text-purple-600 group-hover:bg-purple-600 group-hover:text-white',
      active: true,
    },
    {
      id: 'vocabulary',
      title: 'Vocabulary Daily',
      description: 'Greetings, numbers & everyday words',
      arabicTag: 'المُفْرَدَات',
      icon: <Headphones className="w-5 h-5" />,
      iconBg: 'bg-slate-300 text-slate-600',
      cardStyle: 'border-slate-200 bg-slate-100/60 opacity-65 cursor-not-allowed',
      chevronColor: 'text-slate-400',
      active: false,
    },
    {
      id: 'writing',
      title: 'Writing Lab',
      description: 'Letter tracing & word assembly',
      arabicTag: 'الكِتَابَة',
      icon: <PenTool className="w-5 h-5" />,
      iconBg: 'bg-slate-300 text-slate-600',
      cardStyle: 'border-slate-200 bg-slate-100/60 opacity-65 cursor-not-allowed',
      chevronColor: 'text-slate-400',
      active: false,
    },
  ];

  return (
    <div className="flex flex-col h-full justify-between animate-fadeIn select-none space-y-2.5">
      {/* Header */}
      <div className="space-y-0.5 shrink-0">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">
          Your Journey
        </h2>
        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">
          Select a training module
        </p>
      </div>

      {/* 4 Balanced Module Cards */}
      <div className="flex flex-col flex-1 min-h-0 gap-2">
        {modules.map((m) => (
          <button
            key={m.id}
            onClick={() => handleModuleClick(m.id, m.active)}
            disabled={!m.active}
            className={`group py-3 px-3.5 rounded-2xl border-2 transition-all transform flex items-center justify-between text-left shadow-sm flex-1 min-h-0 ${m.cardStyle} ${
              m.active ? 'active:translate-y-0.5 cursor-pointer' : ''
            }`}
          >
            <div className="flex items-center space-x-3 min-w-0">
              <div className={`w-11 h-11 rounded-xl shrink-0 flex items-center justify-center shadow-sm ${m.iconBg}`}>
                {m.icon}
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center space-x-2">
                  <h3 className="text-[15px] font-black text-slate-800 leading-tight truncate">
                    {m.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 font-semibold leading-snug mt-0.5 truncate">
                  {m.description}
                </p>
                <div className="flex items-center space-x-2 mt-1">
                  <span className="arabic-text text-sm font-bold text-slate-500 leading-none">
                    {m.arabicTag}
                  </span>
                  {!m.active && (
                    <span className="inline-flex items-center space-x-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-500 bg-white/80 px-2 py-0.5 rounded-full border border-slate-200">
                      <Lock className="w-2.5 h-2.5" />
                      <span>Soon</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {m.active ? (
              <div
                className={`bg-white w-8 h-8 rounded-full shadow-inner flex items-center justify-center transition-colors shrink-0 ml-2 ${m.chevronColor}`}
              >
                <ChevronRight className="w-4 h-4" />
              </div>
            ) : (
              <div className="bg-white/70 w-8 h-8 rounded-full shadow-inner flex items-center justify-center text-slate-400 shrink-0 ml-2">
                <Lock className="w-3.5 h-3.5" />
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Compact Footer Bar */}
      <div className="flex items-center justify-center gap-2.5 shrink-0 pt-0.5">
        <button
          onClick={handleHome}
          className="flex items-center space-x-1.5 bg-slate-200/90 text-slate-700 px-5 py-2 rounded-xl text-xs font-bold hover:bg-slate-300 active:scale-95 transition-all shadow-sm"
        >
          <Home className="w-3.5 h-3.5" />
          <span>Home</span>
        </button>
        <button
          onClick={handleGuide}
          className="flex items-center space-x-1.5 bg-white/90 border border-slate-200 text-teal-700 px-5 py-2 rounded-xl text-xs font-bold hover:bg-teal-50 active:scale-95 transition-all shadow-sm"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Arabic Guide</span>
        </button>
      </div>
    </div>
  );
};
