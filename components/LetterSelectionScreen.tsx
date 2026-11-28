import React from 'react';
import { ChevronRight, Grid as GridIcon, Zap, Trophy } from 'lucide-react';
import { useSounds } from '../hooks/useSounds';

interface LetterSelectionScreenProps {
  onSelectGroup: (batch: number) => void;
  onSelectHarakat?: () => void;
  onTestKnowledge?: () => void;
  onBack: () => void;
}

export const LetterSelectionScreen: React.FC<LetterSelectionScreenProps> = ({ onSelectGroup, onSelectHarakat, onTestKnowledge, onBack }) => {
  const { playSelect, playNavigation } = useSounds();

  const handleGroupSelect = (batch: number) => {
    playSelect();
    onSelectGroup(batch);
  };

  const handleHarakatSelect = () => {
    playSelect();
    if (onSelectHarakat) {
      onSelectHarakat();
    }
  };

  const handleTestKnowledge = () => {
    playSelect();
    if (onTestKnowledge) {
      onTestKnowledge();
    }
  };

  const handleBack = () => {
    playNavigation();
    onBack();
  };

  const groups = [
    {
      id: 0,
      title: 'Group 1',
      letters: 'أ ب ت ث ج ح خ',
      color: 'border-teal-300 hover:border-teal-500 bg-teal-100/40'
    },
    {
      id: 1,
      title: 'Group 2',
      letters: 'د ذ ر ز س ش ص',
      color: 'border-emerald-300 hover:border-emerald-500 bg-emerald-100/40'
    },
    {
      id: 2,
      title: 'Group 3',
      letters: 'ض ط ظ ع غ ف ق',
      color: 'border-amber-300 hover:border-amber-500 bg-amber-100/40'
    },
    {
      id: 3,
      title: 'Group 4',
      letters: 'ك ل م ن هـ و ي',
      color: 'border-pink-300 hover:border-pink-500 bg-pink-100/40'
    }
  ];

  return (
    <div className="flex flex-col h-full justify-between animate-fadeIn select-none space-y-2">
      {/* Header */}
      <div className="space-y-0.5 shrink-0">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Study Center</h2>
        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">Master each set</p>
      </div>

      {/* Cards List: 4 Groups + Harakat + Test Knowledge */}
      <div className="flex flex-col flex-1 min-h-0 gap-1.5">
        {groups.map((group) => (
          <button
            key={group.id}
            onClick={() => handleGroupSelect(group.id)}
            className={`group py-2.5 px-4 rounded-xl border-2 transition-all transform flex items-center justify-between shadow-sm active:translate-y-0.5 flex-1 min-h-0 ${group.color}`}
          >
            <div className="flex flex-col items-start min-w-0">
              <h3 className="text-[15px] font-black text-slate-800 leading-tight">{group.title}</h3>
              <div className="text-2xl arabic-text text-teal-700 tracking-wider whitespace-nowrap mt-0.5 leading-none">{group.letters}</div>
            </div>
            <div className="bg-white w-8 h-8 rounded-full shadow-inner flex items-center justify-center group-hover:bg-teal-700 group-hover:text-white transition-colors shrink-0 ml-2">
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        ))}

        <button
          onClick={handleHarakatSelect}
          className="group py-2.5 px-4 rounded-xl border-2 border-purple-300 hover:border-purple-500 bg-purple-100/40 transition-all transform flex items-center justify-between shadow-sm active:translate-y-0.5 flex-1 min-h-0"
        >
          <div className="flex flex-col items-start min-w-0">
            <h3 className="text-[15px] font-black text-slate-800 leading-tight">Harakat Marks</h3>
            <div className="flex items-center gap-3.5 text-2xl arabic-text text-purple-700 whitespace-nowrap mt-1 leading-none select-none">
              <span className="inline-block translate-y-1" title="Fatha">َ</span>
              <span className="inline-block -translate-y-1.5" title="Kasra">ِ</span>
              <span className="inline-block translate-y-1" title="Damma">ُ</span>
              <span className="inline-block translate-y-1" title="Sukun">ْ</span>
              <span className="inline-block translate-y-1" title="Shadda">ّ</span>
            </div>
          </div>
          <div className="bg-white w-8 h-8 rounded-full shadow-inner flex items-center justify-center text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors shrink-0 ml-2">
            <Zap className="w-4 h-4" />
          </div>
        </button>

        <button
          onClick={handleTestKnowledge}
          className="group py-2.5 px-4 rounded-xl border-2 border-indigo-300 hover:border-indigo-500 bg-indigo-100/40 transition-all transform flex items-center justify-between shadow-sm active:translate-y-0.5 flex-1 min-h-0"
        >
          <div className="flex flex-col items-start min-w-0">
            <h3 className="text-[15px] font-black text-slate-800 leading-tight">Test Your Knowledge</h3>
            <div className="text-[11px] font-bold text-indigo-700 uppercase tracking-wider mt-0.5 leading-normal">20 Questions • All Letters</div>
          </div>
          <div className="bg-white w-8 h-8 rounded-full shadow-inner flex items-center justify-center text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-colors shrink-0 ml-2">
            <Trophy className="w-4 h-4" />
          </div>
        </button>
      </div>

      {/* Exit Button */}
      <div className="flex justify-center shrink-0 pt-0.5">
        <button
          onClick={handleBack}
          className="flex items-center space-x-1.5 bg-slate-200/90 text-slate-700 px-7 py-2 rounded-xl text-xs font-bold hover:bg-slate-300 active:scale-95 transition-all shadow-sm"
        >
          <GridIcon className="w-3.5 h-3.5" />
          <span>Exit Center</span>
        </button>
      </div>
    </div>
  );
};
