
import React, { useState, useEffect, useMemo } from 'react';
import { Layout } from './components/Layout';
import { CharacterSelector } from './components/CharacterSelector';
import { ChatInterface } from './components/ChatInterface';
import { DailyQuoteDisplay } from './components/DailyQuote';
import { TarotSection } from './components/TarotSection';
import { GeminiService } from './services/geminiService';
import { Character, DailyQuote, UserProfile, TarotCard, TarotReading } from './types';
import { CHARACTERS } from './constants.tsx';

const App: React.FC = () => {
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [dailyQuote, setDailyQuote] = useState<DailyQuote | null>(null);
  const [tarotReading, setTarotReading] = useState<TarotReading | null>(null);
  const [activeTab, setActiveTab] = useState<'jar' | 'tarot'>('jar');
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    nickname: '',
    hobbies: '',
    preferences: ''
  });

  const gemini = useMemo(() => new GeminiService(), []);

  useEffect(() => {
    // Load local profile
    const savedProfile = localStorage.getItem('heal_profile_v2');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      setUserProfile(profile);
      setProfileForm({
        nickname: profile.nickname,
        hobbies: profile.hobbies,
        preferences: profile.preferences
      });

      // Load today's data
      const today = new Date().toISOString().split('T')[0];
      const savedDaily = localStorage.getItem(`heal_daily_local_${today}`);
      if (savedDaily) {
        const data = JSON.parse(savedDaily);
        setDailyQuote(data.quote || null);
        setTarotReading(data.tarot || null);
      }
    }
  }, []);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileForm.nickname.trim()) return;

    const newProfile: UserProfile = {
      ...profileForm,
      lastLogin: Date.now()
    };
    
    localStorage.setItem('heal_profile_v2', JSON.stringify(newProfile));
    setUserProfile(newProfile);
    setIsEditingProfile(false);
  };

  const handlePickQuote = async (): Promise<DailyQuote> => {
    const quote = await gemini.getDailyQuote();
    const today = new Date().toISOString().split('T')[0];
    const key = `heal_daily_local_${today}`;
    const current = JSON.parse(localStorage.getItem(key) || '{}');
    localStorage.setItem(key, JSON.stringify({ ...current, quote }));
    setDailyQuote(quote);
    return quote;
  };

  const handleDrawTarot = async (card: TarotCard): Promise<string> => {
    if (!userProfile) return "";
    const interpretation = await gemini.interpretTarot(card, userProfile);
    const today = new Date().toISOString().split('T')[0];
    const reading = { card, interpretation, date: today };
    const key = `heal_daily_local_${today}`;
    const current = JSON.parse(localStorage.getItem(key) || '{}');
    localStorage.setItem(key, JSON.stringify({ ...current, tarot: reading }));
    setTarotReading(reading);
    return interpretation;
  };

  const logout = () => {
    if(confirm('ต้องการออกจากระบบและลบข้อมูลโปรไฟล์นี้หรือไม่? ประวัติการคุยจะยังคงอยู่ในเครื่องนี้')) {
      setUserProfile(null);
      localStorage.removeItem('heal_profile_v2');
    }
  };

  // Profile Setup Screen
  if (!userProfile || isEditingProfile) {
    return (
      <Layout userProfile={userProfile} onEditProfile={() => setIsEditingProfile(true)}>
        <div className="max-w-md mx-auto py-10 animate-in fade-in zoom-in duration-500">
          <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2.5rem] p-10 shadow-2xl">
            <div className="text-center mb-10">
              <div className="w-20 h-20 bg-gradient-to-tr from-rose-400 to-indigo-500 rounded-3xl mx-auto flex items-center justify-center mb-6 shadow-2xl rotate-6">
                <span className="text-white text-4xl font-bold">H</span>
              </div>
              <h2 className="text-3xl font-bold text-white mb-2 font-accent">
                {userProfile ? 'แก้ไขข้อมูลส่วนตัว' : 'ยินดีต้อนรับสู่ Heal Jai'}
              </h2>
              <p className="text-indigo-200/60 text-sm">พื้นที่ปลอดภัยของคุณ เริ่มต้นด้วยการบอกชื่อเล่นของคุณนะคะ</p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div>
                <label className="block text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-2 ml-1">ชื่อเล่นที่อยากให้เพื่อนเรียก</label>
                <input 
                  type="text" 
                  placeholder="เช่น พี่หมี, น้องแก้ม..." 
                  required
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-white/20"
                  value={profileForm.nickname}
                  onChange={e => setProfileForm(p => ({...p, nickname: e.target.value}))}
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-2 ml-1">เล่าเรื่องของคุณให้เพื่อนฟังหน่อย</label>
                <textarea 
                  placeholder="ความชอบ งานอดิเรก หรือเรื่องที่อยากให้เพื่อนจำได้..."
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white h-32 focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-white/20"
                  value={profileForm.preferences}
                  onChange={e => setProfileForm(p => ({...p, preferences: e.target.value}))}
                />
              </div>
              <div className="flex gap-3">
                {isEditingProfile && (
                  <button type="button" onClick={() => setIsEditingProfile(false)} className="flex-1 py-4 bg-white/5 border border-white/10 text-white rounded-2xl hover:bg-white/10 transition-all font-bold">ยกเลิก</button>
                )}
                <button type="submit" className="flex-[2] py-4 bg-gradient-to-r from-indigo-500 to-rose-500 text-white rounded-2xl hover:brightness-110 transition-all font-bold shadow-lg shadow-indigo-500/20 active:scale-95">
                  {userProfile ? 'บันทึกการเปลี่ยนแปลง' : 'เริ่มต้นการเดินทาง'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout userProfile={userProfile} onEditProfile={() => setIsEditingProfile(true)}>
      <section className="mb-12">
        <div className="flex justify-between items-start mb-10">
          <div className="animate-in slide-in-from-left duration-700">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-2 font-accent tracking-tight">สวัสดีค่ะ คุณ{userProfile.nickname} ✨</h2>
            <p className="text-indigo-200/70 text-sm md:text-base">วันนี้คุณเหนื่อยไหม? ลองเลือกกิจกรรมฮีลใจ หรือคุยกับเพื่อนๆ ของคุณสิคะ</p>
          </div>
          <button onClick={logout} className="text-[10px] font-bold uppercase tracking-widest text-white/30 hover:text-rose-400 transition-colors py-2 px-4 border border-white/10 rounded-full hover:bg-white/5">Logout</button>
        </div>

        {/* Daily Gimmicks Tabs */}
        <div className="flex gap-1 mb-8 bg-white/5 p-1.5 rounded-2xl border border-white/10 w-fit animate-in fade-in duration-1000">
          <button 
            onClick={() => setActiveTab('jar')}
            className={`px-8 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'jar' ? 'bg-indigo-500 text-white shadow-xl shadow-indigo-500/20' : 'text-slate-400 hover:text-slate-200'}`}
          >
            ขวดโหลคำอวยพร
          </button>
          <button 
            onClick={() => setActiveTab('tarot')}
            className={`px-8 py-3 rounded-xl text-xs font-bold transition-all ${activeTab === 'tarot' ? 'bg-amber-500 text-white shadow-xl shadow-amber-500/20' : 'text-slate-400 hover:text-slate-200'}`}
          >
            ไพ่ยิปซีฮีลใจ
          </button>
        </div>

        <div className="mb-16 min-h-[300px]">
          {activeTab === 'jar' ? (
            <DailyQuoteDisplay onPick={handlePickQuote} existingQuote={dailyQuote} />
          ) : (
            <TarotSection onDraw={handleDrawTarot} existingReading={tarotReading} />
          )}
        </div>

        <div className="mb-8 flex items-center justify-between border-b border-white/10 pb-4">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-300/60">เพื่อนร่วมเดินทางของคุณ</h3>
          {selectedCharacter && (
            <button 
              onClick={() => setSelectedCharacter(null)} 
              className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1.5 transition-all"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
              เปลี่ยนเพื่อน
            </button>
          )}
        </div>

        {!selectedCharacter ? (
          <CharacterSelector onSelect={setSelectedCharacter} selectedId={null} />
        ) : (
          <div className="max-w-2xl mx-auto">
            <ChatInterface 
              character={selectedCharacter} 
              gemini={gemini} 
              userProfile={userProfile}
            />
          </div>
        )}
      </section>
    </Layout>
  );
};

export default App;
