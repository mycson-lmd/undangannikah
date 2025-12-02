
import React, { useState, useEffect, useCallback } from 'react';
import { Calendar, MapPin, Clock, Heart, Copy, Music, Pause, Play, ArrowDown, Star, Flower, X, ChevronLeft, ChevronRight, Youtube, Video, Home, Users, Image as ImageIcon, MessageSquareHeart, Lock } from 'lucide-react';
import { Language, SectionImages } from '../types';

// --- Helper Components ---

const FlowerDivider = () => (
  <div className="flex justify-center items-center my-8 opacity-80">
    <div className="h-px w-24 bg-gradient-to-r from-transparent to-amber-400"></div>
    <div className="mx-4 text-amber-500 text-2xl animate-pulse">❦</div>
    <div className="h-px w-24 bg-gradient-to-l from-transparent to-amber-400"></div>
  </div>
);

// Premium Gold Floral Ornament SVG
const FloralCorner = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={`w-24 h-24 md:w-32 md:h-32 text-amber-400 absolute pointer-events-none drop-shadow-lg ${className}`} fill="currentColor">
     <path d="M0,0 C20,0 35,5 45,15 C50,20 52,25 55,35 C60,50 50,70 30,80 C20,85 10,88 0,90 L0,0 Z" opacity="0.4" />
     <path d="M0,0 L0,40 C5,35 15,30 25,25 C35,20 50,15 70,10 C80,8 90,5 100,0 L0,0 Z" />
     <circle cx="20" cy="20" r="3" className="animate-pulse" />
     <circle cx="40" cy="10" r="2" />
     <circle cx="10" cy="40" r="2" />
  </svg>
);

const SectionHeader: React.FC<{ title: string; subtitle?: string; light?: boolean }> = ({ title, subtitle, light = false }) => (
  <div className="text-center mb-16 fade-in-up px-4 relative z-10">
    <h2 className={`text-3xl md:text-5xl font-cinzel mb-4 font-bold ${light ? 'text-slate-800' : 'text-amber-400'}`}>{title}</h2>
    <div className="flex justify-center items-center gap-2 mb-4">
        <span className={`h-[1px] w-12 ${light ? 'bg-emerald-900' : 'bg-amber-500'}`}></span>
        <span className={`text-lg ${light ? 'text-emerald-900' : 'text-amber-500'}`}>✦</span>
        <span className={`h-[1px] w-12 ${light ? 'bg-emerald-900' : 'bg-amber-500'}`}></span>
    </div>
    <p className={`mt-4 text-lg font-body italic whitespace-pre-line ${light ? 'text-slate-600' : 'text-emerald-100/80'}`}>{subtitle}</p>
  </div>
);

// --- Hero Section ---

