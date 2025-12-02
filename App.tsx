import React, { useState, useRef, useEffect } from 'react';
import { Opening } from './components/Opening';
import { Hero, Quote, LoveStory, Couple, Countdown, EventDetails, Gallery, LiveStreaming, Gift, Footer, MusicPlayer, BottomNav } from './components/Sections';
import { RsvpSection } from './components/RsvpSection';
import { AdminDashboard } from './components/AdminDashboard';
import { Language, AppConfig, DEFAULT_CONFIG, GuestWish, ContentConfig, Guest } from './types';
import { subscribeToConfig, subscribeToWishes, subscribeToContent, subscribeToGuests } from './services/firebaseConfig';
import { translations } from './translations';

// Helper to merge default structure with saved data
// This ensures new keys in translations.ts appear even if DB has old data
const mergeContent = (defaultContent: any, savedContent: any) => {
  if (!savedContent) return defaultContent;
  
  // Deep copy default to avoid mutation
  const merged = JSON.parse(JSON.stringify(defaultContent));

  ['id', 'en'].forEach(lang => {
    if (savedContent[lang]) {
       Object.keys(merged[lang]).forEach(section => {
          // If saved data has this section
          if (savedContent[lang][section]) {
             if (section === 'loveStory' && Array.isArray(savedContent[lang][section].milestones)) {
                 // Special case for arrays: use saved data if valid
                 merged[lang][section] = savedContent[lang][section];
             } else {
                 // Standard object merge: Keep default keys (for new fields), overwrite with saved values
                 merged[lang][section] = {
                     ...merged[lang][section],
                     ...savedContent[lang][section]
                 };
             }
          }
       });
    }
  });
  return merged;
};

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [guestName, setGuestName] = useState("Tamu Undangan");
  const [language, setLanguage] = useState<Language>('id');
  const audioRef = useRef<HTMLAudioElement>(null);

  // Admin & Data State
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [appConfig, setAppConfig] = useState<AppConfig>(DEFAULT_CONFIG);
  const [contentConfig, setContentConfig] = useState<ContentConfig>(translations);
  const [wishes, setWishes] = useState<GuestWish[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]); // NEW: Guests state

  useEffect(() => {
    // 1. App Config (Toggles & Images)
    const unsubscribeConfig = subscribeToConfig((newConfig) => {
        // Merge with default to ensure new fields (like sectionImages, musicUrl) exist
        setAppConfig({ 
            ...DEFAULT_CONFIG, 
            ...newConfig,
            sectionImages: { ...DEFAULT_CONFIG.sectionImages, ...(newConfig?.sectionImages || {}) },
            musicUrl: newConfig?.musicUrl || DEFAULT_CONFIG.musicUrl
        });
    });

    // 2. Text Content (Dynamic Translations with Smart Merge)
    const unsubscribeContent = subscribeToContent((newContent) => {
        // Always merge with default translations to ensure new keys exist
        const merged = mergeContent(translations, newContent);
        setContentConfig(merged);
    });

    // 3. Wishes (Admin Stats)
    const unsubscribeWishes = subscribeToWishes((fetchedWishes) => {
        setWishes(fetchedWishes);
    });

    // 4. Guests (Invitation Management) - NEW
    const unsubscribeGuests = subscribeToGuests((fetchedGuests) => {
        setGuests(fetchedGuests);
    });

    const params = new URLSearchParams(window.location.search);
    const to = params.get('to');
    if (to) setGuestName(to);

    // Check for admin mode shortcut
    if (params.get('mode') === 'admin') {
      setIsAdminOpen(true);
    }

    return () => {
        unsubscribeConfig();
        unsubscribeContent();
        unsubscribeWishes();
        unsubscribeGuests();
    };
  }, []);

  // Reload audio when music URL changes or when needed
  useEffect(() => {
    if (audioRef.current) {
        // When config changes, the key prop on <audio> will force re-mount,
        // so this effect mainly ensures if isPlaying is true, we try to play.
        if (isPlaying) {
             const playPromise = audioRef.current.play();
             if (playPromise !== undefined) {
                 playPromise.catch(error => console.log("Audio playback error:", error));
             }
        }
    }
  }, [appConfig.musicUrl, isPlaying]);

  const handleOpenInvitation = () => {
    setIsOpen(true);
    setIsPlaying(true);
    // Use a small timeout to ensure the DOM update (display:block) has processed if needed, 
    // although React handles this. The main key is the audio element existing.
    setTimeout(() => {
        if (audioRef.current) {
            audioRef.current.volume = 0.5;
            const playPromise = audioRef.current.play();
            if (playPromise !== undefined) {
                playPromise.catch(error => {
                    console.log("Audio autoplay prevented by browser:", error);
                    setIsPlaying(false); // Update state to reflect reality
                });
            }
        }
    }, 100);
    window.scrollTo(0, 0);
  };

  const toggleMusic = () => {
    if (audioRef.current) {
      if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
      } else {
          audioRef.current.play().catch(e => console.log(e));
          setIsPlaying(true);
      }
    }
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'id' ? 'en' : 'id');
  };

  // Helper to safely get translation data for current language
  const currentData = contentConfig[language] || translations[language];

  return (
    <main className="relative w-full min-h-screen bg-emerald-950 selection:bg-amber-50 selection:text-white">
      {/* Adding key={appConfig.musicUrl} forces React to destroy and recreate the audio element when URL changes */}
      <audio ref={audioRef} key={appConfig.musicUrl} loop preload="auto">
        <source src={appConfig.musicUrl} type="audio/mpeg" />
      </audio>

      {/* LANGUAGE SWITCHER BUTTON - IMAGE BASED */}
      {/* Using z-[120] to ensure it's above the Opening screen (z-[100]) and other elements */}
      <button 
        onClick={toggleLanguage}
        className="fixed top-4 right-4 z-[120] group focus:outline-none transition-transform duration-300 hover:scale-110 active:scale-95"
        aria-label="Switch Language"
        title={language === 'id' ? "Switch to English" : "Ganti ke Bahasa Indonesia"}
      >
        <div className="relative w-10 h-10 md:w-12 md:h-12 rounded-full border-2 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.4)] overflow-hidden bg-slate-800">
            {/* Using explicit Image URLs from FlagCDN to ensure they appear on Windows/Android/iOS consistently */}
            <img 
                src={language === 'id' ? "https://flagcdn.com/w80/id.png" : "https://flagcdn.com/w80/gb.png"} 
                alt={language === 'id' ? "Indonesian Flag" : "UK Flag"}
                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
            />
            {/* Shine Effect for Premium Look */}
            <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none"></div>
        </div>
      </button>

      <AdminDashboard 
        isOpen={isAdminOpen} 
        onClose={() => setIsAdminOpen(false)} 
        wishes={wishes}
        guests={guests} // Passed to Admin
        config={appConfig}
        content={contentConfig}
      />

      {!isOpen && (
         <Opening guestName={guestName} onOpen={handleOpenInvitation} lang={language} data={currentData.opening} />
      )}

      <div className={`transition-opacity duration-1000 ease-in-out ${isOpen ? 'opacity-100' : 'opacity-0 h-0 overflow-hidden'}`}>
        
        {appConfig.showHero && (
            <div id="home"><Hero data={currentData.hero} images={appConfig.sectionImages.hero} /></div>
        )}
        
        {appConfig.showQuote && <Quote data={currentData.quote} />}
        
        {appConfig.showLoveStory && <LoveStory data={currentData.loveStory} />}
        
        {appConfig.showCouple && (
            <div id="couple"><Couple data={currentData.couple} brideImage={appConfig.sectionImages.bride} groomImage={appConfig.sectionImages.groom} /></div>
        )}
        
        {appConfig.showCountdown && <Countdown data={currentData.countdown} bgImage={appConfig.sectionImages.countdownBg} />}
        
        {appConfig.showEvent && (
            <div id="event"><EventDetails data={currentData.event} akadBg={appConfig.sectionImages.akadBg} recepBg={appConfig.sectionImages.resepsiBg} /></div>
        )}
        
        {appConfig.showGallery && (
            <div id="gallery"><Gallery data={currentData.gallery} images={appConfig.galleryImages} /></div>
        )}
        
        {appConfig.showLiveStream && <LiveStreaming data={currentData.liveStream} bgImage={appConfig.sectionImages.liveStreamBg} />}
        
        {appConfig.showRsvp && (
            <div id="rsvp"><RsvpSection data={currentData.rsvp} lang={language} /></div>
        )}
        
        {appConfig.showGift && <Gift data={currentData.gift} bgImage={appConfig.sectionImages.giftBg} />}
        
        <Footer data={currentData.footer} onAdminClick={() => setIsAdminOpen(true)} />
        
        <div className="h-20 md:h-24 bg-emerald-950"></div>
      </div>

      {isOpen && (
        <>
          <MusicPlayer isPlaying={isPlaying} toggle={toggleMusic} />
          <BottomNav lang={language} />
        </>
      )}

    </main>
  );
}

export default App;