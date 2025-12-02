

import React, { useState } from 'react';
import { Language } from '../types';

interface OpeningProps {
  guestName: string;
  onOpen: () => void;
  lang: Language;
  data: any;
}

// Declare confetti for TypeScript since it's loaded via CDN
declare global {
  interface Window {
    confetti: any;
  }
}

export const Opening: React.FC<OpeningProps> = ({ guestName, onOpen, lang, data }) => {
  const t = data;
  const [isOpening, setIsOpening] = useState(false);

  const handleOpenClick = () => {
    setIsOpening(true);

    // 1. Trigger Confetti (Rose Gold Theme)
    const duration = 3000;
    const end = Date.now() + duration;

    // Rose Gold Hex: #B76E79, Gold: #FFD700, White: #FFFFFF
    const colors = ['#B76E79', '#E6C200', '#FFFFFF'];

    (function frame() {
      window.confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: colors
      });
      window.confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());

    // 2. Delay actual prop call to let animation play
    setTimeout(() => {
      onOpen();
    }, 2200);
  };

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden transition-opacity duration-1000 ${isOpening ? 'pointer-events-none' : ''}`}>
      
      {/* Background Backdrop */}
      <div className="absolute inset-0 bg-emerald-950 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-100"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/90 via-emerald-900/90 to-black/90"></div>

      {/* --- MOBILE LAYOUT: TOP INFORMATION (Hidden on Desktop) --- */}
      <div className={`md:hidden absolute top-[8%] left-0 right-0 z-50 flex flex-col items-center justify-center text-center space-y-2 transition-all duration-700 ${isOpening ? 'opacity-0 -translate-y-10' : 'opacity-100 translate-y-0'}`}>
            <p className="uppercase tracking-[0.2em] text-[10px] font-cinzel text-amber-200/90 font-medium drop-shadow-md px-4">
                {t.prefix}
            </p>
            <h1 className="font-script text-6xl text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-yellow-200 to-amber-500 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] py-1">
                {t.couple_name}
            </h1>
            <p className="uppercase tracking-[0.2em] text-[10px] font-cinzel text-amber-200/90 font-medium drop-shadow-md">
                {t.date}
            </p>
      </div>

      {/* --- MOBILE LAYOUT: BOTTOM GUEST INFO (Hidden on Desktop) --- */}
      <div className={`md:hidden absolute bottom-[12%] left-0 right-0 z-50 px-6 transition-all duration-700 ${isOpening ? 'opacity-0 translate-y-10' : 'opacity-100 translate-y-0'}`}>
          <div className="bg-slate-50/95 backdrop-blur-sm px-6 py-4 rounded shadow-lg border border-amber-200/50 text-center max-w-sm mx-auto">
             <div className="border border-amber-500/20 p-2">
                <p className="text-emerald-800/70 font-sans text-[10px] uppercase tracking-widest mb-1">{t.to}</p>
                <h2 className="text-xl font-cinzel font-bold text-emerald-950 truncate">
                    {guestName}
                </h2>
                <p className="text-xs text-slate-400 mt-1 font-serif italic">{t.guest_prefix}</p>
            </div>
          </div>
      </div>

      {/* ENVELOPE CONTAINER */}
      <div className={`relative w-[90%] md:w-[85%] max-w-3xl aspect-[3/2] perspective-1000 transition-transform duration-1000 ${isOpening ? 'translate-y-[100vh] opacity-0' : 'translate-y-0'}`}>
        
        {/* Envelope Body (Back Layer) */}
        <div className="absolute inset-0 bg-emerald-900 rounded-xl shadow-2xl border border-amber-500/20"></div>

        {/* INVITATION CARD (Inside) */}
        <div className={`absolute top-2 left-2 right-2 bottom-4 bg-slate-50 rounded-lg shadow-md flex flex-col items-center justify-center text-center p-6 transition-transform duration-[1.5s] ease-in-out z-10 ${isOpening ? '-translate-y-[55%]' : 'translate-y-0'}`}>
            <div className="border-double border-4 border-amber-600/30 h-full w-full p-4 md:p-8 flex flex-col items-center justify-center relative overflow-hidden">
                {/* Watermark Background */}
                <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                    <span className="font-script text-9xl text-emerald-900">Y&H</span>
                </div>
            </div>
        </div>

        {/* --- DESKTOP LAYOUT: TOP TEXT OVERLAY (Hidden on Mobile) --- */}
        <div className={`hidden md:flex absolute top-[4%] left-0 right-0 z-50 flex-col items-center justify-center text-center space-y-4 transition-all duration-700 ${isOpening ? 'opacity-0 -translate-y-10' : 'opacity-100 translate-y-0'}`}>
            {/* Prefix */}
            <p className="uppercase tracking-[0.2em] text-xs font-cinzel text-amber-200/90 font-medium drop-shadow-md px-4">
                {t.prefix}
            </p>
            
            {/* Names (Yuni & Hari) */}
            <h1 className="font-script text-8xl text-transparent bg-clip-text bg-gradient-to-b from-amber-200 via-yellow-200 to-amber-500 drop-shadow-[0_4px_4px_rgba(0,0,0,0.5)] py-2">
                {t.couple_name}
            </h1>
            
            {/* Date */}
            <p className="uppercase tracking-[0.2em] text-xs font-cinzel text-amber-200/90 font-medium drop-shadow-md">
                {t.date}
            </p>
        </div>

        {/* Envelope Bottom Pocket (Front Layer) */}
        <div className="absolute bottom-0 left-0 right-0 h-[55%] bg-emerald-800 rounded-b-xl z-20 border-t border-amber-500/10 shadow-inner" 
             style={{ clipPath: 'polygon(0 0, 50% 30%, 100% 0, 100% 100%, 0 100%)' }}>
             
             {/* Texture/Gradient for depth */}
             <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none"></div>
             
             {/* --- DESKTOP LAYOUT: LABEL BOX FOR GUEST NAME (Hidden on Mobile) --- */}
             <div className="hidden md:block absolute bottom-8 left-1/2 transform -translate-x-1/2 w-1/2 bg-slate-50/95 backdrop-blur-sm px-6 py-4 rounded shadow-lg border border-amber-200/50 text-center">
                <div className="border border-amber-500/20 p-2">
                    <p className="text-emerald-800/70 font-sans text-[10px] uppercase tracking-widest mb-1">{t.to}</p>
                    <h2 className="text-2xl font-cinzel font-bold text-emerald-950 truncate">
                        {guestName}
                    </h2>
                    <p className="text-xs text-slate-400 mt-1 font-serif italic">{t.guest_prefix}</p>
                </div>
             </div>
        </div>
        
        {/* Envelope Left/Right Flaps (Visual Only) */}
        <div className="absolute inset-0 z-20 pointer-events-none">
            <div className="absolute left-0 bottom-0 top-0 w-1/2 bg-emerald-800/80 rounded-l-xl" 
                 style={{ clipPath: 'polygon(0 0, 0% 100%, 100% 50%)' }}></div>
            <div className="absolute right-0 bottom-0 top-0 w-1/2 bg-emerald-800/80 rounded-r-xl" 
                 style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 50%)' }}></div>
        </div>

        {/* Envelope Top Flap (The Opening Part) */}
        <div className={`absolute top-0 left-0 right-0 h-[55%] bg-emerald-900 z-30 origin-top transition-transform duration-[1.5s] ease-in-out transform-style-3d border-b border-amber-500/20 rounded-t-xl ${isOpening ? 'rotate-x-180 z-0' : 'rotate-x-0'}`}
             style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}>
             <div className="absolute inset-0 bg-gradient-to-b from-emerald-800 to-emerald-950 opacity-50"></div>
        </div>

        {/* WAX SEAL BUTTON & CALL TO ACTION */}
        <div className={`absolute top-[55%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-40 transition-all duration-700 ${isOpening ? 'opacity-0 scale-150' : 'opacity-100 scale-100'}`}>
            <button 
                onClick={handleOpenClick}
                className="relative group flex flex-col items-center justify-center"
                aria-label="Open Invitation"
            >
                {/* Wax Seal Visual */}
                <div className="relative w-24 h-24 md:w-28 md:h-28 flex items-center justify-center mb-4">
                    {/* Glow Effect on Hover */}
                    <div className="absolute inset-0 rounded-full bg-amber-500/0 group-hover:bg-amber-500/30 blur-xl transition-all duration-500"></div>
                    
                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500 via-amber-600 to-amber-800 rounded-full shadow-2xl border-2 border-amber-400/30 flex items-center justify-center group-hover:shadow-[0_0_20px_rgba(245,158,11,0.6)] transition-shadow duration-300">
                        {/* Inner Ring */}
                        <div className="w-20 h-20 md:w-24 md:h-24 border border-amber-300/30 rounded-full flex items-center justify-center bg-amber-600/90 shadow-inner ring-1 ring-black/10">
                             {/* Embossed Text - WHITE color with BLACK SHADOW as requested */}
                            <span className="font-script text-3xl md:text-4xl text-white drop-shadow-md pt-1 pr-1" 
                                  style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.9)' }}>
                                Y&H
                            </span>
                        </div>
                    </div>
                </div>
                
                {/* CTA Button */}
                <div className="relative">
                   <div className="absolute -inset-1 bg-amber-500/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                   <span className="relative block text-amber-100 font-cinzel text-xs tracking-[0.3em] uppercase bg-emerald-950/80 px-5 py-2 rounded-full border border-amber-500/30 backdrop-blur-md shadow-lg group-hover:text-white group-hover:border-amber-400/60 group-hover:shadow-[0_0_15px_rgba(217,119,6,0.5)] transition-all duration-300">
                        {t.button}
                   </span>
                </div>
            </button>
        </div>

      </div>
    </div>
  );
};