export const Hero: React.FC<{ data: any, images?: string[] }> = ({ data, images }) => {
  const t = data;
  const heroImages = images && images.length > 0 ? images : [
    "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=2070&auto=format&fit=crop"
  ];
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setCurrentImageIndex((p) => (p + 1) % heroImages.length), 6000);
    return () => clearInterval(interval);
  }, [heroImages.length]);

  return (
    <section className="relative min-h-screen w-full overflow-hidden flex items-center justify-center bg-emerald-950 py-20 md:py-0">
      <div className="absolute inset-0 overflow-hidden">
        {heroImages.map((src, index) => (
          <div key={index} className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === currentImageIndex ? 'opacity-60' : 'opacity-0'}`}>
             <img src={src} alt="bg" className="w-full h-full object-cover animate-ken-burns" />
          </div>
        ))}
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/80 via-emerald-950/40 to-emerald-950/90"></div>
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20 mix-blend-overlay"></div>

      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto flex flex-col items-center justify-center h-full pb-20 pt-16 md:pt-0">
        <div className="mb-4 md:mb-6 text-amber-400/60 animate-fade-in-up flex gap-3 text-xs tracking-[0.5em]"><span>✦</span><span>✦</span><span>✦</span></div>
        <p className="text-xs md:text-sm tracking-[0.3em] uppercase font-cinzel text-amber-100/80 mb-2 animate-fade-in-up" style={{animationDelay: '0.2s'}}>{t.prefix}</p>
        <h1 className="text-7xl md:text-9xl lg:text-[10rem] font-script py-2 text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-yellow-100 to-amber-600 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] animate-fade-in-up leading-tight" style={{animationDelay: '0.4s'}}>{t.couple_name}</h1>
        <div className="flex items-center justify-center gap-4 my-4 md:my-6 w-full max-w-xs animate-fade-in-up opacity-80" style={{animationDelay: '0.6s'}}>
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
            <Heart size={20} className="text-amber-400 fill-amber-400 shadow-amber-500/50 shadow-lg" />
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
        </div>
        <div className="flex flex-col md:flex-row justify-center items-center gap-2 md:gap-6 text-lg font-cinzel text-emerald-50 mt-2 animate-fade-in-up" style={{animationDelay: '0.8s'}}>
          <span className="font-bold tracking-widest text-2xl md:text-3xl text-amber-100">{t.date}</span>
        </div>
        <div className="mt-6 md:mt-8 max-w-2xl mx-auto px-4 text-center animate-fade-in-up" style={{animationDelay: '1.0s'}}>
            <div className="w-px h-8 bg-gradient-to-b from-transparent via-amber-500/50 to-transparent mx-auto mb-4"></div>
            <p className="font-cinzel text-amber-300/90 text-sm md:text-base font-bold tracking-widest mb-3 uppercase">{t.invitation_intro}</p>
            <p className="font-body text-emerald-50/90 text-lg md:text-xl leading-relaxed drop-shadow-sm italic">{t.invitation_body}</p>
        </div>
      </div>
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 animate-bounce text-amber-200/50 flex flex-col items-center gap-2 z-20">
         <span className="text-[10px] uppercase tracking-[0.2em] font-cinzel">Scroll Down</span>
         <ArrowDown className="w-5 h-5 text-amber-400" />
      </div>
    </section>
  );
};

// --- Quote Section ---

export const Quote: React.FC<{ data: any }> = ({ data }) => {
  const t = data;
  return (
    <section className="py-48 px-6 bg-emerald-950 relative overflow-hidden border-t border-amber-500/20">
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -right-40 -top-40 w-[500px] h-[500px] md:w-[800px] md:h-[800px] opacity-[0.03] animate-spin-slower">
             <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="fill-amber-200">
                <path d="M42.7,-62.9C50.9,-52.8,50.1,-34.4,51.7,-19.2C53.4,-4,57.4,8,54.8,19.1C52.2,30.1,43,40.3,32.6,48.6C22.1,56.9,10.4,63.4,-2.8,67.2C-16,71.1,-30.7,72.3,-40.2,63.4C-49.7,54.5,-54,35.5,-56.9,18.1C-59.8,0.7,-61.4,-15.1,-55.1,-27.5C-48.8,-39.9,-34.6,-48.9,-21.3,-56.1C-8,-63.3,4.4,-68.6,17.1,-68.1C29.8,-67.6,42.7,-61.3,42.7,-62.9Z" transform="translate(100 100) scale(1.1)" />
                <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
             </svg>
        </div>
    </div>
    <div className="max-w-4xl mx-auto text-center relative z-10">
      <div className="mb-6 fade-in-up">
         <h2 className="text-8xl md:text-9xl font-script text-transparent bg-clip-text bg-gradient-to-b from-amber-200 to-amber-600 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)]">{t.initials}</h2>
      </div>
      <div className="mb-12 fade-in-up" style={{animationDelay: '0.2s'}}>
         <p className="text-sm md:text-base font-cinzel font-bold tracking-[0.4em] text-emerald-100 uppercase flex items-center justify-center gap-4">
            <span className="h-px w-8 bg-amber-500/50"></span>{t.tagline}<span className="h-px w-8 bg-amber-500/50"></span>
         </p>
      </div>
      <div className="space-y-10 fade-in-up" style={{animationDelay: '0.4s'}}>
        <div className="relative inline-block">
          <div className="text-amber-500 p-5 border border-amber-500/30 rounded-full bg-emerald-900/40 backdrop-blur-sm animate-heartbeat shadow-[0_0_30px_rgba(245,158,11,0.2)]"><Heart className="w-10 h-10 mx-auto fill-current" /></div>
        </div>
        <div className="relative">
            <span className="absolute -top-6 -left-4 text-6xl font-serif text-amber-500/20">“</span>
            <p className="text-xl md:text-3xl font-body leading-loose text-emerald-50 italic tracking-wide drop-shadow-lg px-4 md:px-12">{t.text}</p>
            <span className="absolute -bottom-10 -right-4 text-6xl font-serif text-amber-500/20">”</span>
        </div>
        <div className="flex items-center justify-center gap-4 opacity-70">
          <div className="h-px w-16 bg-gradient-to-r from-transparent to-amber-500"></div>
          <p className="font-cinzel font-bold text-amber-400 text-lg tracking-[0.3em] uppercase">{t.source}</p>
          <div className="h-px w-16 bg-gradient-to-l from-transparent to-amber-500"></div>
        </div>
      </div>
    </div>
  </section>
  );
};

// --- Love Story Section ---

export const LoveStory: React.FC<{ data: any }> = ({ data }) => {
    const t = data;
    return (
      <section className="py-24 bg-emerald-950 relative overflow-hidden">
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
         <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-px h-32 bg-gradient-to-b from-amber-500/0 via-amber-500/50 to-amber-500/0"></div>
         <div className="container mx-auto px-4 relative z-10 max-w-4xl">
            <SectionHeader title={t.title} subtitle={t.subtitle} />
            <div className="relative mt-16">
               <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-amber-500/20 transform md:-translate-x-1/2"></div>
               <div className="space-y-12 md:space-y-24">
                  {t.milestones.map((story: any, index: number) => (
                    <div key={index} className={`flex flex-col md:flex-row gap-8 md:gap-0 relative items-start md:items-center fade-in-up group ${index % 2 !== 0 ? 'md:flex-row-reverse' : ''}`}>
                        <div className="absolute left-4 md:left-1/2 transform -translate-x-[18px] md:-translate-x-1/2 bg-emerald-950 border-2 border-amber-500 text-amber-400 w-10 h-10 rounded-full flex items-center justify-center z-20 shadow-[0_0_15px_rgba(245,158,11,0.4)] group-hover:scale-110 transition-transform duration-300"><Heart size={14} className="fill-current" /></div>
                        <div className={`pl-12 md:pl-0 md:w-1/2 ${index % 2 !== 0 ? 'md:pl-16 text-left' : 'md:pr-16 md:text-right'}`}>
                           <div className="bg-emerald-900/30 border border-amber-500/10 p-6 rounded-xl hover:bg-emerald-900/50 hover:border-amber-500/30 hover:shadow-[0_0_20px_rgba(245,158,11,0.1)] transition-all duration-300 backdrop-blur-sm">
                              <span className="text-amber-500 font-cinzel font-bold text-4xl opacity-20 absolute top-2 right-4">{story.year}</span>
                              <h3 className="text-2xl font-script text-amber-200 mb-2">{story.title}</h3>
                              <p className="text-sm font-cinzel text-amber-500/80 mb-3 tracking-widest uppercase font-bold">{story.year}</p>
                              <p className="text-slate-300 font-body text-lg leading-relaxed italic">{story.desc}</p>
                           </div>
                        </div>
                        <div className="hidden md:block md:w-1/2"></div>
                    </div>
                  ))}
               </div>
               <div className="flex justify-center mt-12">
                   <div className="w-3 h-3 bg-amber-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.8)]"></div>
               </div>
            </div>
         </div>
      </section>
    );
};

// --- Couple Section ---

export const Couple: React.FC<{ data: any, brideImage?: string, groomImage?: string }> = ({ data, brideImage, groomImage }) => {
  const t = data;
  return (
    <section className="py-24 bg-slate-50 overflow-hidden relative">
      <SectionHeader title={t.title} subtitle={t.subtitle} light />
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-center items-center gap-16 relative">
          <div className="text-center group fade-in-up w-full md:w-1/3 relative">
            <div className="relative w-full aspect-[3/4] mx-auto mb-8 rounded-t-[10rem] rounded-b-xl overflow-hidden border-4 border-emerald-900/10 p-2 shadow-2xl bg-white">
               <div className="absolute inset-0 border border-amber-500/30 m-4 rounded-t-[9rem] rounded-b-lg z-20 pointer-events-none"></div>
               <img src={brideImage || "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=1000&auto=format&fit=crop"} alt="Bride" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
            </div>
            <h3 className="text-5xl font-script text-emerald-900 mb-3">{t.bride_name}</h3>
            <p className="font-cinzel text-sm text-amber-600 font-bold mb-4 tracking-widest uppercase">{t.bride_title}</p>
            <div className="h-px w-12 bg-emerald-900/20 mx-auto mb-4"></div>
            <p className="text-slate-600 font-body text-lg leading-relaxed">{t.daughter_of}<br/><span className="font-bold text-emerald-800">{t.bride_father}</span><br/>&<br/><span className="font-bold text-emerald-800">{t.bride_mother}</span></p>
          </div>
          <div className="font-script text-7xl text-amber-500/50 hidden md:block absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">&</div>
          <div className="text-center group fade-in-up w-full md:w-1/3 relative" style={{animationDelay: '0.2s'}}>
             <div className="relative w-full aspect-[3/4] mx-auto mb-8 rounded-t-[10rem] rounded-b-xl overflow-hidden border-4 border-emerald-900/10 p-2 shadow-2xl bg-white">
               <div className="absolute inset-0 border border-amber-500/30 m-4 rounded-t-[9rem] rounded-b-lg z-20 pointer-events-none"></div>
               <img src={groomImage || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop"} alt="Groom" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
            </div>
            <h3 className="text-5xl font-script text-emerald-900 mb-3">{t.groom_name}</h3>
            <p className="font-cinzel text-sm text-amber-600 font-bold mb-4 tracking-widest uppercase">{t.groom_title}</p>
            <div className="h-px w-12 bg-emerald-900/20 mx-auto mb-4"></div>
            <p className="text-slate-600 font-body text-lg leading-relaxed">{t.son_of}<br/><span className="font-bold text-emerald-800">{t.groom_father}</span><br/>&<br/><span className="font-bold text-emerald-800">{t.groom_mother}</span></p>
          </div>
        </div>
      </div>
    </section>
  );
};

// --- Countdown Section ---

export const Countdown: React.FC<{ data: any, bgImage?: string }> = ({ data, bgImage }) => {
  const t = data;
  const targetDate = new Date("2025-12-20T08:00:00");
  const [timeLeft, setTimeLeft] = useState({days: 0, hours: 0, minutes: 0, seconds: 0});
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const difference = targetDate.getTime() - now.getTime();
      if (difference > 0) {
        setTimeLeft({
            days: Math.floor(difference / (1000 * 60 * 60 * 24)),
            hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
            minutes: Math.floor((difference / 1000 / 60) % 60),
            seconds: Math.floor((difference / 1000) % 60)
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  const calendarUrl = "https://www.google.com/calendar/render?action=TEMPLATE&text=The+Wedding+of+Yuni+%26+Hari&dates=20251220T080000/20251220T140000&details=Kami+mengundang+Anda+untuk+menghadiri+pernikahan+kami&location=GBI+PRJ+-+MGK+Kemayoran";

  return (
    <section className="pt-0 pb-32 bg-emerald-950 relative overflow-hidden flex flex-col items-center justify-center text-center">
      <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-full max-w-2xl aspect-[4/3] bg-white/5 blur-[100px] rounded-full pointer-events-none z-0"></div>
      <div className="relative w-full max-w-lg mx-auto mb-8 z-10 animate-fade-in-up -mt-20 md:-mt-10 px-4">
         <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-radial-gradient from-white/10 to-transparent blur-3xl opacity-50"></div>
         <div className="relative w-full aspect-[4/3] md:aspect-square overflow-hidden flex items-end justify-center rounded-t-full border-x-2 border-t-2 border-amber-500/20 shadow-2xl bg-emerald-900">
            <img src={bgImage || "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=1000&auto=format&fit=crop"} alt="Count" className="w-full h-full object-cover opacity-90 transition-transform duration-1000 hover:scale-105" />
            <div className="absolute bottom-0 left-0 right-0 h-3/4 bg-gradient-to-t from-emerald-950 via-emerald-950/80 to-transparent w-full"></div>
         </div>
      </div>
      <div className="container mx-auto px-4 relative z-10">
        <h2 className="text-2xl md:text-3xl font-cinzel text-amber-200/90 mb-8 drop-shadow-md tracking-[0.2em] animate-fade-in-up uppercase">{t.title}</h2>
        <div className="flex flex-wrap justify-center gap-3 md:gap-6 mb-12 animate-fade-in-up" style={{animationDelay: '0.2s'}}>
           {[{ val: timeLeft.days, label: t.days }, { val: timeLeft.hours, label: t.hours }, { val: timeLeft.minutes, label: t.minutes }, { val: timeLeft.seconds, label: t.seconds }].map((item, idx) => (
             <div key={idx} className="flex flex-col items-center">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-emerald-900 rounded-lg flex items-center justify-center border border-amber-500/30 shadow-xl mb-2 relative overflow-hidden group">
                   <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 to-transparent opacity-50"></div>
                   <span className="relative z-10 text-xl md:text-3xl font-cinzel font-bold text-amber-100 group-hover:scale-110 transition-transform">{item.val}</span>
                </div>
                <span className="text-amber-500/70 font-cinzel text-[10px] md:text-xs tracking-widest uppercase">{item.label}</span>
             </div>
           ))}
        </div>
        <a href={calendarUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white px-8 py-3 rounded-full font-cinzel font-bold tracking-widest hover:brightness-110 hover:scale-105 transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] animate-fade-in-up text-sm md:text-base border border-amber-300/30" style={{animationDelay: '0.4s'}}><Calendar size={18} />{t.save_date}</a>
      </div>
    </section>
  );
};

// --- Event Section ---

export const EventDetails: React.FC<{ data: any, akadBg?: string, recepBg?: string }> = ({ data, akadBg, recepBg }) => {
  const t = data;
  const [mapUrl, setMapUrl] = useState<string | null>(null);

  return (
    <section className="py-24 bg-emerald-950 text-slate-100 relative overflow-hidden">
       <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
       <div className="relative z-10 -mt-16 mb-12"><FlowerDivider /></div>
       <div className="absolute inset-0 pointer-events-none z-0 max-w-6xl mx-auto">
          <FloralCorner className="top-0 left-0" /><FloralCorner className="top-0 right-0 transform scale-x-[-1]" />
          <FloralCorner className="bottom-0 left-0 transform scale-y-[-1]" /><FloralCorner className="bottom-0 right-0 transform rotate-180" />
       </div>
       <div className="container mx-auto px-4 relative z-10">
         <SectionHeader title={t.title} subtitle={t.subtitle} />
         <div className="flex flex-col lg:flex-row justify-center gap-8 max-w-5xl mx-auto">
           {/* Akad */}
           <div className="group relative rounded-xl text-center hover:shadow-[0_0_30px_rgba(245,158,11,0.6)] transition-all duration-500 flex-1 overflow-hidden border border-amber-500/20 hover:border-amber-500/60">
             <img src={akadBg || "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=1000&auto=format&fit=crop"} alt="Akad" className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
             <div className="absolute inset-0 bg-emerald-950/80 group-hover:bg-emerald-950/70 transition-colors duration-500"></div>
             <div className="relative z-10 p-10 pt-16">
                <h3 className="text-3xl font-body font-bold uppercase tracking-widest text-amber-400 mb-2">{t.akad_title}</h3>
                <div className="h-px w-16 bg-amber-500/30 mx-auto mb-6"></div>
                <div className="space-y-6 font-body text-2xl text-slate-200">
                    <div className="flex flex-col items-center gap-2"><Calendar className="w-6 h-6 text-amber-500 mb-1" /><span className="font-bold">{t.date}</span></div>
                    <div className="flex flex-col items-center gap-2"><Clock className="w-6 h-6 text-amber-500 mb-1" /><span>{t.akad_time}</span></div>
                    <a href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=The+Wedding+of+Yuni+%26+Hari+(Pemberkatan)&dates=20251220T110000/20251220T130000&details=Pemberkatan+Nikah&location=GBI+PRJ+-+MGK+Kemayoran" target="_blank" rel="noopener noreferrer" className="inline-block mt-2 mb-2 px-8 py-3 border border-amber-500/50 text-amber-400 rounded-full transition-all text-sm font-cinzel tracking-wider bg-emerald-950/50 hover:bg-amber-500 hover:text-emerald-950 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] backdrop-blur-sm">{t.btn_save_date}</a>
                    <div className="flex flex-col items-center gap-2"><MapPin className="w-6 h-6 text-amber-500 mb-1" /><span className="font-bold text-lg text-amber-300">{t.akad_location}</span><p className="text-base text-amber-300 px-4">{t.akad_address}</p></div>
                </div>
                <button onClick={() => setMapUrl(t.akad_map_link)} className="inline-block mt-8 px-8 py-3 border border-amber-500/50 text-amber-400 rounded-full transition-all text-sm font-cinzel tracking-wider bg-emerald-950/50 hover:bg-amber-500 hover:text-emerald-950 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] backdrop-blur-sm">{t.btn_map}</button>
             </div>
           </div>
           {/* Resepsi */}
           <div className="group relative rounded-xl text-center hover:shadow-[0_0_30px_rgba(245,158,11,0.6)] transition-all duration-500 flex-1 mt-8 lg:mt-0 overflow-hidden border border-amber-500/20 hover:border-amber-500/60">
             <img src={recepBg || "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1000&auto=format&fit=crop"} alt="Resepsi" className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
             <div className="absolute inset-0 bg-emerald-950/80 group-hover:bg-emerald-950/70 transition-colors duration-500"></div>
             <div className="relative z-10 p-10 pt-16">
                <h3 className="text-3xl font-body font-bold uppercase tracking-widest text-amber-400 mb-2">{t.recep_title}</h3>
                <div className="h-px w-16 bg-amber-500/30 mx-auto mb-6"></div>
                <div className="space-y-6 font-body text-2xl text-slate-200">
                    <div className="flex flex-col items-center gap-2"><Calendar className="w-6 h-6 text-amber-500 mb-1" /><span className="font-bold">{t.date}</span></div>
                    <div className="flex flex-col items-center gap-2"><Clock className="w-6 h-6 text-amber-500 mb-1" /><span>{t.recep_time}</span></div>
                    <a href="https://calendar.google.com/calendar/render?action=TEMPLATE&text=The+Wedding+of+Yuni+%26+Hari+(Resepsi)&dates=20251220T170000/20251220T210000&details=Resepsi+Pernikahan&location=Restoran+Angke" target="_blank" rel="noopener noreferrer" className="inline-block mt-2 mb-2 px-8 py-3 border border-amber-500/50 text-amber-400 rounded-full transition-all text-sm font-cinzel tracking-wider bg-emerald-950/50 hover:bg-amber-500 hover:text-emerald-950 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] backdrop-blur-sm">{t.btn_save_date}</a>
                    <div className="flex flex-col items-center gap-2"><MapPin className="w-6 h-6 text-amber-500 mb-1" /><span className="font-bold text-lg text-amber-300">{t.recep_location}</span><p className="text-base text-amber-300 px-4">{t.recep_address}</p></div>
                </div>
                <button onClick={() => setMapUrl(t.recep_map_link)} className="inline-block mt-8 px-8 py-3 border border-amber-500/50 text-amber-400 rounded-full transition-all text-sm font-cinzel tracking-wider bg-emerald-950/50 hover:bg-amber-500 hover:text-emerald-950 hover:shadow-[0_0_20px_rgba(245,158,11,0.4)] backdrop-blur-sm">{t.btn_map}</button>
             </div>
           </div>
         </div>
         {mapUrl && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setMapUrl(null)}>
                <div className="bg-white p-2 rounded-lg w-full max-w-4xl h-[60vh] relative animate-fade-in-up" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setMapUrl(null)} className="absolute -top-4 -right-4 bg-red-500 text-white rounded-full p-2 shadow-lg hover:bg-red-600 transition"><X size={20} /></button>
                    <iframe src={mapUrl} width="100%" height="100%" style={{border:0}} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
                </div>
            </div>
         )}
       </div>
    </section>
  );
};

// --- Gallery Section ---

export const Gallery: React.FC<{ data: any, images?: string[] }> = ({ data, images }) => {
  const t = data;
  const defaultPhotos = [
    "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=800&auto=format&fit=crop", 
    "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1511285560982-1351cdeb9821?q=80&w=800&auto=format&fit=crop"
  ];
  const photos = images && images.length > 0 ? images : defaultPhotos;
  const [selectedImageIndex, setSelectedImageIndex] = useState<number | null>(null);

  const handleNext = (e: React.MouseEvent) => { e.stopPropagation(); if (selectedImageIndex !== null) setSelectedImageIndex((selectedImageIndex + 1) % photos.length); };
  const handlePrev = (e: React.MouseEvent) => { e.stopPropagation(); if (selectedImageIndex !== null) setSelectedImageIndex((selectedImageIndex - 1 + photos.length) % photos.length); };
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (selectedImageIndex === null) return;
    if (e.key === 'ArrowRight') setSelectedImageIndex((selectedImageIndex + 1) % photos.length);
    if (e.key === 'ArrowLeft') setSelectedImageIndex((selectedImageIndex - 1 + photos.length) % photos.length);
    if (e.key === 'Escape') setSelectedImageIndex(null);
  }, [selectedImageIndex, photos.length]);

  useEffect(() => {
    if (selectedImageIndex !== null) { window.addEventListener('keydown', handleKeyDown); return () => window.removeEventListener('keydown', handleKeyDown); }
  }, [selectedImageIndex, handleKeyDown]);

  return (
    <section className="py-24 bg-emerald-950 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
      <div className="container mx-auto px-4 relative z-10 mb-12"><SectionHeader title={t.title} subtitle={t.subtitle} /></div>
      <div className="relative w-full overflow-hidden group pb-8">
        <div className="absolute left-0 top-0 bottom-0 w-8 md:w-32 bg-gradient-to-r from-emerald-950 to-transparent z-10 pointer-events-none"></div>
        <div className="absolute right-0 top-0 bottom-0 w-8 md:w-32 bg-gradient-to-l from-emerald-950 to-transparent z-10 pointer-events-none"></div>
        <div className="flex gap-6 animate-[scroll_40s_linear_infinite] group-hover:[animation-play-state:paused] w-max px-6">
           {[...photos, ...photos].map((src, idx) => (
              <div key={idx} className="relative w-[250px] h-[350px] md:w-[300px] md:h-[400px] flex-shrink-0 rounded-lg overflow-hidden cursor-pointer border-2 border-emerald-900/50 transition-all duration-500 transform hover:scale-105 hover:border-amber-400 hover:shadow-[0_0_20px_rgba(245,158,11,0.6)] grayscale hover:grayscale-0" onClick={() => setSelectedImageIndex(idx % photos.length)}>
                 <img src={src} alt="Gallery" className="w-full h-full object-cover" loading="lazy" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4"><span className="text-amber-200 font-cinzel text-sm tracking-widest uppercase">View Photo</span></div>
              </div>
           ))}
        </div>
      </div>
      {selectedImageIndex !== null && (
        <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setSelectedImageIndex(null)}>
           <button className="absolute top-6 right-6 text-white/50 hover:text-white hover:rotate-90 transition-all duration-300 z-50" onClick={() => setSelectedImageIndex(null)}><X size={40} /></button>
           <div className="relative max-w-5xl w-full max-h-[85vh] flex items-center justify-center" onClick={e => e.stopPropagation()}>
              <img src={photos[selectedImageIndex]} alt="Full Size" className="max-w-full max-h-[85vh] object-contain rounded shadow-2xl border border-amber-500/20" />
              <button onClick={handlePrev} className="absolute -left-4 md:-left-16 bg-white/10 hover:bg-amber-500 text-white p-3 rounded-full transition-all backdrop-blur-sm"><ChevronLeft size={32} /></button>
              <button onClick={handleNext} className="absolute -right-4 md:-right-16 bg-white/10 hover:bg-amber-500 text-white p-3 rounded-full transition-all backdrop-blur-sm"><ChevronRight size={32} /></button>
              <div className="absolute -bottom-10 text-white/50 font-cinzel text-sm tracking-widest">{selectedImageIndex + 1} / {photos.length}</div>
           </div>
        </div>
      )}
       <style>{`@keyframes scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }`}</style>
    </section>
  );
};

// --- Live Streaming Section ---

export const LiveStreaming: React.FC<{ data: any, bgImage?: string }> = ({ data, bgImage }) => {
  const t = data;
  const youtubeChannelUrl = t.youtube_link || "https://www.youtube.com/watch?v=X7P8P_NGnkI";

  return (
    <section className="py-24 bg-slate-50 relative border-t border-emerald-900/10" style={bgImage ? { backgroundImage: `url(${bgImage})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}}>
      {bgImage && <div className="absolute inset-0 bg-slate-50/90 backdrop-blur-sm"></div>}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent"></div>
      <div className="container mx-auto px-4 max-w-4xl text-center relative z-10">
        <SectionHeader title={t.title} subtitle={t.subtitle} light />
        <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-double border-amber-500/30 group cursor-pointer mx-auto max-w-3xl">
            <div className="absolute inset-0 bg-emerald-950 flex flex-col items-center justify-center text-amber-400">
                <div className="w-20 h-20 rounded-full bg-amber-500/10 flex items-center justify-center mb-4 animate-pulse"><Video size={40} /></div>
                <p className="font-cinzel font-bold text-xl mb-2 tracking-widest uppercase">Live Stream Offline</p>
                <p className="font-body italic text-slate-400 mb-6 px-4">{t.disclaimer}</p>
                <a href={youtubeChannelUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-[#FF0000] text-white px-6 py-2 rounded-full font-bold hover:bg-red-700 transition-colors shadow-lg hover:scale-105 transform duration-300"><Youtube size={20} />{t.btn_youtube}</a>
            </div>
        </div>
      </div>
    </section>
  );
};

