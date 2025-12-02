import React, { useState, useEffect } from "react";
import {
  X,
  Lock,
  Users,
  Heart,
  Layout,
  Image as ImageIcon,
  Save,
  Check,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Upload,
  Wifi,
  WifiOff,
  MessageCircle,
  Edit,
  Sparkles,
  Type,
  ChevronDown,
  ChevronUp,
  Reply,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Monitor,
  PieChart,
  Music,
  Link as LinkIcon,
  UserPlus,
  FileSpreadsheet,
  Send,
  Copy,
  Download,
} from "lucide-react";
import {
  GuestWish,
  AttendanceStatus,
  AppConfig,
  ContentConfig,
  Guest,
} from "../types";
import {
  updateAppConfig,
  toggleWishLike,
  deleteWish,
  replyToWish,
  editWishMessage,
  uploadImageMock,
  isUsingFirebase,
  updateContentConfig,
  addGuest,
  deleteGuest,
  toggleGuestSent,
  importGuests,
  updateGuest,
  uploadAudioToStorage,
} from "../services/firebaseConfig";
import { translateText } from "../services/geminiService";

// ... (Interface AdminDashboardProps and AttendanceChart remain unchanged) ...
// ... (Previous imports and interfaces) ...

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  wishes: GuestWish[];
  guests: Guest[]; // NEW: Guests prop
  config: AppConfig;
  content: ContentConfig;
}

