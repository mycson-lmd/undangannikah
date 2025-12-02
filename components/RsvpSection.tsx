

import React, { useState, useEffect } from 'react';
import { Send, Sparkles, RefreshCw, Heart, CheckCircle2, X, Users, Minus, Plus, ChevronLeft, ChevronRight, MessageSquare, Maximize2 } from 'lucide-react';
import { generateWeddingWish } from '../services/geminiService';
import { addNewWish, subscribeToWishes } from '../services/firebaseConfig';
import { AttendanceStatus, GuestWish, Language } from '../types';

const SectionHeader: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <div className="text-center mb-16 fade-in-up px-4">
    <h2 className="text-3xl md:text-5xl font-cinzel mb-4 font-bold text-slate-800">{title}</h2>
    <div className="flex justify-center items-center gap-2 mb-4">
        <span className="h-[1px] w-12 bg-emerald-900"></span>
        <span className="text-lg text-emerald-900">✦</span>
        <span className="h-[1px] w-12 bg-emerald-900"></span>
    </div>
    <p className="mt-4 text-lg font-body italic text-slate-600">{subtitle}</p>
  </div>
);

// Explicitly type WishCard component
const WishCard: React.FC<{ wish: GuestWish }> = ({ wish }) => (
  <div className="p-5 bg-slate-50 rounded-xl border border-slate-200 hover:border-emerald-200 transition-colors relative animate-fade-in-up">
      {wish.isLiked && (
          <div className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] px-2 py-1 rounded-full flex items-center gap-1 shadow">
              <Heart size={10} fill="currentColor" /> Liked
          </div>
      )}
      
      <div className="flex justify-between items-start mb-3">
          <div>
              <h4 className="font-bold text-emerald-950 font-cinzel text-base flex items-center gap-2">
                  {wish.name}
                  {wish.guestCount && wish.guestCount > 1 && (
                      <span className="text-[10px] text-slate-500 font-sans flex items-center bg-white px-1.5 py-0.5 rounded border border-slate-200 shadow-sm">
                          <Users size={10} className="mr-1" /> {wish.guestCount}
                      </span>
                  )}
              </h4>
          </div>
          <div className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
              wish.attendance === AttendanceStatus.Hadir ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
              wish.attendance === AttendanceStatus.TidakHadir ? 'bg-rose-100 text-rose-800 border-rose-200' :
              'bg-amber-100 text-amber-800 border-amber-200'
          }`}>
              {wish.attendance}
          </div>
      </div>
      {/* Changed text size to base and color to slate-800 for better visibility */}
      <p className="text-slate-800 text-base font-body leading-relaxed font-medium">"{wish.message}"</p>
      
      {/* Admin Reply Display */}
      {wish.reply && (
          <div className="mt-4 pt-3 border-t border-slate-200 flex gap-3">
               <div className="min-w-4 text-amber-500 mt-1"><MessageSquare size={14} className="rotate-180" /></div>
               <div className="text-sm bg-white p-3 rounded-lg border border-emerald-100 text-emerald-900 italic w-full shadow-sm">
                   <span className="font-bold text-emerald-950 not-italic block mb-1 text-xs uppercase tracking-widest">Respon Mempelai</span>
                   {wish.reply}
               </div>
          </div>
      )}

      <div className="mt-3 text-[10px] text-slate-500 text-right font-medium">
          {wish.timestamp instanceof Date ? wish.timestamp.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : 'Baru saja'}
      </div>
  </div>
);

export const RsvpSection: React.FC<{ data: any, lang: Language }> = ({ data, lang }) => {
  const t = data;
  const [name, setName] = useState('');
  const [guestCount, setGuestCount] = useState(1);
  const [attendance, setAttendance] = useState<AttendanceStatus>(AttendanceStatus.Hadir);
  const [message, setMessage] = useState('');
  const [wishes, setWishes] = useState<GuestWish[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Modal & Pagination State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;
  
  // AI State
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [aiRelationship, setAiRelationship] = useState('Teman Dekat');
  const [aiTone, setAiTone] = useState('Formal & Sopan');
  const [showAiPanel, setShowAiPanel] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToWishes((fetchedWishes) => {
        setWishes(fetchedWishes);
    });
    return () => unsubscribe();
  }, []);

  // Prevent scrolling on body when modal is open
  useEffect(() => {
    if (isModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isModalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    setIsSubmitting(true);
    
    try {
        await addNewWish({
            name,
            attendance,
            guestCount,
            message,
        });
        
        setShowSuccess(true);
        setName('');
        setGuestCount(1);
        setMessage('');
        setTimeout(() => setShowSuccess(false), 5000);

    } catch (error) {
        console.error("Error submitting wish:", error);
        alert("Gagal mengirim ucapan. Pastikan koneksi internet lancar.");
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleAiGenerate = async () => {
    if (!name) {
      alert(lang === 'id' ? "Mohon isi nama Anda terlebih dahulu." : "Please enter your name first.");
      return;
    }
    setIsGeneratingAI(true);
    try {
      const generatedWish = await generateWeddingWish(aiRelationship, aiTone, name, lang);
      setMessage(generatedWish);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const getStatusLabel = (status: AttendanceStatus) => {
     switch(status) {
         case AttendanceStatus.Hadir: return t.options.attend;
         case AttendanceStatus.TidakHadir: return t.options.absent;
         case AttendanceStatus.Ragu: return t.options.maybe;
         default: return status;
     }
  };

  // Preview List: Show 10 items instead of 4
  const previewWishes = wishes.slice(0, 10);

  // Modal Pagination Logic
  const totalPages = Math.ceil(wishes.length / itemsPerPage);
  const modalWishes = wishes.slice(
    (currentPage - 1) * itemsPerPage, 
    currentPage * itemsPerPage
  );

  return (
    <section className="py-24 bg-slate-50 relative overflow-hidden">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-emerald-900/10 to-transparent"></div>
      <div className="container mx-auto px-4 relative z-10 max-w-6xl">
        <SectionHeader title={t.title} subtitle={t.subtitle} />
        
        {/* Changed items-stretch to items-start to prevent stretching to invalid heights */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
            
            {/* LEFT COLUMN: FORM */}
            <div className="w-full lg:w-5/12 animate-fade-in-up flex flex-col">
                <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-emerald-900/5 relative overflow-hidden flex flex-col">
                    <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-600"></div>
                    
                    <h3 className="font-cinzel font-bold text-xl text-emerald-900 mb-6 flex items-center gap-2">
                        <Send size={20} className="text-amber-500" /> {t.title}
                    </h3>

                    {showSuccess ? (
                        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-6 rounded-xl text-center animate-fade-in-up flex flex-col items-center justify-center min-h-[300px]">
                            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-3">
                                <CheckCircle2 size={32} />
                            </div>
                            <h4 className="font-bold text-lg mb-1">Terima Kasih!</h4>
                            <p className="text-sm">Ucapan dan konfirmasi kehadiran Anda telah kami terima.</p>
                        </div>
                    ) : (
                        <form onSubmit={handleSubmit} className="space-y-5 flex-1 flex flex-col">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.form_name}</label>
                                {/* Fixed input color to slate-900 */}
                                <input 
                                    type="text" 
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition text-slate-900 font-medium placeholder:text-slate-400"
                                    placeholder={t.placeholder_name}
                                    required
                                />
                            </div>

                            {/* GUEST COUNT INPUT */}
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{lang === 'id' ? 'Jumlah Tamu' : 'Number of Guests'}</label>
                                <div className="flex items-center gap-4">
                                    <button 
                                        type="button" 
                                        onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                                        className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition"
                                    >
                                        <Minus size={18} />
                                    </button>
                                    <div className="flex-1 text-center font-cinzel font-bold text-2xl text-emerald-900">
                                        {guestCount}
                                    </div>
                                    <button 
                                        type="button" 
                                        onClick={() => setGuestCount(guestCount + 1)}
                                        className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center hover:bg-emerald-200 transition"
                                    >
                                        <Plus size={18} />
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">{t.form_attend}</label>
                                <div className="grid grid-cols-3 gap-2">
                                    {[AttendanceStatus.Hadir, AttendanceStatus.TidakHadir, AttendanceStatus.Ragu].map((status) => (
                                        <button
                                            key={status}
                                            type="button"
                                            onClick={() => setAttendance(status)}
                                            className={`py-2 px-1 text-[10px] md:text-xs font-bold uppercase rounded-lg border transition-all duration-300 ${
                                                attendance === status 
                                                ? 'bg-emerald-900 text-amber-400 border-emerald-900 shadow-md transform scale-105' 
                                                : 'bg-white text-slate-500 border-slate-200 hover:border-emerald-300'
                                            }`}
                                        >
                                            {getStatusLabel(status)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex-1">
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">{t.form_wish}</label>
                                    <button 
                                        type="button"
                                        onClick={() => setShowAiPanel(!showAiPanel)}
                                        className="text-[10px] flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded-full hover:bg-amber-100 transition"
                                    >
                                        <Sparkles size={10} /> {showAiPanel ? t.ai_btn_close : t.ai_btn_open}
                                    </button>
                                </div>

                                {/* AI Panel */}
                                {showAiPanel && (
                                    <div className="bg-amber-50/50 p-3 rounded-lg border border-amber-100 mb-3 animate-fade-in-up">
                                        <h4 className="text-xs font-bold text-amber-700 mb-2 flex items-center gap-1"><Sparkles size={12} /> {t.ai_title}</h4>
                                        <div className="grid grid-cols-2 gap-2 mb-2">
                                            <select 
                                                className="text-xs p-2 rounded border border-amber-200 bg-white text-slate-700"
                                                value={aiRelationship}
                                                onChange={(e) => setAiRelationship(e.target.value)}
                                            >
                                                {Object.entries(t.relations).map(([k, v]) => (
                                                    <option key={k} value={String(v)}>{String(v)}</option>
                                                ))}
                                            </select>
                                            <select 
                                                className="text-xs p-2 rounded border border-amber-200 bg-white text-slate-700"
                                                value={aiTone}
                                                onChange={(e) => setAiTone(e.target.value)}
                                            >
                                                {Object.entries(t.tones).map(([k, v]) => (
                                                    <option key={k} value={String(v)}>{String(v)}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <button 
                                            type="button"
                                            onClick={handleAiGenerate}
                                            disabled={isGeneratingAI}
                                            className="w-full py-1.5 bg-amber-500 text-white text-xs font-bold rounded shadow hover:bg-amber-600 transition disabled:opacity-50 flex items-center justify-center gap-2"
                                        >
                                            {isGeneratingAI ? <RefreshCw size={12} className="animate-spin" /> : <Sparkles size={12} />}
                                            {isGeneratingAI ? t.ai_generating : t.ai_generate}
                                        </button>
                                    </div>
                                )}

                                {/* Fixed textarea input color to slate-900 */}
                                <textarea 
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition h-32 resize-none text-sm text-slate-900 font-medium placeholder:text-slate-400"
                                    placeholder={t.placeholder_wish}
                                    required
                                />
                            </div>

                            <button 
                                type="submit" 
                                disabled={isSubmitting}
                                className="w-full py-4 bg-emerald-900 text-amber-400 font-cinzel font-bold tracking-widest uppercase rounded-lg shadow-lg hover:bg-emerald-800 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-70 flex items-center justify-center gap-2"
                            >
                                {isSubmitting ? <RefreshCw className="animate-spin" /> : <Send size={18} />}
                                {isSubmitting ? t.btn_sending : t.btn_submit}
                            </button>
                        </form>
                    )}
                </div>
            </div>

            {/* RIGHT COLUMN: WISHES LIST */}
            {/* Added fixed height (h-[600px]) to make it standard and prevent it from stretching too far */}
            <div className="w-full lg:w-7/12 flex flex-col h-[600px]">
                 <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-emerald-900/5 relative h-full flex flex-col">
                     <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-600 via-emerald-400 to-emerald-600"></div>

                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-cinzel font-bold text-xl text-emerald-900 flex items-center gap-2">
                            <MessageSquare size={20} className="text-amber-500" /> {t.wishes_title} 
                            <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">{wishes.length}</span>
                        </h3>
                    </div>

                    <div className="flex-1 relative flex flex-col min-h-0">
                        {/* Wishes List Container - Fixed standard height */}
                        <div className="overflow-y-auto pr-2 pb-2 custom-scrollbar scroll-smooth space-y-4 flex-1 h-full">
                            {previewWishes.length > 0 ? (
                                previewWishes.map((wish) => (
                                <WishCard key={wish.id} wish={wish} />
                                ))
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 min-h-[300px]">
                                    <MessageSquare size={48} className="text-slate-300 mb-4" />
                                    <p className="text-slate-500 font-bold mb-1">Belum ada ucapan</p>
                                    <p className="text-slate-400 text-sm italic">Jadilah yang pertama memberikan doa restu!</p>
                                </div>
                            )}
                        </div>
                        
                        {/* Gradient Fade Indicator */}
                        {previewWishes.length > 3 && (
                            <div className="absolute bottom-0 left-0 right-2 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none opacity-80 rounded-b-xl z-10"></div>
                        )}
                    </div>
                    
                    {/* View All Button */}
                    {wishes.length > 10 && (
                        <div className="mt-6 pt-4 border-t border-slate-100 z-20 relative bg-white">
                            <button 
                                onClick={() => { setIsModalOpen(true); setCurrentPage(1); }}
                                className="w-full py-3 bg-slate-50 border border-emerald-200 text-emerald-800 font-bold rounded-xl shadow-sm hover:bg-emerald-50 hover:border-emerald-400 hover:text-emerald-900 transition flex items-center justify-center gap-2 group"
                            >
                                <Maximize2 size={16} className="group-hover:scale-110 transition-transform" /> 
                                {lang === 'id' ? 'Lihat Semua Ucapan' : 'View All Wishes'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>

      {/* MODAL OVERLAY - VIEW ALL WISHES */}
      {isModalOpen && (
          <div className="fixed inset-0 z-[200] bg-emerald-950/90 backdrop-blur-md flex flex-col animate-fade-in-up">
              {/* Modal Header */}
              <div className="bg-white px-6 py-4 flex justify-between items-center shadow-lg z-10">
                  <div>
                      <h3 className="font-cinzel font-bold text-xl text-emerald-900">{t.wishes_title}</h3>
                      <p className="text-xs text-slate-500">Total {wishes.length} ucapan</p>
                  </div>
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 flex items-center justify-center transition"
                  >
                      <X size={24} />
                  </button>
              </div>

              {/* Modal Body - Scrollable */}
              <div className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-100">
                  <div className="max-w-3xl mx-auto space-y-4">
                      {modalWishes.map((wish) => (
                          <WishCard key={wish.id} wish={wish} />
                      ))}
                  </div>
              </div>

              {/* Modal Footer - Pagination */}
              {totalPages > 1 && (
                  <div className="bg-white px-6 py-4 border-t border-slate-200 z-10">
                      <div className="max-w-3xl mx-auto flex justify-between items-center">
                          <button 
                              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                              disabled={currentPage === 1}
                              className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-800 font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-100 transition flex items-center gap-2"
                          >
                              <ChevronLeft size={18} /> {lang === 'id' ? 'Sebelumnya' : 'Prev'}
                          </button>
                          
                          <span className="text-sm font-bold text-slate-600">
                              Page {currentPage} of {totalPages}
                          </span>
                          
                          <button 
                              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                              disabled={currentPage === totalPages}
                              className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-800 font-bold disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-100 transition flex items-center gap-2"
                          >
                              {lang === 'id' ? 'Selanjutnya' : 'Next'} <ChevronRight size={18} />
                          </button>
                      </div>
                  </div>
              )}
          </div>
      )}
    </section>
  );
};