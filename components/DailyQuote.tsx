
import React, { useState, useEffect } from 'react';
import { DailyQuote as QuoteType } from '../types';

interface HealingJarProps {
  onPick: () => Promise<QuoteType>;
  existingQuote: QuoteType | null;
}

export const DailyQuoteDisplay: React.FC<HealingJarProps> = ({ onPick, existingQuote }) => {
  const [isShaking, setIsShaking] = useState(false);
  const [revealedQuote, setRevealedQuote] = useState<QuoteType | null>(existingQuote);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setRevealedQuote(existingQuote);
  }, [existingQuote]);

  const handleJarClick = async () => {
    if (revealedQuote || isLoading) return;

    setIsShaking(true);
    setIsLoading(true);

    try {
      // Small artificial delay for the shaking animation effect
      await new Promise(resolve => setTimeout(resolve, 1500));
      const quote = await onPick();
      setRevealedQuote(quote);
    } catch (err) {
      console.error("Pick failed", err);
    } finally {
      setIsShaking(false);
      setIsLoading(false);
    }
  };

  if (revealedQuote) {
    return (
      <div className="bg-gradient-to-br from-indigo-600/20 to-rose-600/20 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-2xl border border-white/20 mb-12 relative overflow-hidden animate-in fade-in zoom-in duration-700">
        <div className="absolute top-4 right-8">
          <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-bold uppercase tracking-widest text-indigo-300 border border-white/10">
            คำอวยพรประจำวันของคุณ ✨
          </span>
        </div>
        <div className="relative z-10 text-center py-4">
          <div className="mb-6 inline-flex p-3 bg-white/5 rounded-2xl border border-white/10">
            <svg className="w-8 h-8 text-rose-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H15.017C14.4647 8 14.017 8.44772 14.017 9V10C14.017 10.5523 13.5693 11 13.017 11H12.017C11.4647 11 11.017 10.5523 11.017 10V9C11.017 6.79086 12.8079 5 15.017 5H19.017C21.2261 5 23.017 6.79086 23.017 9V15C23.017 18.3137 20.3307 21 17.017 21H14.017ZM3.0166 21L3.0166 18C3.0166 16.8954 3.91203 16 5.0166 16H8.0166C8.56888 16 9.0166 15.5523 9.0166 15V9C9.0166 8.44772 8.56888 8 8.0166 8H4.0166C3.46431 8 3.0166 8.44772 3.0166 9V10C3.0166 10.5523 2.56888 11 2.0166 11H1.0166C0.464314 11 -3.39415e-08 10.5523 0 10V9C0 6.79086 1.79086 5 4.0166 5H8.0166C10.2257 5 12.0166 6.79086 12.0166 9V15C12.0166 18.3137 9.3303 21 6.0166 21H3.0166Z" />
            </svg>
          </div>
          <blockquote className="mb-6">
            <p className="text-2xl md:text-3xl font-accent font-medium text-white leading-relaxed mb-4">
              {revealedQuote.text}
            </p>
            <footer className="text-indigo-300 font-medium italic opacity-80">— {revealedQuote.author}</footer>
          </blockquote>
          <p className="text-[10px] text-white/30 tracking-widest uppercase">กลับมาสุ่มคำใหม่ได้ในวันพรุ่งนี้นะ</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center mb-12 py-10">
      <div 
        onClick={handleJarClick}
        className={`relative cursor-pointer transition-all duration-300 hover:scale-105 active:scale-95 ${isShaking ? 'animate-shake' : 'animate-float'}`}
      >
        {/* Glow behind jar */}
        <div className="absolute inset-0 bg-indigo-500/20 blur-[80px] rounded-full"></div>
        
        {/* The Jar Container */}
        <div className="relative w-48 h-64 bg-white/10 backdrop-blur-md border-2 border-white/20 rounded-[3.5rem] shadow-2xl flex flex-col items-center justify-end pb-10 overflow-hidden group">
          {/* Jar Lid */}
          <div className="absolute top-0 left-0 right-0 h-10 bg-indigo-200/20 border-b border-white/20 flex items-center justify-center">
            <div className="w-12 h-1.5 bg-white/20 rounded-full"></div>
          </div>
          
          {/* Floating stardust inside */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(15)].map((_, i) => (
              <div 
                key={i} 
                className="absolute bg-white rounded-full animate-pulse opacity-30"
                style={{
                  width: Math.random() * 3 + 1 + 'px',
                  height: Math.random() * 3 + 1 + 'px',
                  top: Math.random() * 80 + 10 + '%',
                  left: Math.random() * 80 + 10 + '%',
                  animationDelay: Math.random() * 3 + 's'
                }}
              />
            ))}
          </div>

          {/* Paper roll icon inside */}
          <div className="relative z-10 flex flex-col items-center group-hover:translate-y-[-5px] transition-transform duration-500">
             <div className="w-16 h-24 bg-amber-50 rounded-lg border-2 border-amber-200 shadow-xl flex flex-col items-center justify-center gap-2 transform rotate-[-5deg]">
                <div className="w-10 h-1 bg-amber-200/40 rounded-full"></div>
                <div className="w-12 h-1 bg-amber-200/40 rounded-full"></div>
                <div className="w-8 h-1 bg-amber-200/40 rounded-full"></div>
                <div className="w-10 h-1 bg-amber-200/40 rounded-full"></div>
             </div>
             <div className="mt-6 bg-indigo-500 text-white px-4 py-1.5 rounded-full border border-indigo-400 text-[10px] font-bold uppercase tracking-widest shadow-lg">
                เขย่าเลย
             </div>
          </div>
        </div>

        {/* Action Label */}
        {isLoading && (
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 text-white font-bold text-xs tracking-[0.2em] animate-pulse flex items-center gap-2 whitespace-nowrap">
             <span className="w-2 h-2 bg-rose-400 rounded-full animate-bounce"></span>
             กำลังดึงคำอวยพร...
          </div>
        )}
      </div>
      
      {!isLoading && (
        <div className="mt-12 text-center animate-in fade-in slide-in-from-top-2 duration-1000">
          <h3 className="text-2xl font-bold font-accent text-white mb-2">ขวดโหลเสี่ยงทาย</h3>
          <p className="text-sm text-indigo-300/60 max-w-xs mx-auto">ลองเขย่าขวดโหลเบาๆ เพื่อรับข้อความเยียวยาจิตใจประจำวันของคุณ</p>
        </div>
      )}

      <style>{`
        @keyframes shake {
          0%, 100% { transform: rotate(0deg) translateX(0); }
          10% { transform: rotate(-8deg) translateX(-4px); }
          30% { transform: rotate(8deg) translateX(4px); }
          50% { transform: rotate(-8deg) translateX(-4px); }
          70% { transform: rotate(8deg) translateX(4px); }
          90% { transform: rotate(-4deg) translateX(-2px); }
        }
        .animate-shake {
          animation: shake 0.4s cubic-bezier(.36,.07,.19,.97) both infinite;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-20px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};
