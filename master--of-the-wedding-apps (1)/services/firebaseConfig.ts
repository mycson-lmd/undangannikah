import * as firebaseApp from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  serverTimestamp, 
  onSnapshot, 
  doc, 
  updateDoc, 
  setDoc, 
  query, 
  orderBy,
  Timestamp,
  deleteDoc,
  writeBatch
} from "firebase/firestore";
import { Guest } from "../types";

// --- KONFIGURASI FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyANUYr5nuKxnLAw_5_lyanaK0FAPpw8v-M",
  authDomain: "wedding-yh.firebaseapp.com",
  projectId: "wedding-yh",
  storageBucket: "wedding-yh.firebasestorage.app",
  messagingSenderId: "1054211655888",
  appId: "1:1054211655888:web:c455adf7092e6a25fdb6d5"
};

// Initialize Firebase
let app;
let db: any;
let isInitialized = false;

try {
  // Cast to any to handle potential type definition discrepancies (v8 vs v9 types)
  const fb = firebaseApp as any;
  
  if (fb.getApps && fb.getApps().length === 0) {
    app = fb.initializeApp(firebaseConfig);
  } else if (fb.getApps && fb.getApps().length > 0) {
    app = fb.getApp();
  } else {
    app = fb.initializeApp(firebaseConfig);
  }

  db = getFirestore(app);
  isInitialized = true;
  console.log("✅ Firebase Connected Successfully (Modular)");
} catch (error) {
  console.error("❌ Firebase Initialization Error:", error);
}

export const isUsingFirebase = () => isInitialized;

// --- WISHES SERVICES ---

export const subscribeToWishes = (callback: (wishes: any[]) => void) => {
  if (!isInitialized || !db) return () => {};

  const q = query(collection(db, "wishes"), orderBy("timestamp", "desc"));

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const wishes = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        let date = new Date();
        if (data.timestamp) {
            if (typeof data.timestamp.toDate === 'function') {
                date = data.timestamp.toDate();
            } else if (data.timestamp instanceof Timestamp) {
                date = data.timestamp.toDate();
            } else if (data.timestamp.seconds) {
                date = new Date(data.timestamp.seconds * 1000);
            }
        }

        return {
          id: doc.id,
          ...data,
          timestamp: date
        };
      });
      callback(wishes);
    }, (error) => {
      console.error("Error subscribing to wishes:", error);
    });

  return unsubscribe;
};

export const addNewWish = async (wishData: any) => {
  if (!isInitialized || !db) throw new Error("Firebase not connected");

  try {
    const docRef = await addDoc(collection(db, "wishes"), {
      ...wishData,
      timestamp: serverTimestamp(),
      isLiked: false
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding wish:", error);
    throw error;
  }
};

export const toggleWishLike = async (wishId: string, currentStatus: boolean) => {
  if (!isInitialized || !db) return;
  try {
    const wishRef = doc(db, "wishes", wishId);
    await updateDoc(wishRef, { isLiked: !currentStatus });
  } catch (error) { console.error("Error toggling like:", error); }
};

export const deleteWish = async (wishId: string) => {
  if (!isInitialized || !db) return;
  try {
    const wishRef = doc(db, "wishes", wishId);
    await deleteDoc(wishRef);
  } catch (error) { console.error("Error deleting wish:", error); throw error; }
};

export const replyToWish = async (wishId: string, replyText: string) => {
  if (!isInitialized || !db) return;
  try {
    const wishRef = doc(db, "wishes", wishId);
    await updateDoc(wishRef, { reply: replyText });
  } catch (error) { console.error("Error replying to wish:", error); throw error; }
};

export const editWishMessage = async (wishId: string, newMessage: string) => {
  if (!isInitialized || !db) return;
  try {
    const wishRef = doc(db, "wishes", wishId);
    await updateDoc(wishRef, { message: newMessage });
  } catch (error) { console.error("Error editing wish:", error); throw error; }
};

// --- GUEST MANAGEMENT SERVICES (NEW) ---

export const subscribeToGuests = (callback: (guests: Guest[]) => void) => {
  if (!isInitialized || !db) return () => {};
  // Order guests alphabetically by name
  const q = query(collection(db, "guests"), orderBy("name", "asc"));

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const guests = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
      })) as Guest[];
      callback(guests);
  }, (error) => {
      // Handle permission errors gracefully so app doesn't crash
      console.error("Error subscribing to guests (Check Firebase Rules):", error);
      // We don't call callback here to keep the previous state (likely empty array)
  });
  return unsubscribe;
};

