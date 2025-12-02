

export enum AttendanceStatus {
  Hadir = "Hadir",
  TidakHadir = "Tidak Hadir",
  Ragu = "Masih Ragu"
}

export interface GuestWish {
  id: string;
  name: string;
  message: string;
  attendance: AttendanceStatus;
  guestCount?: number; // New: Number of guests attending
  timestamp: any;
  isLiked?: boolean;
  reply?: string; // New: Admin reply
}

export interface AIWishResponse {
  wish: string;
}

export type Language = 'id' | 'en';

// Define structure for Section Images
export interface SectionImages {
  hero: string[]; // Array for slideshow
  bride: string;
  groom: string;
  countdownBg: string;
  akadBg: string;
  resepsiBg: string;
  liveStreamBg: string;
  giftBg: string;
}

// App Configuration (Toggles & Images)
export interface AppConfig {
  showHero: boolean;
  showQuote: boolean;
  showLoveStory: boolean;
  showCouple: boolean;
  showCountdown: boolean;
  showEvent: boolean;
  showGallery: boolean;
  showLiveStream: boolean;
  showRsvp: boolean;
  showGift: boolean;
  galleryImages: string[];
  sectionImages: SectionImages; // New field for section photos
  musicUrl: string; // New: Background music URL
}

// Content Configuration (Text)
// This mirrors the structure of translations.ts but allows for dynamic updates
export interface ContentConfig {
  id: any; // Structure matching translations.id
  en: any; // Structure matching translations.en
}

// Guest interface for invitation management
export interface Guest {
  id: string;
  title: string;
  name: string;
  phone: string;
  isSent: boolean;
}

export const DEFAULT_CONFIG: AppConfig = {
  showHero: true,
  showQuote: true,
  showLoveStory: true,
  showCouple: true,
  showCountdown: true,
  showEvent: true,
  showGallery: true,
  showLiveStream: true,
  showRsvp: true,
  showGift: true,
  galleryImages: [
    "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1511285560982-1351cdeb9821?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1520854222988-29452ce91eb0?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1519225421980-715cb0202128?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1529636798458-92182e662485?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1621621667797-e06afc217fb0?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=800&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1523438885200-e635ba2c371e?q=80&w=800&auto=format&fit=crop"
  ],
  sectionImages: {
    hero: [
      "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=2070&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?q=80&w=2070&auto=format&fit=crop"
    ],
    bride: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?q=80&w=1000&auto=format&fit=crop",
    groom: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop",
    countdownBg: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?q=80&w=1000&auto=format&fit=crop",
    akadBg: "https://images.unsplash.com/photo-1606800052052-a08af7148866?q=80&w=1000&auto=format&fit=crop",
    resepsiBg: "https://images.unsplash.com/photo-1519741497674-611481863552?q=80&w=1000&auto=format&fit=crop",
    liveStreamBg: "",
    giftBg: ""
  },
  musicUrl: "https://cdn.jsdelivr.net/gh/mycson-lmd/kamispices@main/assets/Perfect-(Mr-Jat.in).mp3"
};