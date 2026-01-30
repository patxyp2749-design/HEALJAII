
import React, { useState } from 'react';
import { TarotCard, TarotReading, UserProfile } from '../types';

const MAJOR_ARCANA: TarotCard[] = [
  { name: "The Fool", meaning: "การเริ่มต้นใหม่, ความไร้เดียงสา", imageEmoji: "🃏" },
  { name: "The Magician", meaning: "ทักษะ, ความสามารถ, แรงบันดาลใจ", imageEmoji: "🪄" },
  { name: "The High Priestess", meaning: "สัญชาตญาณ, ความลึกลับ", imageEmoji: "🌙" },
  { name: "The Empress", meaning: "ความอุดมสมบูรณ์, ธรรมชาติ", imageEmoji: "🌿" },
  { name: "The Lovers", meaning: "ความรัก, ทางเลือก, ความสัมพันธ์", imageEmoji: "❤️" },
  { name: "The Star", meaning: "ความหวัง, การเยียวยา, พลังงานบวก", imageEmoji: "✨" },
  { name: "The Sun", meaning: "ความสำเร็จ, ความสุข, ความสดใส", imageEmoji: "☀️" },
  { name: "The World", meaning: "ความสมบูรณ์แบบ, ความสำเร็จ", imageEmoji: "🌍" },
];

interface TarotSectionProps {
  onDraw: (card: TarotCard) => Promise<string>;
  existingReading: TarotReading | null;
}

export const TarotSection: React.FC<TarotSectionProps> = ({ onDraw, existingReading }) => {
  const [isFlipping, setIsFlipping] = useState(false);
  const [reading, setReading] = useState<TarotReading | null>(existingReading);
  const [isLoading, setIsLoading] = useState(false);

  const handleDrawCard = async () => {
    if (reading || isLoading) return;
    
    setIsLoading(true);
    setIsFlipping(true);

    const randomCard = MAJOR_ARCANA[Math.floor(Math.random() * MAJOR_ARCANA.length)];
    
    try {
      const interpretation = await onDraw(randomCard);
      const newReading = {
        card: randomCard,
        interpretation,
        date: new Date().toISOString().split('T')[0]
      };
      setReading(newReading);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
      setIsFlipping(false);
    }
  };

  if (reading) {
    return (
      <div className="bg-white/5 backdrop-blur-xl rounded-[2.5rem] p-8 border border-white/10 shadow-2xl animate-in zoom-in duration-500">
        <div className="flex flex-col md:flex-row gap-8 items-center">
          <div className="w-40 h-64 bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl border-2 border-amber-400/50 flex flex-col items-center justify-center p-4 shadow-[0_0_30px_rgba(251,191,36,0.2)]">
            <span className="text-6xl mb-4">{reading.card.imageEmoji}</span>
            <h4 className="text-amber-400 font-bold text-center">{reading.card.name}</h4>
            <p className="text-[10px] text-slate-400 mt-2 text-center">{reading.card.meaning}</p>
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <span className="text-amber-400">🔮</span> คำทำนายไพ่ยิปซีรายวัน
            </h3>
            <div className="text-slate-200 text-sm leading-relaxed whitespace-pre-wrap max-h-48 overflow-y-auto pr-2 custom-scrollbar">
              {reading.interpretation}
            </div>
            <p className="mt-6 text-[10px] text-white/30 uppercase tracking-widest italic">
              พรุ่งนี้มาเช็กดวงชะตาใหม่ได้อีกครั้งนะคะ
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center py-6">
      <div className="flex gap-4 mb-8 overflow-hidden py-4">
        {[1, 2, 3].map((i) => (
          <div 
            key={i}
            onClick={handleDrawCard}
            className={`w-28 h-44 rounded-xl border-2 border-white/20 bg-indigo-950/40 cursor-pointer transition-all duration-500 hover:-translate-y-4 hover:shadow-[0_20px_40px_rgba(0,0,0,0.4)] relative group overflow-hidden ${isLoading ? 'opacity-50' : ''}`}
          >
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-16 h-16 border border-white/10 rounded-full flex items-center justify-center group-hover:border-amber-400/50 transition-colors">
                <span className="text-white/20 group-hover:text-amber-400/50 text-2xl">✨</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="text-center">
        <h3 className="text-xl font-bold text-white mb-2">เสี่ยงทายไพ่ยิปซีฮีลใจ</h3>
        <p className="text-xs text-indigo-300 opacity-70">เลือกไพ่ 1 ใบ เพื่อดูแนวทางชีวิตและคำแนะนำประจำวันของคุณ</p>
      </div>
    </div>
  );
};
