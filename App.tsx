
import React, { useState, useEffect, useCallback } from 'react';
import CountdownBox from './components/CountdownBox';
import Fireworks from './components/Fireworks';
import { getNewYearGreeting } from './services/geminiService';
import { TimeLeft, WishData } from './types';

const App: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: false });
  const [isCelebration, setIsCelebration] = useState(false);
  const [wish, setWish] = useState<WishData | null>(null);
  const [loadingWish, setLoadingWish] = useState(false);
  const [isDark, setIsDark] = useState(true);
  
  // Visitor States
  const [personalVisits, setPersonalVisits] = useState(1);
  const [globalVisitors, setGlobalVisitors] = useState(12540);

  // Target: Jan 1st of the next year
  const getTargetDate = () => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const target = new Date(currentYear + 1, 0, 1, 0, 0, 0);
    return target.getTime();
  };

  const calculateTimeLeft = useCallback(() => {
    const target = getTargetDate();
    const now = new Date().getTime();
    const difference = target - now;

    if (difference <= 0) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
    }

    return {
      days: Math.floor(difference / (1000 * 60 * 60 * 24)),
      hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((difference / 1000 / 60) % 60),
      seconds: Math.floor((difference / 1000) % 60),
      isComplete: false,
    };
  }, []);

  useEffect(() => {
    // Theme initialization
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') setIsDark(false);

    // Personal visit counter
    const storedVisits = localStorage.getItem('newyear_visit_count');
    const nextVisits = (storedVisits ? parseInt(storedVisits) : 0) + 1;
    localStorage.setItem('newyear_visit_count', nextVisits.toString());
    setPersonalVisits(nextVisits);

    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);
      
      if (remaining.isComplete && !isCelebration) {
        setIsCelebration(true);
        if (!wish) fetchWish();
      }
    }, 1000);

    const globalTimer = setInterval(() => {
      setGlobalVisitors(prev => prev + Math.floor(Math.random() * 3));
    }, 5000);

    return () => {
      clearInterval(timer);
      clearInterval(globalTimer);
    };
  }, [calculateTimeLeft, isCelebration, wish]);

  const toggleTheme = () => {
    const newTheme = !isDark;
    setIsDark(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  const fetchWish = async () => {
    setLoadingWish(true);
    const result = await getNewYearGreeting();
    setWish(result);
    setLoadingWish(false);
  };

  useEffect(() => {
    fetchWish();
  }, []);

  const handleTestEffect = () => {
    setIsCelebration(true);
    if (!wish) fetchWish();
  };

  // Dynamic Background classes
  const bgColor = isDark ? 'bg-[#020617]' : 'bg-slate-50';
  const textColor = isDark ? 'text-white' : 'text-slate-900';
  const glassColor = isDark ? 'bg-white/5' : 'bg-white/70 shadow-xl';
  const borderColor = isDark ? 'border-white/10' : 'border-slate-200';

  return (
    <div className={`relative min-h-screen w-full flex flex-col items-center justify-center p-4 overflow-hidden transition-colors duration-700 ${bgColor} ${textColor}`}>
      {/* Background elements */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className={`absolute top-1/4 left-1/4 w-[500px] h-[500px] ${isDark ? 'bg-blue-600/10' : 'bg-blue-400/5'} rounded-full blur-[120px] animate-pulse-slow`}></div>
        <div className={`absolute bottom-1/4 right-1/4 w-[500px] h-[500px] ${isDark ? 'bg-purple-600/10' : 'bg-amber-400/5'} rounded-full blur-[120px] animate-pulse-slow`} style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Theme Toggle Button */}
      <div className="fixed top-6 right-6 z-50">
        <button 
          onClick={toggleTheme}
          className={`glass p-3 rounded-full flex items-center justify-center shadow-lg border transition-all hover:scale-110 active:scale-95 ${borderColor} ${isDark ? 'bg-white/5 text-yellow-400' : 'bg-white/50 text-slate-800'}`}
        >
          {isDark ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 9H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          )}
        </button>
      </div>

      {/* Visitor Counter Badge */}
      <div className="fixed bottom-6 left-6 z-50">
        <div className={`glass px-4 py-2 rounded-2xl flex items-center gap-3 shadow-lg border transition-colors ${borderColor} ${glassColor}`}>
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <div className="flex flex-col">
            <span className={`text-[10px] ${isDark ? 'text-white/40' : 'text-slate-400'} uppercase tracking-tighter font-bold`}>Live Celebrating</span>
            <span className={`text-sm font-mono font-bold ${isDark ? 'text-white/90' : 'text-slate-800'}`}>
              {globalVisitors.toLocaleString()} <span className="text-[10px] opacity-40 font-normal">PEOPLE</span>
            </span>
          </div>
          <div className={`h-6 w-px ${isDark ? 'bg-white/10' : 'bg-slate-200'} mx-1`}></div>
          <div className="flex flex-col">
            <span className={`text-[10px] ${isDark ? 'text-white/40' : 'text-slate-400'} uppercase tracking-tighter font-bold`}>Your Visits</span>
            <span className="text-sm font-mono font-bold text-amber-500">
              #{personalVisits}
            </span>
          </div>
        </div>
      </div>

      {/* Test Effect Button */}
      {!isCelebration && (
        <div className="fixed bottom-6 right-6 z-50">
          <button 
            onClick={handleTestEffect}
            className={`glass px-4 py-2 rounded-2xl flex items-center gap-2 shadow-lg border transition-all group active:scale-95 ${borderColor} ${glassColor} hover:scale-105`}
            title="กดเพื่อทดสอบเอฟเฟกต์ปีใหม่"
          >
            <span className="text-amber-500 group-hover:rotate-12 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 18.256 9.1a1 1 0 010 1.8l-4.11 1.9-1.179 4.456a1 1 0 01-1.934 0L9.854 12.8 5.744 10.9a1 1 0 010-1.8l4.11-1.9 1.179-4.456A1 1 0 0112 2z" clipRule="evenodd" />
              </svg>
            </span>
            <span className={`text-xs font-bold uppercase tracking-wider ${isDark ? 'text-white/70' : 'text-slate-600'}`}>Test Effects</span>
          </button>
        </div>
      )}

      <div className="relative z-10 w-full max-w-5xl flex flex-col items-center">
        {!isCelebration ? (
          <>
            <h1 className={`${isDark ? 'text-white/40' : 'text-slate-400'} text-sm md:text-xl font-bold tracking-[0.4em] mb-4 uppercase animate-pulse`}>Counting down to</h1>
            <h2 className={`font-serif text-7xl md:text-[11rem] leading-none mb-12 bg-clip-text text-transparent bg-gradient-to-r ${isDark ? 'from-yellow-200 via-white to-yellow-200' : 'from-amber-600 via-amber-400 to-amber-600'} drop-shadow-xl font-black`}>
              {new Date().getFullYear() + 1}
            </h2>

            <div className="flex gap-4 md:gap-10 mb-20 scale-90 md:scale-100">
              <CountdownBox value={timeLeft.days} label="Days" />
              <CountdownBox value={timeLeft.hours} label="Hours" />
              <CountdownBox value={timeLeft.minutes} label="Mins" />
              <CountdownBox value={timeLeft.seconds} label="Secs" />
            </div>

            <div className={`glass p-8 md:p-12 rounded-[2.5rem] w-full max-w-3xl transform hover:scale-[1.01] transition-all duration-500 shadow-2xl border ${borderColor} ${glassColor} relative overflow-hidden`}>
              {/* Background accent for AI box */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 blur-3xl -mr-16 -mt-16 rounded-full"></div>
              
              <div className="flex items-center gap-3 mb-6 text-amber-500">
                <div className="p-2 bg-amber-500/10 rounded-xl">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
                <span className="font-black tracking-widest text-xs md:text-sm uppercase">AI Inspiration for 2025</span>
              </div>
              <p className={`text-2xl md:text-3xl font-medium leading-relaxed mb-6 italic ${isDark ? 'text-white/95' : 'text-slate-800'}`}>
                {loadingWish ? "กำลังสร้างข้อความแห่งความหวัง..." : wish?.text}
              </p>
              <div className="flex justify-end">
                <p className={`${isDark ? 'text-white/40' : 'text-slate-500'} text-xs md:text-sm font-bold tracking-widest uppercase border-t ${isDark ? 'border-white/10' : 'border-slate-200'} pt-4 px-2`}>
                  — {wish?.author}
                </p>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center animate-in fade-in zoom-in duration-1000 w-full px-4">
            <Fireworks />
            <h1 className={`font-serif text-6xl md:text-[12rem] leading-none mb-4 animate-bounce bg-clip-text text-transparent bg-gradient-to-b ${isDark ? 'from-yellow-200 via-yellow-400 to-yellow-600' : 'from-amber-500 via-amber-600 to-amber-800'} font-black italic`}>
              HAPPY<br />NEW YEAR
            </h1>
            <h2 className={`text-5xl md:text-8xl font-black tracking-[0.4em] mb-12 ${isDark ? 'text-white' : 'text-slate-900'} drop-shadow-2xl`}>
              {new Date().getFullYear() + 1}
            </h2>
            
            <div className={`glass p-10 md:p-16 rounded-[3rem] max-w-3xl mx-auto shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] border ${borderColor} ${glassColor} relative overflow-hidden`}>
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent pointer-events-none"></div>
              
              <p className={`text-3xl md:text-5xl font-black mb-8 leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
                สวัสดีปีใหม่ {new Date().getFullYear() + 544}
              </p>
              <p className={`text-xl md:text-3xl leading-relaxed italic mb-12 ${isDark ? 'text-white/80' : 'text-slate-700'} font-medium`}>
                "{wish?.text}"
              </p>
              <div className="flex flex-col md:flex-row justify-center gap-6 relative z-10">
                <button 
                  onClick={() => setIsCelebration(false)}
                  className={`px-10 py-4 font-black rounded-2xl transition-all border text-sm uppercase tracking-widest ${isDark ? 'bg-white/10 text-white border-white/20 hover:bg-white/20' : 'bg-slate-200 text-slate-800 border-slate-300 hover:bg-slate-300'}`}
                >
                  ย้อนดูเวลา
                </button>
                <button 
                  onClick={fetchWish}
                  className="px-10 py-4 bg-amber-500 text-white font-black rounded-2xl hover:bg-amber-600 transition-all shadow-xl active:scale-95 text-sm uppercase tracking-widest flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                  </svg>
                  ขอคำอวยพรใหม่
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <footer className="absolute bottom-8 left-0 w-full text-center z-10 pointer-events-none opacity-40">
        <p className="text-[10px] md:text-xs tracking-[0.4em] uppercase font-bold">
          Thailand Standard Time (GMT+7) • Celebrating Together Since {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
};

export default App;