// --- Gift Section ---

export const Gift: React.FC<{ data: any, bgImage?: string }> = ({ data, bgImage }) => {
  const t = data;
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  
  // Use dynamic data from translations
  const accounts = [
      { name: t.bank1_name || "BCA", number: t.bank1_number || "1234567890", holder: t.bank1_holder || "Yuni" }, 
      { name: t.bank2_name || "Mandiri", number: t.bank2_number || "0987654321", holder: t.bank2_holder || "Hari" }
  ];

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <section className="py-24 bg-emerald-950 relative overflow-hidden text-center">
      {bgImage ? (
         <>
            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${bgImage})` }}></div>
            <div className="absolute inset-0 bg-emerald-950/80 backdrop-blur-sm"></div>
         </>
      ) : (
         <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
      )}
      <div className="container mx-auto px-4 max-w-2xl relative z-10">
         <div className="mb-12"><FlowerDivider /><h2 className="text-4xl font-cinzel text-amber-400 mb-6">{t.title}</h2><p className="text-slate-300 font-body text-lg italic">{t.subtitle}</p></div>
         <div className="space-y-6">
            {accounts.map((acc, idx) => (
              <div key={idx} className="bg-white/5 border border-amber-500/20 rounded-xl p-6 backdrop-blur-sm hover:border-amber-500/50 transition-colors flex flex-col items-center">
                 <div className="font-cinzel font-bold text-xl text-white mb-1">{acc.name}</div>
                 <div className="font-mono text-2xl text-amber-400 tracking-wider mb-1">{acc.number}</div>
                 <div className="text-sm text-slate-400 mb-4 font-body uppercase tracking-widest">a.n {acc.holder}</div>
                 <button onClick={() => handleCopy(acc.number, idx)} className="flex items-center gap-2 text-xs uppercase tracking-widest border border-amber-500/40 px-4 py-2 rounded-full text-amber-200 hover:bg-amber-500 hover:text-emerald-950 transition-all">{copiedIndex === idx ? (<><span>✓</span> {t.copied}</>) : (<><Copy size={14} /> {t.copy}</>)}</button>
              </div>
            ))}
         </div>
      </div>
    </section>
  );
};

// --- Footer ---

export const Footer: React.FC<{ data: any, onAdminClick: () => void }> = ({ data, onAdminClick }) => {
  const t = data;
  const [clickCount, setClickCount] = useState(0);
  const handleLockClick = () => {
      const newCount = clickCount + 1;
      setClickCount(newCount);
      if (newCount >= 1) { onAdminClick(); setClickCount(0); }
  };

  return (
    <footer className="bg-emerald-950 pt-20 pb-10 border-t border-amber-500/20 text-center relative overflow-hidden">
       <div className="absolute bottom-0 left-0 right-0 select-none pointer-events-none overflow-hidden flex justify-center opacity-[0.03]"><h1 className="font-script text-[15rem] text-amber-200 whitespace-nowrap leading-none">{t.couple_name}</h1></div>
       <div className="container mx-auto px-6 relative z-10">
          <h2 className="font-script text-5xl text-amber-400 mb-8">{t.couple_name}</h2>
          <p className="text-emerald-100/80 font-body text-lg italic max-w-md mx-auto mb-12 leading-relaxed">{t.thank_you}</p>
          <div className="flex justify-center gap-4 mb-8 opacity-60"><div className="w-2 h-2 rounded-full bg-amber-500"></div><div className="w-2 h-2 rounded-full bg-amber-500"></div><div className="w-2 h-2 rounded-full bg-amber-500"></div></div>
          <div className="flex justify-center items-center gap-2 mt-8">
             <p className="text-xs font-cinzel text-emerald-700 uppercase tracking-[0.2em]">{t.copyright}</p>
             <button onClick={handleLockClick} className="opacity-40 hover:opacity-100 transition-opacity p-2 text-amber-500" aria-label="Admin Access"><Lock size={14} /></button>
          </div>
       </div>
    </footer>
  );
};

// --- Music Player & Bottom Nav (Unchanged from original logic, just condensed for export) ---
export const MusicPlayer: React.FC<{ isPlaying: boolean; toggle: () => void }> = ({ isPlaying, toggle }) => {
  return (
    <button onClick={toggle} className="fixed bottom-24 left-6 z-50 w-12 h-12 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-500 text-amber-400 flex items-center justify-center hover:bg-amber-500 hover:text-emerald-900 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] group">
       {isPlaying ? (<div className="relative"><Pause size={20} className="relative z-10" /><span className="absolute inset-0 animate-ping opacity-75 bg-amber-400 rounded-full -z-10"></span></div>) : (<div className="pl-1"><Play size={20} /></div>)}
       <span className="absolute left-14 bg-emerald-950 text-amber-200 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-amber-500/20 pointer-events-none">{isPlaying ? 'Pause Music' : 'Play Music'}</span>
    </button>
  );
};

export const BottomNav: React.FC<{ lang: Language }> = ({ lang }) => {
  const [activeSection, setActiveSection] = useState('home');
  const menuItems = [
    { id: 'home', icon: Home, label: lang === 'id' ? 'Home' : 'Home' },
    { id: 'couple', icon: Users, label: lang === 'id' ? 'Mempelai' : 'Couple' },
    { id: 'event', icon: Calendar, label: lang === 'id' ? 'Acara' : 'Event' },
    { id: 'gallery', icon: ImageIcon, label: lang === 'id' ? 'Galeri' : 'Gallery' },
    { id: 'rsvp', icon: MessageSquareHeart, label: lang === 'id' ? 'Ucapan' : 'Wishes' },
  ];
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 300;
      for (const item of menuItems) {
        const section = document.getElementById(item.id);
        if (section && scrollPosition >= section.offsetTop && scrollPosition < section.offsetTop + section.offsetHeight) setActiveSection(item.id);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [menuItems]);
  const scrollToSection = (id: string) => { const section = document.getElementById(id); if (section) { window.scrollTo({ top: section.offsetTop - 50, behavior: 'smooth' }); setActiveSection(id); } };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[100] bg-emerald-50/90 backdrop-blur-lg border-t border-amber-500/20 shadow-[0_-5px_20px_rgba(0,0,0,0.1)] pb-safe pt-2 px-2 md:px-0">
      <ul className="flex justify-around items-center max-w-xl mx-auto h-16 md:h-20">
        {menuItems.map((item) => (
            <li key={item.id} className="flex-1">
              <button onClick={() => scrollToSection(item.id)} className={`w-full flex flex-col items-center justify-center transition-all duration-300 group ${activeSection === item.id ? 'translate-y-[-4px]' : ''}`}>
                <div className={`p-2 rounded-full transition-all duration-300 mb-1 ${activeSection === item.id ? 'bg-gradient-to-br from-amber-400 to-amber-600 text-white shadow-lg shadow-amber-500/40' : 'text-emerald-900/60 group-hover:text-emerald-900 group-hover:bg-emerald-100/50'}`}><item.icon size={20} strokeWidth={activeSection === item.id ? 2.5 : 1.5} /></div>
                <span className={`text-[10px] md:text-xs font-cinzel font-bold tracking-wider uppercase transition-colors duration-300 ${activeSection === item.id ? 'text-amber-600' : 'text-emerald-900/50'}`}>{item.label}</span>
              </button>
            </li>
        ))}
      </ul>
    </nav>
  );
};
