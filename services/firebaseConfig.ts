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
  writeBatch,
} from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Guest } from "../types";

// --- KONFIGURASI FIREBASE ---
const firebaseConfig = {
  apiKey: "AIzaSyANUYr5nuKxnLAw_5_lyanaK0FAPpw8v-M",
  authDomain: "wedding-yh.firebaseapp.com",
  projectId: "wedding-yh",
  storageBucket: "wedding-yh.appspot.com",
  messagingSenderId: "1054211655888",
  appId: "1:1054211655888:web:c455adf7092e6a25fdb6d5",
};

// Initialize Firebase
let app;
let db: any;
let storage: any;
let isInitialized = false;

try {
  const fb = firebaseApp as any;
  if (fb.getApps && fb.getApps().length === 0) {
    app = fb.initializeApp(firebaseConfig);
  } else if (fb.getApps && fb.getApps().length > 0) {
    app = fb.getApp();
  } else {
    app = fb.initializeApp(firebaseConfig);
  }

  db = getFirestore(app);
  storage = getStorage(app);
  isInitialized = true;
  console.log("✅ Firebase Connected Successfully");
} catch (error) {
  console.error("❌ Firebase Initialization Error:", error);
}

export const isUsingFirebase = () => isInitialized;

// --- WISHES SERVICES ---
export const subscribeToWishes = (callback: (wishes: any[]) => void) => {
  if (!isInitialized || !db) return () => {};
  const q = query(collection(db, "wishes"), orderBy("timestamp", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const wishes = snapshot.docs.map((doc) => {
        const data = doc.data();
        let date = new Date();
        if (data.timestamp?.seconds)
          date = new Date(data.timestamp.seconds * 1000);
        return { id: doc.id, ...data, timestamp: date };
      });
      callback(wishes);
    },
    (err) => console.error(err)
  );
};

export const addNewWish = async (wishData: any) => {
  if (!isInitialized || !db) throw new Error("No DB");
  return await addDoc(collection(db, "wishes"), {
    ...wishData,
    timestamp: serverTimestamp(),
    isLiked: false,
  });
};

export const toggleWishLike = async (
  wishId: string,
  currentStatus: boolean
) => {
  if (!isInitialized || !db) return;
  await updateDoc(doc(db, "wishes", wishId), { isLiked: !currentStatus });
};

export const deleteWish = async (wishId: string) => {
  if (!isInitialized || !db) return;
  await deleteDoc(doc(db, "wishes", wishId));
};

export const replyToWish = async (wishId: string, replyText: string) => {
  if (!isInitialized || !db) return;
  await updateDoc(doc(db, "wishes", wishId), { reply: replyText });
};

export const editWishMessage = async (wishId: string, newMessage: string) => {
  if (!isInitialized || !db) return;
  await updateDoc(doc(db, "wishes", wishId), { message: newMessage });
};

// --- GUEST MANAGEMENT SERVICES ---
export const subscribeToGuests = (callback: (guests: Guest[]) => void) => {
  if (!isInitialized || !db) return () => {};
  const q = query(collection(db, "guests"), orderBy("name", "asc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const guests = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Guest[];
      callback(guests);
    },
    (err) => console.error("Guest subscription error:", err)
  );
};

export const addGuest = async (guest: Omit<Guest, "id">) => {
  if (!isInitialized || !db) return;
  await addDoc(collection(db, "guests"), {
    ...guest,
    createdAt: serverTimestamp(),
  });
};

export const updateGuest = async (
  guestId: string,
  guestData: Partial<Guest>
) => {
  if (!isInitialized || !db) return;
  await updateDoc(doc(db, "guests", guestId), guestData);
};

export const deleteGuest = async (guestId: string) => {
  if (!isInitialized || !db) return;
  await deleteDoc(doc(db, "guests", guestId));
};

export const toggleGuestSent = async (guestId: string, status: boolean) => {
  if (!isInitialized || !db) return;
  await updateDoc(doc(db, "guests", guestId), { isSent: status });
};

export const importGuests = async (guests: Omit<Guest, "id">[]) => {
  if (!isInitialized || !db) return;
  const batchSize = 500;
  for (let i = 0; i < guests.length; i += batchSize) {
    const batch = writeBatch(db);
    guests.slice(i, i + batchSize).forEach((guest) => {
      batch.set(doc(collection(db, "guests")), {
        ...guest,
        createdAt: serverTimestamp(),
      });
    });
    await batch.commit();
  }
};

// --- CONFIG SERVICES ---
export const subscribeToConfig = (callback: (config: any) => void) => {
  if (!isInitialized || !db) return () => {};
  return onSnapshot(doc(db, "settings", "appConfig"), (doc) => {
    if (doc.exists()) callback(doc.data());
  });
};

export const updateAppConfig = async (newConfig: any) => {
  if (!isInitialized || !db) return;
  await setDoc(doc(db, "settings", "appConfig"), newConfig, { merge: true });
};

export const subscribeToContent = (callback: (content: any) => void) => {
  if (!isInitialized || !db) return () => {};
  return onSnapshot(doc(db, "settings", "textContent"), (doc) => {
    if (doc.exists()) callback(doc.data());
  });
};

export const updateContentConfig = async (newContent: any) => {
  if (!isInitialized || !db) return;
  await setDoc(doc(db, "settings", "textContent"), newContent, { merge: true });
};

// --- STORAGE SERVICES ---
export const uploadAudioToStorage = async (file: File): Promise<string> => {
  if (!isInitialized || !storage) throw new Error("No Storage");
  const storageRef = ref(
    storage,
    `music/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`
  );
  const snapshot = await uploadBytes(storageRef, file);
  return await getDownloadURL(snapshot.ref);
};

export const uploadImageMock = async (file: File): Promise<string> => {
  return new Promise((resolve) =>
    setTimeout(() => resolve(URL.createObjectURL(file)), 1000)
  );
};

export { db };
