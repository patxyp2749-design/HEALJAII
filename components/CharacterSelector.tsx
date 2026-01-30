
import React from 'react';
import { CHARACTERS } from '../constants.tsx';
import { Character, CharacterId } from '../types';

interface CharacterSelectorProps {
  onSelect: (character: Character) => void;
  selectedId: CharacterId | null;
}

const colorMap: Record<string, string> = {
  rose: 'bg-rose-500 text-rose-100',
  violet: 'bg-violet-500 text-violet-100',
  sky: 'bg-sky-500 text-sky-100',
  emerald: 'bg-emerald-500 text-emerald-100',
};

const ringMap: Record<string, string> = {
  rose: 'ring-rose-400/50',
  violet: 'ring-violet-400/50',
  sky: 'ring-sky-400/50',
  emerald: 'ring-emerald-400/50',
};

export const CharacterSelector: React.FC<CharacterSelectorProps> = ({ onSelect, selectedId }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {CHARACTERS.map((char) => {
        const isSelected = selectedId === char.id;
        return (
          <button
            key={char.id}
            onClick={() => onSelect(char)}
            className={`group relative flex flex-col items-center p-6 rounded-[2rem] transition-all duration-500 backdrop-blur-xl ${
              isSelected 
                ? `bg-white/10 ring-4 ${ringMap[char.color]} shadow-2xl scale-105 z-10`
                : 'bg-white/5 hover:bg-white/10 border border-white/10 shadow-sm'
            }`}
          >
            <div className={`relative mb-6 transition-all duration-500 ${isSelected ? 'scale-110' : ''}`}>
              <div className={`w-24 h-24 rounded-full flex items-center justify-center text-3xl font-bold shadow-inner border-4 border-white/20 ${colorMap[char.color]}`}>
                {char.avatar}
              </div>
              {isSelected && (
                <div className="absolute -bottom-2 -right-2 bg-white text-slate-900 p-1.5 rounded-full shadow-lg z-20 animate-bounce">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </div>
            
            <div className="text-center">
              <h3 className="text-xl font-bold font-accent text-white mb-1">
                {char.name}
              </h3>
              <p className={`text-[10px] font-bold uppercase tracking-wider mb-3 opacity-80`}>
                {char.role}
              </p>
              <p className="text-xs leading-relaxed text-slate-300">
                {char.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
};
