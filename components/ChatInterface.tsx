
import React, { useState, useRef, useEffect } from 'react';
import { Character, Message, CharacterId, UserProfile } from '../types';
import { GeminiService, decodeBase64, decodeAudioData } from '../services/geminiService';

interface ChatInterfaceProps {
  character: Character;
  gemini: GeminiService;
  userProfile: UserProfile;
}

const colorClasses: Record<string, any> = {
  rose: { bg: 'bg-rose-500', text: 'text-rose-500', border: 'border-rose-100', button: 'bg-rose-500 shadow-rose-200', ring: 'focus:ring-rose-200', light: 'bg-rose-50' },
  violet: { bg: 'bg-violet-500', text: 'text-violet-500', border: 'border-violet-100', button: 'bg-violet-500 shadow-violet-200', ring: 'focus:ring-violet-200', light: 'bg-violet-50' },
  sky: { bg: 'bg-sky-500', text: 'text-sky-500', border: 'border-sky-100', button: 'bg-sky-500 shadow-sky-200', ring: 'focus:ring-sky-200', light: 'bg-sky-50' },
  emerald: { bg: 'bg-emerald-500', text: 'text-emerald-500', border: 'border-emerald-100', button: 'bg-emerald-500 shadow-emerald-200', ring: 'focus:ring-emerald-200', light: 'bg-emerald-50' },
};

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ character, gemini, userProfile }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  const colors = colorClasses[character.color] || colorClasses.sky;
  const storageKey = `heal_chats_local_${character.id}`;

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      setMessages([{
        id: 'welcome',
        role: 'model',
        text: `สวัสดีค่ะคุณ ${userProfile.nickname}... ฉันคือ ${character.name} ดีใจที่เราได้คุยกันนะคะ มีเรื่องอะไรอยากระบายให้ฟังไหม?`,
        timestamp: Date.now()
      }]);
    }
  }, [character.id]);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem(storageKey, JSON.stringify(messages));
    }
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = inputText.trim();
    if (!text || isLoading) return;

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const history = messages.slice(-15).map(m => ({ role: m.role, parts: [{ text: m.text }] }));
      const reply = await gemini.chat(character.id, character.model, text, history, userProfile);
      setMessages(prev => [...prev, { id: (Date.now()+1).toString(), role: 'model', text: reply, timestamp: Date.now() }]);
    } catch (err) { console.error(err); }
    finally { setIsLoading(false); }
  };

  const playTTS = async (text: string, id: string) => {
    if (isSpeaking === id) return;
    try {
      setIsSpeaking(id);
      if (!audioContextRef.current) audioContextRef.current = new AudioContext({ sampleRate: 24000 });
      const base64 = await gemini.speak(text, character.voiceName);
      const audioBuffer = await decodeAudioData(decodeBase64(base64), audioContextRef.current, 24000, 1);
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContextRef.current.destination);
      source.onended = () => setIsSpeaking(null);
      source.start();
    } catch { setIsSpeaking(null); }
  };

  return (
    <div className="flex flex-col h-[550px] bg-white rounded-[2rem] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
      <div className={`p-4 ${colors.light} border-b flex justify-between items-center`}>
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${colors.bg}`}>{character.avatar}</div>
          <div><h4 className="font-bold text-slate-800 text-sm">{character.name}</h4><p className="text-[10px] text-slate-500 uppercase">{character.role}</p></div>
        </div>
        <button onClick={() => { if(confirm('ลบประวัติการสนทนานี้?')) { localStorage.removeItem(storageKey); setMessages([]); } }} className="text-slate-300 hover:text-rose-500 p-2"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg></button>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl ${m.role === 'user' ? 'bg-slate-800 text-white rounded-tr-none' : 'bg-white text-slate-700 rounded-tl-none border border-slate-100 shadow-sm'}`}>
              <p className="text-sm whitespace-pre-wrap">{m.text}</p>
              {m.role === 'model' && (
                <button onClick={() => playTTS(m.text, m.id)} className={`mt-2 flex items-center gap-1 text-[9px] font-bold uppercase transition-colors ${isSpeaking === m.id ? 'text-indigo-500' : 'text-slate-400 hover:text-indigo-400'}`}>
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z"/></svg>
                  {isSpeaking === m.id ? 'กำลังเล่น...' : 'ฟังเสียง'}
                </button>
              )}
            </div>
          </div>
        ))}
        {isLoading && <div className="flex gap-1 ml-2"><div className="w-1 h-1 bg-slate-300 rounded-full animate-bounce"></div><div className="w-1 h-1 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]"></div><div className="w-1 h-1 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]"></div></div>}
      </div>
      <form onSubmit={handleSend} className="p-4 bg-white border-t">
        <div className="flex gap-2">
          <input ref={inputRef} value={inputText} onChange={e => setInputText(e.target.value)} type="text" placeholder={`คุยกับ ${character.name}...`} className="flex-1 bg-slate-100 text-slate-900 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-400 outline-none placeholder:text-slate-400" />
          <button type="submit" disabled={!inputText || isLoading} className={`${colors.button} p-3 rounded-xl text-white disabled:opacity-50 transition-transform active:scale-95`}><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg></button>
        </div>
      </form>
    </div>
  );
};