export const addGuest = async (guest: Omit<Guest, 'id'>) => {
  if (!isInitialized || !db) return;
  try {
      await addDoc(collection(db, "guests"), {
          ...guest,
          createdAt: serverTimestamp()
      });
  } catch (e) { console.error("Error adding guest:", e); throw e; }
};

// New: Update Guest
export const updateGuest = async (guestId: string, guestData: Partial<Guest>) => {
  if (!isInitialized || !db) return;
  try {
    const guestRef = doc(db, "guests", guestId);
    await updateDoc(guestRef, guestData);
  } catch (e) { console.error("Error updating guest:", e); throw e; }
};

export const deleteGuest = async (guestId: string) => {
  if (!isInitialized || !db) return;
  try {
    await deleteDoc(doc(db, "guests", guestId));
  } catch (e) { console.error("Error deleting guest:", e); throw e; }
};

export const toggleGuestSent = async (guestId: string, status: boolean) => {
   if (!isInitialized || !db) return;
   try {
      await updateDoc(doc(db, "guests", guestId), { isSent: status });
   } catch (e) { console.error("Error updating guest status:", e); }
};

// Batch Import for CSV (Optimized for Large Lists)
export const importGuests = async (guests: Omit<Guest, 'id'>[]) => {
    if (!isInitialized || !db) return;
    try {
        const batchSize = 500; // Firestore limit per batch
        
        // Process in chunks of 500
        for (let i = 0; i < guests.length; i += batchSize) {
            const batch = writeBatch(db);
            const chunk = guests.slice(i, i + batchSize);
            
            chunk.forEach(guest => {
                const docRef = doc(collection(db, "guests")); // Auto-ID
                batch.set(docRef, {
                    ...guest,
                    createdAt: serverTimestamp()
                });
            });
            
            await batch.commit();
        }
    } catch (e) { console.error("Batch import failed", e); throw e; }
};

// --- CONFIG SERVICES (App Settings & Text Content) ---

export const subscribeToConfig = (callback: (config: any) => void) => {
  if (!isInitialized || !db) return () => {};
  const docRef = doc(db, "settings", "appConfig");
  const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) callback(docSnap.data());
      else console.log("No config found, using default.");
    }, (error) => {
       console.error("Error subscribing to config:", error);
    });
  return unsubscribe;
};

export const updateAppConfig = async (newConfig: any) => {
  if (!isInitialized || !db) return;
  try {
    const docRef = doc(db, "settings", "appConfig");
    await setDoc(docRef, newConfig, { merge: true });
  } catch (error) { console.error("Error updating config:", error); throw error; }
};

export const subscribeToContent = (callback: (content: any) => void) => {
  if (!isInitialized || !db) return () => {};
  const docRef = doc(db, "settings", "textContent");
  const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) callback(docSnap.data());
      else console.log("No text content found, using default.");
    }, (error) => {
       console.error("Error subscribing to content:", error);
    });
  return unsubscribe;
};

export const updateContentConfig = async (newContent: any) => {
  if (!isInitialized || !db) return;
  try {
    const docRef = doc(db, "settings", "textContent");
    await setDoc(docRef, newContent, { merge: true });
  } catch (error) { console.error("Error updating content:", error); throw error; }
};

export const uploadImageMock = async (file: File): Promise<string> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const fakeUrl = URL.createObjectURL(file);
      resolve(fakeUrl);
    }, 1000);
  });
};

export { db };