
import React from 'react';
import { UserProfile } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  userProfile?: UserProfile | null;
  onEditProfile?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, userProfile, onEditProfile }) => {
  return (
    <div className="min-h-screen text-slate-100 flex flex-col selection:bg-indigo-500/30">
      <header className="sticky top-0 z-50 glass-panel border-b border-white/10 py-4 px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-rose-400 to-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <span className="text-white font-bold">H</span>
            </div>
            <h1 className="text-xl font-bold font-accent text-white tracking-tight">Heal Feeling</h1>
          </div>
          
          <div className="flex items-center gap-4">
            {userProfile && (
              <button 
                onClick={onEditProfile}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-full border border-white/10 transition-all group"
              >
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-indigo-400 to-rose-400 flex items-center justify-center text-[10px] font-bold">
                  {userProfile.nickname.charAt(0)}
                </div>
                <span className="text-xs font-medium text-indigo-100 group-hover:text-white">{userProfile.nickname}</span>
                <svg className="w-3 h-3 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
            )}
            <nav className="hidden sm:flex gap-4">
              <span className="text-xs text-indigo-200/60 uppercase tracking-widest font-medium">พื้นที่ปลอดภัย</span>
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-4xl mx-auto w-full p-4 md:p-8">
        {children}
      </main>
      <footer className="py-8 text-center text-slate-400/60 text-sm">
        <p>&copy; {new Date().getFullYear()} Heal Feeling. สร้างสรรค์เพื่อความสบายใจของคุณ ✨</p>
      </footer>
    </div>
  );
};