// Simple Donut Chart Component
const AttendanceChart: React.FC<{
  present: number;
  absent: number;
  maybe: number;
}> = ({ present, absent, maybe }) => {
  const total = present + absent + maybe;
  if (total === 0)
    return (
      <div className="text-center text-slate-400 py-8 text-xs">
        Belum ada data
      </div>
    );

  // Calculate percentages
  const pPresent = (present / total) * 100;
  const pAbsent = (absent / total) * 100;
  const pMaybe = (maybe / total) * 100;

  // Calculate stroke dashes for SVG
  // Circumference of r=16 is approx 100
  const dashPresent = pPresent;
  const dashAbsent = pAbsent;
  const dashMaybe = pMaybe;

  // Calculate offsets
  const offAbsent = 100 - dashPresent;
  const offMaybe = offAbsent - dashAbsent;

  return (
    <div className="flex items-center justify-center gap-6">
      <div className="relative w-32 h-32">
        <svg viewBox="0 0 32 32" className="transform -rotate-90 w-full h-full">
          {/* Background */}
          <circle
            r="16"
            cx="16"
            cy="16"
            fill="transparent"
            stroke="#f1f5f9"
            strokeWidth="32"
          />

          {/* Present (Green) */}
          <circle
            r="16"
            cx="16"
            cy="16"
            fill="transparent"
            stroke="#10b981"
            strokeWidth="32"
            strokeDasharray={`${dashPresent} 100`}
          />

          {/* Absent (Rose) */}
          <circle
            r="16"
            cx="16"
            cy="16"
            fill="transparent"
            stroke="#f43f5e"
            strokeWidth="32"
            strokeDasharray={`${dashAbsent} 100`}
            strokeDashoffset={-dashPresent}
          />

          {/* Maybe (Slate/Blue) */}
          <circle
            r="16"
            cx="16"
            cy="16"
            fill="transparent"
            stroke="#94a3b8"
            strokeWidth="32"
            strokeDasharray={`${dashMaybe} 100`}
            strokeDashoffset={-(dashPresent + dashAbsent)}
          />

          {/* Center Hole for Donut */}
          <circle r="8" cx="16" cy="16" fill="white" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-bold text-slate-700 text-xs">
          {total} Total
        </div>
      </div>
      <div className="space-y-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-emerald-500 rounded-full"></div> Hadir (
          {Math.round(pPresent)}%)
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-rose-500 rounded-full"></div> Tidak Hadir (
          {Math.round(pAbsent)}%)
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-slate-400 rounded-full"></div> Ragu (
          {Math.round(pMaybe)}%)
        </div>
      </div>
    </div>
  );
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  wishes,
  guests,
  config,
  content,
}) => {
  // ... (State declarations remain unchanged) ...
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [activeTab, setActiveTab] = useState<
    | "dashboard"
    | "guests"
    | "wishes"
    | "content"
    | "text"
    | "sectionImages"
    | "gallery"
  >("dashboard");

  // Local states
  const [localConfig, setLocalConfig] = useState<AppConfig>(config);
  const [localContent, setLocalContent] = useState<ContentConfig>(content);
  const [isSaving, setIsSaving] = useState(false);
  const [isOnline, setIsOnline] = useState(false);
  const [newImageUrl, setNewImageUrl] = useState("");

  // Wish Management State
  const [editingWish, setEditingWish] = useState<GuestWish | null>(null);
  const [wishToDelete, setWishToDelete] = useState<GuestWish | null>(null); // State for delete modal
  const [replyText, setReplyText] = useState("");
  const [editText, setEditText] = useState("");
  const [modalMode, setModalMode] = useState<"reply" | "edit">("reply");

  // GUEST Management State
  const [newGuestTitle, setNewGuestTitle] = useState("Bapak/Ibu");
  const [newGuestName, setNewGuestName] = useState("");
  const [newGuestPhone, setNewGuestPhone] = useState("");
  const [isImporting, setIsImporting] = useState(false);

  // Edit & Delete Guest State
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [guestToDelete, setGuestToDelete] = useState<Guest | null>(null); // NEW: State for guest deletion
  const [editGuestTitle, setEditGuestTitle] = useState("");
  const [editGuestName, setEditGuestName] = useState("");
  const [editGuestPhone, setEditGuestPhone] = useState("");

  // Audio Upload State
  const [isUploadingAudio, setIsUploadingAudio] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;
  const [guestPage, setGuestPage] = useState(1); // Separate pagination for guests

  // Text Editor State
  const [expandedSection, setExpandedSection] = useState<string | null>(
    "couple"
  );
  const [isTranslating, setIsTranslating] = useState(false);

  useEffect(() => {
    setLocalConfig(config);
    setLocalContent(content);
    setIsOnline(isUsingFirebase());
  }, [config, content, isOpen]);

  if (!isOpen) return null;

  // --- CALCULATE STATS ---
  const countPresent = wishes.filter(
    (w) => w.attendance === AttendanceStatus.Hadir
  ).length;
  const countAbsent = wishes.filter(
    (w) => w.attendance === AttendanceStatus.TidakHadir
  ).length;
  const countMaybe = wishes.filter(
    (w) => w.attendance === AttendanceStatus.Ragu
  ).length;

  // Calculate Total Persons (Pax)
  const totalPax = wishes
    .filter((w) => w.attendance === AttendanceStatus.Hadir)
    .reduce((sum, w) => sum + (w.guestCount || 1), 0);

  // --- ACTIONS ---
  // ... (handleLogin, handleSaveConfig, handleSaveContent, requestDeleteWish, confirmDelete, openActionModal, handleSaveWishAction, handleTextChange, handleAutoTranslate remain unchanged) ...
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === "201225") setIsAuthenticated(true);
    else {
      alert("PIN Salah!");
      setPin("");
    }
  };

  const handleSaveConfig = async () => {
    setIsSaving(true);
    try {
      await updateAppConfig(localConfig);
      alert("Pengaturan tersimpan!");
    } catch (e) {
      alert("Gagal menyimpan.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveContent = async () => {
    setIsSaving(true);
    try {
      await updateContentConfig(localContent);
      alert("Teks berhasil diupdate!");
    } catch (e) {
      alert("Gagal menyimpan teks.");
    } finally {
      setIsSaving(false);
    }
  };

  // Trigger Delete Wish Modal
  const requestDeleteWish = (e: React.MouseEvent, wish: GuestWish) => {
    e.stopPropagation();
    setWishToDelete(wish);
  };

  // Confirm Delete Wish
  const confirmDelete = async () => {
    if (!wishToDelete) return;
    try {
      await deleteWish(wishToDelete.id);
      setWishToDelete(null);
      if (currentWishes.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      }
    } catch (e) {
      console.error(e);
      alert("Gagal menghapus. Pastikan koneksi internet lancar.");
    }
  };

  const openActionModal = (wish: GuestWish, mode: "reply" | "edit") => {
    setEditingWish(wish);
    setModalMode(mode);
    setReplyText(wish.reply || "");
    setEditText(wish.message);
  };

  const handleSaveWishAction = async () => {
    if (!editingWish) return;
    try {
      if (modalMode === "reply") {
        await replyToWish(editingWish.id, replyText);
      } else {
        if (editText !== editingWish.message)
          await editWishMessage(editingWish.id, editText);
        if (replyText !== (editingWish.reply || ""))
          await replyToWish(editingWish.id, replyText);
      }
      setEditingWish(null);
    } catch (e) {
      alert("Gagal menyimpan perubahan.");
    }
  };

  const handleTextChange = (
    lang: "id" | "en",
    section: string,
    key: string,
    value: string
  ) => {
    setLocalContent((prev) => ({
      ...prev,
      [lang]: {
        ...prev[lang],
        [section]: {
          ...prev[lang][section],
          [key]: value,
        },
      },
    }));
  };

  const handleAutoTranslate = async (section: string, key: string) => {
    const sourceText = localContent.id[section][key];
    if (!sourceText) return;
    setIsTranslating(true);
    try {
      const translated = await translateText(sourceText, "en");
      handleTextChange("en", section, key, translated);
    } catch (e) {
      alert("Translate gagal.");
    } finally {
      setIsTranslating(false);
    }
  };

  // --- NEW: Helper to convert GitHub Link to CDN ---
  const convertGithubLink = (url: string) => {
    if (url.includes("github.com") && url.includes("/blob/")) {
      let cdnUrl = url.replace("github.com", "cdn.jsdelivr.net/gh");
      cdnUrl = cdnUrl.replace("/blob/", "@");
      return cdnUrl;
    }
    return url;
  };

  const handleAddImage = () => {
    if (newImageUrl) {
      // AUTO CONVERT GITHUB LINK
      const validUrl = convertGithubLink(newImageUrl);
      setLocalConfig((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, validUrl],
      }));
      setNewImageUrl("");
    }
  };

  // Also apply conversion to the input field as user types or pastes
  const handleImageUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    // You can auto-convert immediately or just on save. Immediate is friendlier.
    // But let's just keep the value as is, and convert on add/save for clarity.
    // Actually, for better UX, let's update it if it matches the pattern immediately
    if (val.includes("github.com") && val.includes("/blob/")) {
      setNewImageUrl(convertGithubLink(val));
    } else {
      setNewImageUrl(val);
    }
  };

  const handleRemoveImage = (index: number) => {
    setLocalConfig((prev) => ({
      ...prev,
      galleryImages: prev.galleryImages.filter((_, i) => i !== index),
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      try {
        const url = await uploadImageMock(e.target.files[0]);
        setNewImageUrl(url);
      } catch (e) {
        alert("Upload gagal");
      }
    }
  };

  // --- AUDIO UPLOAD HANDLER ---
  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];

      if (file.size > 10 * 1024 * 1024) {
        setUploadError("Ukuran file terlalu besar (Max 10MB)");
        return;
      }

      setIsUploadingAudio(true);
      setUploadError("");

      try {
        const url = await uploadAudioToStorage(file);
        setLocalConfig((prev) => ({ ...prev, musicUrl: url }));
        alert("Audio berhasil diupload!");
      } catch (error: any) {
        console.error("Audio Upload Failed:", error);
        let msg = "Gagal mengupload audio.";
        if (error.code === "storage/retry-limit-exceeded")
          msg = "Koneksi lambat, coba lagi.";
        if (error.code === "storage/unauthorized")
          msg = "Izin ditolak (Cek aturan Firebase).";
        setUploadError(msg);
      } finally {
        setIsUploadingAudio(false);
        e.target.value = "";
      }
    }
  };

  // --- GITHUB LINK CONVERTER FOR MUSIC ---
  const handleMusicUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    if (val.includes("github.com") && val.includes("/blob/")) {
      val = val.replace("github.com", "cdn.jsdelivr.net/gh");
      val = val.replace("/blob/", "@");
    }
    setLocalConfig({ ...localConfig, musicUrl: val });
  };

  // --- SECTION IMAGE HANDLERS ---
  const handleSectionImageUpload = async (
    key: string,
    file: File,
    index?: number
  ) => {
    try {
      const url = await uploadImageMock(file);
      handleSectionImageUpdate(key, url, index);
    } catch (e) {
      alert("Upload gagal");
    }
  };

  const handleSectionImageUpdate = (
    key: string,
    url: string,
    index?: number
  ) => {
    // AUTO CONVERT GITHUB LINK
    const validUrl = convertGithubLink(url);

    setLocalConfig((prev) => {
      const newImages = { ...prev.sectionImages };
      if (key === "hero" && typeof index === "number") {
        const newHero = [...newImages.hero];
        newHero[index] = validUrl;
        newImages.hero = newHero;
      } else {
        (newImages as any)[key] = validUrl;
      }
      return { ...prev, sectionImages: newImages };
    });
  };

  // ... (GUEST MANAGEMENT LOGIC & Pagination Logic remain unchanged) ...
  // --- GUEST MANAGEMENT LOGIC ---
  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuestName) return;
    try {
      // Auto-format phone
      let phone = newGuestPhone.trim().replace(/[^0-9]/g, "");
      if (phone.startsWith("0")) phone = "62" + phone.slice(1);

      await addGuest({
        title: newGuestTitle,
        name: newGuestName,
        phone: phone,
        isSent: false,
      });
      setNewGuestName("");
      setNewGuestPhone("");
      alert("Tamu berhasil ditambahkan");
    } catch (e) {
      alert("Gagal menambah tamu");
    }
  };

  // Prompt for Delete Guest (Opens Modal)
  const promptDeleteGuest = (guest: Guest) => {
    setGuestToDelete(guest);
  };

  // Confirm Delete Guest (Execute Firebase Delete)
  const confirmDeleteGuest = async () => {
    if (!guestToDelete) return;
    try {
      await deleteGuest(guestToDelete.id);
      setGuestToDelete(null);
      // Adjust pagination if page is empty after delete
      if (currentGuests.length === 1 && guestPage > 1) {
        setGuestPage((prev) => prev - 1);
      }
    } catch (e) {
      console.error(e);
      alert("Gagal menghapus data. Silahkan coba lagi.");
    }
  };

  // --- GUEST EDIT LOGIC ---
  const openEditGuestModal = (guest: Guest) => {
    setEditingGuest(guest);
    setEditGuestTitle(guest.title);
    setEditGuestName(guest.name);
    setEditGuestPhone(guest.phone);
  };

  const handleUpdateGuest = async () => {
    if (!editingGuest) return;
    try {
      // Sanitize phone
      let phone = editGuestPhone.trim().replace(/[^0-9]/g, "");
      if (phone && phone.startsWith("0")) phone = "62" + phone.slice(1);

      await updateGuest(editingGuest.id, {
        title: editGuestTitle,
        name: editGuestName,
        phone: phone,
      });
      setEditingGuest(null);
    } catch (e) {
      console.error(e);
      alert("Gagal mengupdate tamu.");
    }
  };

  const downloadCSVTemplate = () => {
    const csvContent =
      "data:text/csv;charset=utf-8,Gelar,Nama Lengkap,No WhatsApp\nBapak,Joko Widodo,08123456789\nIbu,Iriana,08198765432";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "template_tamu.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleImportCSV = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsImporting(true);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const lines = text.split("\n");
      const guestsToImport: Omit<Guest, "id">[] = [];

      // Skip header if present
      const startIndex = lines[0].toLowerCase().includes("nama") ? 1 : 0;

      for (let i = startIndex; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        // Handles comma (,) and semicolon (;) common in different Excel regions
        // Regex: Split by , or ;
        const parts = line.split(/[,;]/);

        let title = "Bapak/Ibu";
        let name = "";
        let phone = "";

        if (parts.length >= 3) {
          title = parts[0].trim();
          name = parts[1].trim();
          phone = parts[2].trim();
        } else if (parts.length === 2) {
          name = parts[0].trim();
          phone = parts[1].trim();
        } else {
          name = parts[0].trim();
        }

        // Sanitize phone
        phone = phone.replace(/[^0-9]/g, "");
        if (phone.startsWith("0")) phone = "62" + phone.slice(1);

        if (name) {
          guestsToImport.push({ title, name, phone, isSent: false });
        }
      }

      if (guestsToImport.length > 0) {
        try {
          await importGuests(guestsToImport);
          alert(`Berhasil import ${guestsToImport.length} data tamu!`);
        } catch (e) {
          alert("Gagal import data.");
        }
      } else {
        alert("Tidak ada data valid yang ditemukan di file CSV.");
      }
      setIsImporting(false);
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = "";
  };

  const generateInviteLink = (name: string, title: string) => {
    // Format: ?to=Gelar Nama
    const fullName = `${title ? title + " " : ""}${name}`.trim();
    const baseUrl = window.location.origin + window.location.pathname;
    return `${baseUrl}?to=${encodeURIComponent(fullName)}`;
  };

  const sendWhatsApp = async (guest: Guest) => {
    const link = generateInviteLink(guest.name, guest.title);
    // Use the couple name from content or fallback
    const coupleName = localContent.id.hero.couple_name || "Yuni & Hari";

    // Construct the message as a simple string concatenated with Explicit Newline characters
    // This ensures proper formatting in the URL
    const message =
      `Kepada Yth. *${guest.title} ${guest.name}*,\n` +
      `di Tempat\n\n` +
      `🎉 Dengan penuh kebahagiaan, kami mengundang ${guest.title} untuk hadir dalam momen spesial kami:\n\n` +
      `💍 *Pernikahan ${coupleName}*\n\n` +
      `Kami telah menyiapkan undangan digital yang berisi info lengkap mengenai waktu, tempat, dan rangkaian acara.\n` +
      `Silakan klik link berikut:\n` +
      `🔗 ${link}\n\n` +
      `✨ Kehadiran dan doa baik ${guest.title} akan menjadi hadiah terindah dalam hari bahagia kami.\n` +
      `Kami berharap dapat berbagi kebahagiaan ini bersama Anda.\n\n` +
      `Terima kasih dan sampai jumpa di hari istimewa kami!\n` +
      `Salam hangat,\n` +
      `*${coupleName}*\n` +
      `💌💑🌿🎊`;

    // Use api.whatsapp.com for broad compatibility (Works on mobile app and desktop web)
    // wa.me sometimes has issues with long pre-filled text
    const waUrl = `https://api.whatsapp.com/send?phone=${
      guest.phone
    }&text=${encodeURIComponent(message)}`;

    window.open(waUrl, "_blank");
    await toggleGuestSent(guest.id, true);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert("Link tersalin!");
  };

  // --- PAGINATION LOGIC ---
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentWishes = wishes.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(wishes.length / itemsPerPage);

  // Guests Pagination
  const indexOfLastGuest = guestPage * itemsPerPage;
  const indexOfFirstGuest = indexOfLastGuest - itemsPerPage;
  const currentGuests = guests.slice(indexOfFirstGuest, indexOfLastGuest);
  const totalGuestPages = Math.ceil(guests.length / itemsPerPage);

  const nextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };
  const prevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  // --- RENDER ---
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-[150] flex items-center justify-center bg-emerald-950/90 backdrop-blur-md p-4">
        <div className="bg-white rounded-2xl p-8 max-w-sm w-full shadow-2xl border border-amber-500/30 text-center">
          <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-cinzel font-bold text-emerald-900 mb-2">
            Admin Panel
          </h2>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full text-center text-2xl tracking-[0.5em] font-bold p-3 border rounded-lg"
              placeholder="••••••"
              maxLength={6}
              autoFocus
            />
            <button
              type="submit"
              className="w-full py-3 bg-emerald-900 text-amber-400 font-bold rounded-lg hover:bg-emerald-800"
            >
              MASUK
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-slate-400 underline"
            >
              Kembali
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[150] bg-slate-100 flex flex-col">
      <div className="bg-emerald-950 text-white p-4 shadow-lg flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="bg-amber-500 text-emerald-900 font-bold px-3 py-1 rounded text-xs">
            ADMIN
          </div>
          <h2 className="font-cinzel font-bold text-lg hidden md:block">
            Dashboard Mempelai
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div
            className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border ${
              isOnline
                ? "bg-emerald-900 text-emerald-400 border-emerald-500"
                : "bg-rose-900 text-rose-400 border-rose-500"
            }`}
          >
            {isOnline ? <Wifi size={14} /> : <WifiOff size={14} />}{" "}
            {isOnline ? "ONLINE" : "OFFLINE"}
          </div>
          <button
            onClick={onClose}
            className="p-2 bg-white/10 rounded-full hover:bg-red-500/80"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-20 md:w-64 bg-white border-r border-slate-200 flex flex-col overflow-y-auto">
          {[
            { id: "dashboard", icon: Users, label: "Ringkasan" },
            { id: "guests", icon: UserPlus, label: "Manage Tamu" },
            { id: "wishes", icon: Heart, label: "Ucapan" },
            { id: "content", icon: Layout, label: "Tampilan" },
            { id: "sectionImages", icon: Monitor, label: "Foto Section" },
            { id: "text", icon: Type, label: "Edit Teks" },
            { id: "gallery", icon: ImageIcon, label: "Galeri" },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`p-4 flex flex-col md:flex-row items-center gap-3 hover:bg-emerald-50 transition ${
                activeTab === item.id
                  ? "bg-emerald-100 text-emerald-900 border-r-4 border-emerald-600"
                  : "text-slate-500"
              }`}
            >
              <item.icon size={24} />{" "}
              <span className="text-xs md:text-sm font-bold hidden md:inline">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 relative">
          {/* ... (Previous tabs for dashboard, guests, wishes, content remain unchanged) ... */}
          {activeTab === "dashboard" && (
            <div className="space-y-6">
              {/* Existing Dashboard Content... */}
              <h3 className="text-2xl font-bold text-slate-800">
                Statistik Kehadiran
              </h3>

              {/* Summary Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col">
                  <p className="text-slate-500 text-xs font-bold tracking-wider mb-2">
                    TOTAL RESPON
                  </p>
                  <div className="flex items-center gap-2 mt-auto">
                    <Users className="text-slate-300" size={24} />
                    <p className="text-3xl font-bold text-slate-800">
                      {wishes.length}
                    </p>
                  </div>
                </div>
                <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-200 shadow-sm flex flex-col">
                  <p className="text-emerald-600 text-xs font-bold tracking-wider mb-2">
                    HADIR (FORM)
                  </p>
                  <div className="flex items-center gap-2 mt-auto">
                    <Check className="text-emerald-300" size={24} />
                    <p className="text-3xl font-bold text-emerald-800">
                      {countPresent}
                    </p>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-amber-100 to-orange-100 p-6 rounded-xl border border-amber-200 shadow-sm flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Users size={64} className="text-amber-600" />
                  </div>
                  <p className="text-amber-700 text-xs font-bold tracking-wider mb-2">
                    TOTAL PAX (ORANG)
                  </p>
                  <div className="flex items-center gap-2 mt-auto relative z-10">
                    <p className="text-4xl font-bold text-amber-800">
                      {totalPax}
                    </p>
                    <span className="text-xs font-bold bg-white/50 px-2 py-1 rounded text-amber-800">
                      Tamu
                    </span>
                  </div>
                </div>
                <div className="bg-rose-50 p-6 rounded-xl border border-rose-200 shadow-sm flex flex-col">
                  <p className="text-rose-600 text-xs font-bold tracking-wider mb-2">
                    TIDAK HADIR
                  </p>
                  <div className="flex items-center gap-2 mt-auto">
                    <X className="text-rose-300" size={24} />
                    <p className="text-3xl font-bold text-rose-800">
                      {countAbsent}
                    </p>
                  </div>
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center">
                  <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6 w-full text-center">
                    Grafik Konfirmasi
                  </h4>
                  <AttendanceChart
                    present={countPresent}
                    absent={countAbsent}
                    maybe={countMaybe}
                  />
                </div>
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">
                    Detail Ringkas
                  </h4>
                  <ul className="space-y-4">
                    <li className="flex justify-between items-center border-b border-slate-50 pb-2">
                      <span className="text-slate-600">
                        Rata-rata tamu per undangan
                      </span>
                      <span className="font-bold text-slate-800">
                        {countPresent > 0
                          ? (totalPax / countPresent).toFixed(1)
                          : 0}{" "}
                        Orang
                      </span>
                    </li>
                    <li className="flex justify-between items-center border-b border-slate-50 pb-2">
                      <span className="text-slate-600">Masih Ragu</span>
                      <span className="font-bold text-slate-500">
                        {countMaybe} Respon
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* --- NEW: GUEST MANAGEMENT TAB --- */}
          {activeTab === "guests" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-slate-800">
                  Manajemen Tamu Undangan
                </h3>
                <div className="text-xs text-slate-500 font-bold bg-white px-3 py-1 rounded border">
                  Total: {guests.length} Data
                </div>
              </div>

              {/* Input Form & Import */}
              <div className="grid md:grid-cols-3 gap-6">
                <div className="md:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                  <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                    <UserPlus size={18} /> Tambah Tamu Manual
                  </h4>
                  <form
                    onSubmit={handleAddGuest}
                    className="grid grid-cols-1 md:grid-cols-4 gap-3"
                  >
                    <select
                      value={newGuestTitle}
                      onChange={(e) => setNewGuestTitle(e.target.value)}
                      className="p-2 border rounded text-sm"
                    >
                      <option value="Bapak">Bapak</option>
                      <option value="Ibu">Ibu</option>
                      <option value="Bapak/Ibu">Bapak/Ibu</option>
                      <option value="Saudara/i">Saudara/i</option>
                      <option value="Keluarga">Keluarga</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Nama Lengkap"
                      value={newGuestName}
                      onChange={(e) => setNewGuestName(e.target.value)}
                      className="p-2 border rounded text-sm md:col-span-1"
                      required
                    />
                    <input
                      type="text"
                      placeholder="No WA (0812...)"
                      value={newGuestPhone}
                      onChange={(e) => setNewGuestPhone(e.target.value)}
                      className="p-2 border rounded text-sm md:col-span-1"
                    />
                    <button
                      type="submit"
                      className="bg-emerald-900 text-white p-2 rounded font-bold hover:bg-emerald-800 flex items-center justify-center"
                    >
                      <Check size={18} />
                    </button>
                  </form>
                </div>

                <div className="bg-emerald-50 p-6 rounded-xl border border-emerald-200 shadow-sm flex flex-col">
                  <h4 className="font-bold text-emerald-800 mb-2 flex items-center gap-2">
                    <FileSpreadsheet size={18} /> Import CSV
                  </h4>
                  <div className="flex gap-2">
                    <label className="flex-1 cursor-pointer bg-white border-2 border-dashed border-emerald-300 rounded-lg p-3 text-center hover:bg-emerald-100 transition flex items-center justify-center flex-col">
                      <input
                        type="file"
                        accept=".csv"
                        onChange={handleImportCSV}
                        className="hidden"
                        disabled={isImporting}
                      />
                      <div className="text-emerald-600 text-xs font-bold">
                        {isImporting ? "Mengupload..." : "Upload CSV"}
                      </div>
                    </label>
                    <button
                      onClick={downloadCSVTemplate}
                      className="bg-white border border-emerald-300 text-emerald-600 rounded-lg p-3 hover:bg-emerald-50 flex flex-col items-center justify-center"
                      title="Download Template"
                    >
                      <Download size={16} />
                      <span className="text-[10px] font-bold mt-1">
                        Template
                      </span>
                    </button>
                  </div>
                  <div className="text-[10px] text-slate-400 mt-2 text-center">
                    Format: Gelar,Nama,NoWA (Koma atau Titik Koma)
                  </div>
                </div>
              </div>

              {/* Guest Table */}
              <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="p-4 font-bold text-slate-600 w-10">No</th>
                      <th className="p-4 font-bold text-slate-600">
                        Nama Tamu
                      </th>
                      <th className="p-4 font-bold text-slate-600">WhatsApp</th>
                      <th className="p-4 font-bold text-slate-600">
                        Link Undangan
                      </th>
                      <th className="p-4 font-bold text-slate-600 text-center">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {currentGuests.map((guest, idx) => (
                      <tr
                        key={guest.id}
                        className={`hover:bg-slate-50 transition-colors ${
                          guest.isSent ? "bg-emerald-50/50" : ""
                        }`}
                      >
                        <td className="p-4 text-slate-400 text-xs text-center">
                          {indexOfFirstGuest + idx + 1}
                        </td>
                        <td className="p-4 font-medium text-slate-800">
                          <div className="text-xs text-slate-400 uppercase">
                            {guest.title}
                          </div>
                          {guest.name}
                        </td>
                        <td className="p-4 font-mono text-slate-600">
                          {guest.phone || "-"}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <input
                              readOnly
                              value={generateInviteLink(
                                guest.name,
                                guest.title
                              )}
                              className="text-xs border bg-slate-50 p-1 rounded w-32 text-slate-400 truncate"
                            />
                            <button
                              onClick={() =>
                                copyToClipboard(
                                  generateInviteLink(guest.name, guest.title)
                                )
                              }
                              className="text-slate-500 hover:text-emerald-600"
                              title="Copy Link"
                            >
                              <Copy size={14} />
                            </button>
                          </div>
                        </td>
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {guest.phone && (
                              <button
                                onClick={() => sendWhatsApp(guest)}
                                className={`p-2 rounded flex items-center gap-1 text-xs font-bold transition ${
                                  guest.isSent
                                    ? "bg-slate-100 text-slate-400"
                                    : "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                }`}
                              >
                                <Send size={14} />
                              </button>
                            )}
                            <button
                              onClick={() => openEditGuestModal(guest)}
                              className="p-2 rounded bg-amber-50 text-amber-500 hover:bg-amber-100"
                              title="Edit"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => promptDeleteGuest(guest)}
                              className="p-2 rounded bg-rose-50 text-rose-500 hover:bg-rose-100"
                              title="Hapus"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {guests.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="p-8 text-center text-slate-400 italic"
                        >
                          Belum ada data tamu. Tambahkan manual atau import CSV.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                {/* Pagination for Guests */}
                {totalGuestPages > 1 && (
                  <div className="flex items-center justify-between p-4 border-t bg-slate-50">
                    <button
                      onClick={() => setGuestPage((p) => Math.max(1, p - 1))}
                      disabled={guestPage === 1}
                      className="px-3 py-1 bg-white border rounded text-xs font-bold disabled:opacity-50"
                    >
                      <ChevronLeft size={14} />
                    </button>
                    <span className="text-xs font-bold text-slate-500">
                      Hal {guestPage} dari {totalGuestPages}
                    </span>
                    <button
                      onClick={() =>
                        setGuestPage((p) => Math.min(totalGuestPages, p + 1))
                      }
                      disabled={guestPage === totalGuestPages}
                      className="px-3 py-1 bg-white border rounded text-xs font-bold disabled:opacity-50"
                    >
                      <ChevronRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "wishes" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-slate-800">
                  Daftar Ucapan & Doa
                </h3>
                <div className="text-xs text-slate-500 font-bold bg-white px-3 py-1 rounded border">
                  Total: {wishes.length} Komentar
                </div>
              </div>

              <div className="bg-white rounded-xl shadow border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b">
                    <tr>
                      <th className="p-4 font-bold text-slate-600 w-1/4">
                        Pengirim
                      </th>
                      <th className="p-4 font-bold text-slate-600 text-center w-16">
                        Jml
                      </th>
                      <th className="p-4 font-bold text-slate-600 w-1/2">
                        Pesan & Balasan
                      </th>
                      <th className="p-4 font-bold text-slate-600 text-center">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {currentWishes.map((wish) => (
                      <tr
                        key={wish.id}
                        className="hover:bg-slate-50 transition-colors"
                      >
                        <td className="p-4 align-top">
                          <div className="font-bold text-slate-800 text-base">
                            {wish.name}
                          </div>
                          <div className="mt-1">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase tracking-wider ${
                                wish.attendance === AttendanceStatus.Hadir
                                  ? "bg-emerald-100 text-emerald-800"
                                  : wish.attendance ===
                                    AttendanceStatus.TidakHadir
                                  ? "bg-rose-100 text-rose-800"
                                  : "bg-slate-100 text-slate-700"
                              }`}
                            >
                              {wish.attendance}
                            </span>
                          </div>
                          <div className="text-xs text-slate-400 mt-2">
                            {wish.timestamp instanceof Date
                              ? wish.timestamp.toLocaleDateString()
                              : "Baru saja"}
                          </div>
                        </td>
                        <td className="p-4 align-top text-center">
                          <span className="font-mono font-bold text-lg text-slate-700 bg-slate-100 w-8 h-8 flex items-center justify-center rounded-full mx-auto">
                            {wish.guestCount || 1}
                          </span>
                        </td>
                        <td className="p-4 align-top">
                          <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mb-2 italic text-slate-600 relative">
                            <span className="absolute -top-2 -left-1 text-slate-300 text-2xl">
                              “
                            </span>
                            {wish.message}
                          </div>
                          {wish.reply && (
                            <div className="flex gap-2 items-start mt-2 ml-4">
                              <div className="min-w-6 text-amber-500">
                                <Reply size={16} className="rotate-180" />
                              </div>
                              <div className="text-emerald-800 text-sm font-medium bg-emerald-50 p-2 rounded border border-emerald-100 w-full">
                                <span className="text-[10px] uppercase font-bold text-emerald-600 block mb-1">
                                  Balasan Anda:
                                </span>
                                {wish.reply}
                              </div>
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-center align-top">
                          <div className="flex flex-col gap-2 items-center">
                            <button
                              onClick={() => openActionModal(wish, "reply")}
                              className="p-2 w-full rounded text-blue-600 bg-blue-50 hover:bg-blue-100 flex items-center justify-center gap-2 text-xs font-bold"
                              title="Balas Ucapan"
                            >
                              <MessageCircle size={14} /> Balas
                            </button>
                            <button
                              onClick={() => openActionModal(wish, "edit")}
                              className="p-2 w-full rounded text-amber-600 bg-amber-50 hover:bg-amber-100 flex items-center justify-center gap-2 text-xs font-bold"
                              title="Edit Komentar Tamu"
                            >
                              <Edit size={14} /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={(e) => requestDeleteWish(e, wish)}
                              className="p-2 w-full rounded text-rose-600 bg-rose-50 hover:bg-rose-100 flex items-center justify-center gap-2 text-xs font-bold"
                              title="Hapus Ucapan"
                            >
                              <Trash2 size={14} /> Hapus
                            </button>
                            <button
                              onClick={() =>
                                toggleWishLike(wish.id, wish.isLiked || false)
                              }
                              className={`p-2 w-full rounded flex items-center justify-center gap-2 text-xs font-bold transition ${
                                wish.isLiked
                                  ? "bg-red-50 text-red-500"
                                  : "bg-slate-50 text-slate-400 hover:text-red-400"
                              }`}
                            >
                              <Heart
                                size={14}
                                fill={wish.isLiked ? "currentColor" : "none"}
                              />{" "}
                              {wish.isLiked ? "Liked" : "Like"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {wishes.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="p-8 text-center text-slate-400 italic"
                        >
                          Belum ada ucapan masuk.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {/* PAGINATION CONTROLS */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between p-4 border-t bg-slate-50">
                    <button
                      onClick={prevPage}
                      disabled={currentPage === 1}
                      className="px-4 py-2 bg-white border rounded text-sm font-bold flex items-center gap-2 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700"
                    >
                      <ChevronLeft size={16} /> Sebelumnya
                    </button>
                    <span className="text-xs font-bold text-slate-500">
                      Halaman {currentPage} dari {totalPages}
                    </span>
                    <button
                      onClick={nextPage}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 bg-white border rounded text-sm font-bold flex items-center gap-2 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700"
                    >
                      Selanjutnya <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "content" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-slate-800">
                  Pengaturan Tampilan
                </h3>
                <button
                  onClick={handleSaveConfig}
                  disabled={isSaving}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-emerald-700 transition"
                >
                  {isSaving ? (
                    <span className="animate-spin">⌛</span>
                  ) : (
                    <Save size={18} />
                  )}{" "}
                  Simpan
                </button>
              </div>

              {/* MUSIC SETTINGS - WITH GITHUB & FIREBASE UPLOAD */}
              <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6">
                <h4 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <Music size={20} className="text-amber-500" /> Musik Latar
                </h4>
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                      URL Audio / Upload MP3
                    </label>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <LinkIcon size={16} className="text-slate-400" />
                        </div>
                        <input
                          type="text"
                          value={localConfig.musicUrl}
                          onChange={handleMusicUrlChange}
                          className="w-full pl-10 p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-slate-50 text-slate-700"
                          placeholder="Paste Link (GitHub, dll) atau..."
                        />
                      </div>

                      {/* HIDDEN FILE INPUT */}
                      <input
                        id="audio-upload"
                        type="file"
                        accept="audio/mpeg, audio/mp3, audio/*"
                        className="hidden"
                        onChange={handleAudioUpload}
                      />
                      <button
                        onClick={() =>
                          document.getElementById("audio-upload")?.click()
                        }
                        disabled={isUploadingAudio}
                        className="bg-slate-100 text-slate-700 border border-slate-300 px-4 rounded-lg hover:bg-slate-200 transition font-bold text-xs flex items-center gap-2 disabled:opacity-50 whitespace-nowrap"
                      >
                        {isUploadingAudio ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <Upload size={16} />
                        )}
                        {isUploadingAudio ? "Uploading..." : "Upload File"}
                      </button>
                    </div>
                    {uploadError && (
                      <p className="text-[10px] text-red-500 mt-1 font-bold">
                        {uploadError}
                      </p>
                    )}
                    <p className="text-[10px] text-slate-400 mt-1">
                      Tips: Anda bisa langsung tempel link GitHub (cth:
                      github.com/.../lagu.mp3), sistem akan otomatis mengubahnya
                      agar bisa diputar.
                    </p>
                  </div>
                  <div className="bg-slate-100 p-4 rounded-lg border border-slate-200">
                    <p className="text-xs font-bold text-slate-500 mb-2">
                      Preview Musik:
                    </p>
                    <audio
                      key={localConfig.musicUrl}
                      controls
                      src={localConfig.musicUrl}
                      className="w-full h-8"
                    />
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { key: "showHero", label: "Hero Section (Depan)" },
                  { key: "showQuote", label: "Kutipan Ayat" },
                  { key: "showLoveStory", label: "Love Story" },
                  { key: "showCouple", label: "Profil Mempelai" },
                  { key: "showCountdown", label: "Countdown Timer" },
                  {
                    key: "showEvent",
                    label: "Info Acara (Pemberkatan/Resepsi)",
                  },
                  { key: "showGallery", label: "Galeri Foto" },
                  { key: "showLiveStream", label: "Live Streaming" },
                  { key: "showRsvp", label: "Form RSVP & Ucapan" },
                  { key: "showGift", label: "Wedding Gift (Rekening)" },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="bg-white p-4 rounded-xl border border-slate-200 flex justify-between items-center shadow-sm"
                  >
                    <span className="font-bold text-slate-700">
                      {item.label}
                    </span>
                    <button
                      onClick={() =>
                        setLocalConfig({
                          ...localConfig,
                          [item.key]: !localConfig[item.key as keyof AppConfig],
                        })
                      }
                      className={`transition-colors duration-300 ${
                        localConfig[item.key as keyof AppConfig]
                          ? "text-emerald-500"
                          : "text-slate-300"
                      }`}
                    >
                      {localConfig[item.key as keyof AppConfig] ? (
                        <ToggleRight size={40} />
                      ) : (
                        <ToggleLeft size={40} />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ... other tabs ... */}
          {activeTab === "sectionImages" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-slate-800">
                  Manajemen Foto Section
                </h3>
                <button
                  onClick={handleSaveConfig}
                  disabled={isSaving}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-emerald-700 transition"
                >
                  {isSaving ? (
                    <span className="animate-spin">⌛</span>
                  ) : (
                    <Save size={18} />
                  )}{" "}
                  Simpan Foto
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Hero Images Array */}
                {localConfig.sectionImages.hero.map((url, idx) => (
                  <div
                    key={`hero-${idx}`}
                    className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"
                  >
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                      Foto Hero {idx + 1} (Potrait 9:16)
                    </label>
                    <div className="aspect-[9/16] bg-slate-100 rounded-lg overflow-hidden border border-slate-200 mb-3 relative group">
                      {url ? (
                        <img
                          src={url}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-slate-300">
                          No Image
                        </div>
                      )}
                      {/* CHANGE 1: Light Overlay for Upload */}
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <input
                          type="file"
                          accept="image/*"
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          onChange={(e) =>
                            e.target.files &&
                            handleSectionImageUpload(
                              "hero",
                              e.target.files[0],
                              idx
                            )
                          }
                        />
                        <div className="text-emerald-900 flex flex-col items-center">
                          <Upload size={24} />
                          <span className="text-xs font-bold mt-1">Ganti</span>
                        </div>
                      </div>
                    </div>
                    {/* CHANGE 2: Light Input Background */}
                    <input
                      type="text"
                      value={url}
                      onChange={(e) =>
                        handleSectionImageUpdate("hero", e.target.value, idx)
                      }
                      className="w-full text-xs border border-slate-300 rounded p-2 text-slate-700 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="URL Gambar..."
                    />
                  </div>
                ))}

                {/* Other Single Images */}
                {[
                  {
                    key: "bride",
                    label: "Foto Mempelai Wanita (3:4)",
                    aspect: "aspect-[3/4]",
                  },
                  {
                    key: "groom",
                    label: "Foto Mempelai Pria (3:4)",
                    aspect: "aspect-[3/4]",
                  },
                  {
                    key: "countdownBg",
                    label: "Background Countdown",
                    aspect: "aspect-video",
                  },
                  {
                    key: "akadBg",
                    label: "Background Akad Nikah",
                    aspect: "aspect-video",
                  },
                  {
                    key: "resepsiBg",
                    label: "Background Resepsi",
                    aspect: "aspect-video",
                  },
                  {
                    key: "liveStreamBg",
                    label: "Background Live Stream",
                    aspect: "aspect-video",
                  },
                  {
                    key: "giftBg",
                    label: "Background Wedding Gift",
                    aspect: "aspect-video",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm"
                  >
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                      {item.label}
                    </label>
                    <div
                      className={`${item.aspect} bg-slate-100 rounded-lg overflow-hidden border border-slate-200 mb-3 relative group`}
                    >
                      {(localConfig.sectionImages as any)[item.key] ? (
                        <img
                          src={(localConfig.sectionImages as any)[item.key]}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-slate-300 font-bold">
                          No Image
                        </div>
                      )}
                      {/* CHANGE 1: Light Overlay for Upload */}
                      <div className="absolute inset-0 bg-white/80 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <input
                          type="file"
                          accept="image/*"
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          onChange={(e) =>
                            e.target.files &&
                            handleSectionImageUpload(
                              item.key,
                              e.target.files[0]
                            )
                          }
                        />
                        <div className="text-emerald-900 flex flex-col items-center">
                          <Upload size={24} />
                          <span className="text-xs font-bold mt-1">Ganti</span>
                        </div>
                      </div>
                    </div>
                    {/* CHANGE 2: Light Input Background */}
                    <input
                      type="text"
                      value={(localConfig.sectionImages as any)[item.key] || ""}
                      onChange={(e) =>
                        handleSectionImageUpdate(item.key, e.target.value)
                      }
                      className="w-full text-xs border border-slate-300 rounded p-2 text-slate-700 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                      placeholder="URL Gambar..."
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "text" && (
            <div className="space-y-6 pb-20">
              <div className="flex flex-col md:flex-row justify-between items-center sticky top-0 bg-slate-100 z-10 py-4 border-b border-slate-200">
                <div className="mb-2 md:mb-0">
                  <h3 className="text-2xl font-bold text-slate-800">
                    Edit Teks Undangan
                  </h3>
                  <p className="text-xs text-slate-500">
                    Ubah teks Bahasa Indonesia, lalu gunakan AI untuk terjemahan
                    Inggris otomatis.
                  </p>
                </div>
                <button
                  onClick={handleSaveContent}
                  disabled={isSaving}
                  className="bg-emerald-600 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 shadow-lg hover:bg-emerald-700 transition w-full md:w-auto justify-center"
                >
                  {isSaving ? (
                    <span className="animate-spin">⌛</span>
                  ) : (
                    <Save size={18} />
                  )}{" "}
                  Simpan Semua Perubahan
                </button>
              </div>

              {/* Iterate over sections from the MERGED content to ensure new keys show up */}
              {[
                "hero",
                "quote",
                "couple",
                "event",
                "liveStream",
                "gift",
                "opening",
                "footer",
              ].map((section) => (
                <div
                  key={section}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm"
                >
                  <button
                    onClick={() =>
                      setExpandedSection(
                        expandedSection === section ? null : section
                      )
                    }
                    className={`w-full flex justify-between items-center p-4 transition ${
                      expandedSection === section
                        ? "bg-emerald-50 text-emerald-900"
                        : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <span className="font-bold uppercase tracking-widest flex items-center gap-2">
                      {expandedSection === section ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                      SECTION: {section}
                    </span>
                  </button>

                  {expandedSection === section && (
                    <div className="p-4 space-y-6 border-t border-slate-100">
                      {/* Use localContent as source of truth. Since we used Smart Merge in App.tsx, this has all keys. */}
                      {Object.keys(localContent.id[section] || {}).map(
                        (key) => {
                          // Only render string fields (skip complex objects if any remain)
                          if (typeof localContent.id[section][key] !== "string")
                            return null;

                          return (
                            <div
                              key={key}
                              className="grid md:grid-cols-2 gap-6 pb-6 border-b border-slate-50 last:border-0 last:pb-0"
                            >
                              {/* INDONESIAN COLUMN */}
                              <div>
                                <label className="block text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">
                                  {key} (INDONESIA)
                                </label>
                                <textarea
                                  rows={
                                    key.includes("body") || key.includes("text")
                                      ? 3
                                      : 1
                                  }
                                  value={localContent.id[section][key]}
                                  onChange={(e) =>
                                    handleTextChange(
                                      "id",
                                      section,
                                      key,
                                      e.target.value
                                    )
                                  }
                                  className="w-full p-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition bg-white text-slate-800 font-medium"
                                />
                              </div>

                              {/* ENGLISH COLUMN */}
                              <div className="relative">
                                <div className="flex justify-between items-center mb-1">
                                  <label className="block text-xs font-bold text-amber-500 uppercase tracking-wider">
                                    {key} (INGGRIS)
                                  </label>
                                  <button
                                    onClick={() =>
                                      handleAutoTranslate(section, key)
                                    }
                                    className="text-[10px] bg-amber-100 text-amber-700 px-2 py-1 rounded-full flex items-center gap-1 hover:bg-amber-200 transition disabled:opacity-50"
                                    disabled={isTranslating}
                                  >
                                    <Sparkles size={10} />{" "}
                                    {isTranslating
                                      ? "Translating..."
                                      : "Auto Translate"}
                                  </button>
                                </div>
                                <textarea
                                  rows={
                                    key.includes("body") || key.includes("text")
                                      ? 3
                                      : 1
                                  }
                                  value={localContent.en[section][key]}
                                  onChange={(e) =>
                                    handleTextChange(
                                      "en",
                                      section,
                                      key,
                                      e.target.value
                                    )
                                  }
                                  className="w-full p-3 border border-amber-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition bg-amber-50/30 text-slate-700"
                                />
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* Love Story Special Editor */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                <div className="flex justify-between mb-4 border-b border-slate-100 pb-2">
                  <span className="font-bold text-emerald-900 uppercase flex items-center gap-2">
                    <Heart size={16} /> LOVE STORY MILESTONES
                  </span>
                </div>
                {localContent.id.loveStory.milestones.map(
                  (milestone: any, idx: number) => (
                    <div
                      key={idx}
                      className="mt-4 pt-4 border-t border-dashed border-slate-200 first:border-0 first:pt-0"
                    >
                      <span className="text-xs font-bold bg-slate-100 px-2 py-1 rounded text-slate-500 mb-2 inline-block">
                        Story #{idx + 1} ({milestone.year})
                      </span>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <input
                            value={milestone.title}
                            onChange={(e) => {
                              const newMilestones = [
                                ...localContent.id.loveStory.milestones,
                              ];
                              newMilestones[idx] = {
                                ...newMilestones[idx],
                                title: e.target.value,
                              };
                              setLocalContent({
                                ...localContent,
                                id: {
                                  ...localContent.id,
                                  loveStory: {
                                    ...localContent.id.loveStory,
                                    milestones: newMilestones,
                                  },
                                },
                              });
                            }}
                            className="w-full p-2 border rounded text-sm mb-2 font-bold"
                            placeholder="Judul (ID)"
                          />
                          <textarea
                            value={milestone.desc}
                            onChange={(e) => {
                              const newMilestones = [
                                ...localContent.id.loveStory.milestones,
                              ];
                              newMilestones[idx] = {
                                ...newMilestones[idx],
                                desc: e.target.value,
                              };
                              setLocalContent({
                                ...localContent,
                                id: {
                                  ...localContent.id,
                                  loveStory: {
                                    ...localContent.id.loveStory,
                                    milestones: newMilestones,
                                  },
                                },
                              });
                            }}
                            className="w-full p-2 border rounded text-sm"
                            placeholder="Cerita (ID)"
                            rows={3}
                          />
                        </div>
                        <div className="bg-amber-50/50 p-2 rounded">
                          <input
                            value={
                              localContent.en.loveStory.milestones[idx].title
                            }
                            onChange={(e) => {
                              const newMilestones = [
                                ...localContent.en.loveStory.milestones,
                              ];
                              newMilestones[idx] = {
                                ...newMilestones[idx],
                                title: e.target.value,
                              };
                              setLocalContent({
                                ...localContent,
                                en: {
                                  ...localContent.en,
                                  loveStory: {
                                    ...localContent.en.loveStory,
                                    milestones: newMilestones,
                                  },
                                },
                              });
                            }}
                            className="w-full p-2 border border-amber-200 rounded text-sm mb-2 font-bold bg-white"
                            placeholder="Title (EN)"
                          />
                          <textarea
                            value={
                              localContent.en.loveStory.milestones[idx].desc
                            }
                            onChange={(e) => {
                              const newMilestones = [
                                ...localContent.en.loveStory.milestones,
                              ];
                              newMilestones[idx] = {
                                ...newMilestones[idx],
                                desc: e.target.value,
                              };
                              setLocalContent({
                                ...localContent,
                                en: {
                                  ...localContent.en,
                                  loveStory: {
                                    ...localContent.en.loveStory,
                                    milestones: newMilestones,
                                  },
                                },
                              });
                            }}
                            className="w-full p-2 border border-amber-200 rounded text-sm bg-white"
                            placeholder="Story (EN)"
                            rows={3}
                          />
                        </div>
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          )}

          {activeTab === "gallery" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-slate-800">
                  Manajemen Galeri
                </h3>
                <button
                  onClick={handleSaveConfig}
                  disabled={isSaving}
                  className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-emerald-700 transition"
                >
                  {isSaving ? (
                    <span className="animate-spin">⌛</span>
                  ) : (
                    <Save size={18} />
                  )}{" "}
                  Simpan Galeri
                </button>
              </div>
              <div className="bg-white p-6 rounded-xl border border-slate-200 mb-6">
                <label className="block text-sm font-bold text-slate-700 mb-2">
                  Tambah Foto Baru
                </label>
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1 relative group">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="w-full border-2 border-dashed border-slate-300 rounded-lg p-3 text-center text-slate-500 group-hover:bg-slate-50 group-hover:border-emerald-400 transition flex items-center justify-center gap-2">
                      <Upload size={18} />{" "}
                      <span className="text-sm font-medium">
                        Upload dari Perangkat
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={newImageUrl}
                        onChange={handleImageUrlChange}
                        placeholder="Atau tempel URL gambar (GitHub/CDN)..."
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                      />
                    </div>
                    <button
                      onClick={handleAddImage}
                      disabled={!newImageUrl}
                      className="bg-emerald-900 text-white px-4 rounded-lg hover:bg-emerald-800 disabled:opacity-50"
                    >
                      <Check />
                    </button>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-2">
                  Tips: Anda bisa menempel link GitHub langsung (blob), sistem
                  akan otomatis mengubahnya menjadi CDN.
                </p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {localConfig.galleryImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative group aspect-[3/4] bg-slate-100 rounded-lg overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition"
                  >
                    <img
                      src={img}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => handleRemoveImage(idx)}
                        className="bg-white text-red-500 p-2 rounded-full hover:bg-red-500 hover:text-white transition transform hover:scale-110 shadow-lg"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>
                    <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition">
                      {idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODAL: DELETE CONFIRMATION */}
      {wishToDelete && (
        <div className="fixed inset-0 z-[210] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-up">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl border border-rose-200 text-center">
            <div className="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              Hapus Ucapan?
            </h3>
            <p className="text-slate-600 mb-6 text-sm">
              Apakah Anda yakin ingin menghapus ucapan dari{" "}
              <span className="font-bold text-slate-800">
                "{wishToDelete.name}"
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setWishToDelete(null)}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg font-bold hover:bg-slate-200 transition"
              >
                Batal
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700 transition shadow-lg hover:shadow-rose-500/30"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REPLY OR EDIT WISH */}
      {editingWish && (
        <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-up">
          <div className="bg-white rounded-xl p-6 w-full max-w-lg shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                {modalMode === "reply" ? (
                  <MessageCircle className="text-blue-500" />
                ) : (
                  <Edit className="text-amber-500" />
                )}
                {modalMode === "reply" ? "Balas Ucapan" : "Edit Ucapan"}
              </h3>
              <button
                onClick={() => setEditingWish(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>

            {modalMode === "edit" && (
              <div className="mb-6 bg-amber-50 p-4 rounded-lg border border-amber-100">
                <label className="block text-xs font-bold text-amber-700 mb-2 uppercase tracking-wide">
                  Pesan Asli (Dari {editingWish.name})
                </label>
                <textarea
                  className="w-full bg-white border border-amber-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none text-slate-900"
                  rows={4}
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                />
                <p className="text-[10px] text-amber-600/70 mt-2 italic">
                  *Edit hanya jika terdapat kata-kata yang tidak pantas atau
                  typo.
                </p>
              </div>
            )}

            {modalMode === "reply" && (
              <div className="mb-6 p-4 bg-slate-50 rounded-lg border border-slate-100">
                <p className="text-xs font-bold text-slate-500 mb-1">
                  Pesan {editingWish.name}:
                </p>
                <p className="italic text-slate-700">"{editingWish.message}"</p>
              </div>
            )}

            <div className="mb-6">
              <label className="block text-xs font-bold text-emerald-700 mb-2 uppercase tracking-wide">
                Balasan Mempelai
              </label>
              <textarea
                className="w-full bg-emerald-50 border border-emerald-300 p-3 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none text-emerald-900"
                rows={3}
                placeholder="Tulis ucapan terima kasih disini..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setEditingWish(null)}
                className="px-5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-bold transition"
              >
                Batal
              </button>
              <button
                onClick={handleSaveWishAction}
                className="px-5 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-bold shadow-lg hover:shadow-xl transition flex items-center gap-2"
              >
                <Check size={18} /> Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDIT GUEST */}
      {editingGuest && (
        <div className="fixed inset-0 z-[220] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-up">
          <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl border border-slate-200">
            <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Edit className="text-amber-500" /> Edit Tamu
              </h3>
              <button
                onClick={() => setEditingGuest(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Gelar (Sapaan)
                </label>
                <select
                  value={editGuestTitle}
                  onChange={(e) => setEditGuestTitle(e.target.value)}
                  className="w-full p-2 border rounded text-sm bg-white text-slate-800"
                >
                  <option value="Bapak">Bapak</option>
                  <option value="Ibu">Ibu</option>
                  <option value="Bapak/Ibu">Bapak/Ibu</option>
                  <option value="Saudara/i">Saudara/i</option>
                  <option value="Keluarga">Keluarga</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  value={editGuestName}
                  onChange={(e) => setEditGuestName(e.target.value)}
                  className="w-full p-2 border rounded text-sm bg-white text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                  No WhatsApp
                </label>
                <input
                  type="text"
                  value={editGuestPhone}
                  onChange={(e) => setEditGuestPhone(e.target.value)}
                  className="w-full p-2 border rounded text-sm bg-white text-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setEditingGuest(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-bold transition"
              >
                Batal
              </button>
              <button
                onClick={handleUpdateGuest}
                className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-bold shadow transition"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DELETE GUEST CONFIRMATION (NEW) */}
      {guestToDelete && (
        <div className="fixed inset-0 z-[210] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-up">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl border border-rose-200 text-center">
            <div className="w-16 h-16 bg-rose-100 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-800 mb-2">
              Hapus Tamu?
            </h3>
            <p className="text-slate-600 mb-6 text-sm">
              Apakah data{" "}
              <span className="font-bold text-slate-800">
                {guestToDelete.name}
              </span>{" "}
              Mau di hapus?
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setGuestToDelete(null)}
                className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg font-bold hover:bg-slate-200 transition"
              >
                Batal
              </button>
              <button
                onClick={confirmDeleteGuest}
                className="px-4 py-2 bg-rose-600 text-white rounded-lg font-bold hover:bg-rose-700 transition shadow-lg hover:shadow-rose-500/30"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
