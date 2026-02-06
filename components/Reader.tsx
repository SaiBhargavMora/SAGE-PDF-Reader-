
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Moon, Star, Layout, Menu, Sun, X, Check, MousePointer2 } from 'lucide-react';
import { Book, Bookmark } from '../types';

interface ReaderProps {
  book: Book;
  onExit: () => void;
  showToast: (msg: string) => void;
  onAddBookmark: (bookmark: Bookmark) => void;
  bookmarks: Bookmark[];
  nightMode: boolean;
  onToggleNightMode: () => void;
}

export const Reader: React.FC<ReaderProps> = ({ 
  book, 
  onExit, 
  showToast, 
  onAddBookmark, 
  bookmarks,
  nightMode,
  onToggleNightMode
}) => {
  const [currentPage, setCurrentPage] = useState(0);
  const [showControls, setShowControls] = useState(false);
  const [highlightMode, setHighlightMode] = useState(false);
  const [showBookmarkDialog, setShowBookmarkDialog] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');
  const [tempCoords, setTempCoords] = useState<{ x: number, y: number } | null>(null);
  
  const containerRef = useRef<HTMLDivElement>(null);

  const handleNext = () => {
    if (currentPage < book.pages.length - 1) {
      setCurrentPage(prev => prev + 1);
    } else {
      showToast("End of document reached");
    }
  };

  const handlePrev = () => {
    if (currentPage > 0) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleImageClick = (e: React.MouseEvent) => {
    if (highlightMode && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setTempCoords({ x, y });
      setShowBookmarkDialog(true);
      setHighlightMode(false);
      e.stopPropagation();
    } else {
      setShowControls(!showControls);
    }
  };

  const handleSaveBookmark = () => {
    const newBookmark: Bookmark = {
      id: Math.random().toString(36).substr(2, 9),
      bookId: book.id,
      bookTitle: book.title,
      pageIndex: currentPage,
      note: bookmarkNote || `Highlight at Page ${currentPage + 1}`,
      timestamp: Date.now(),
      x: tempCoords?.x,
      y: tempCoords?.y
    };
    onAddBookmark(newBookmark);
    showToast("Bookmark created at specific location");
    setShowBookmarkDialog(false);
    setBookmarkNote('');
    setTempCoords(null);
  };

  const pageHighlights = bookmarks.filter(b => b.bookId === book.id && b.pageIndex === currentPage);
  const currentPageUrl = book.pages[currentPage];
  const isPDF = book.type === 'PDF' || currentPageUrl?.includes('data:application/pdf');

  return (
    <div className={`fixed inset-0 z-50 transition-colors duration-500 flex flex-col ${nightMode ? 'bg-[#0F0F0F]' : 'bg-zinc-100'}`}>
      {/* Top Overlay Controls */}
      <motion.div 
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: showControls ? 0 : -60, opacity: showControls ? 1 : 0 }}
        className="fixed top-0 inset-x-0 h-16 bg-black/90 backdrop-blur-xl z-[60] flex items-center justify-between px-6 text-white border-b border-white/5"
      >
        <div className="flex items-center gap-3">
          <button 
            onClick={(e) => { e.stopPropagation(); onExit(); }} 
            className="flex items-center justify-center w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full active:scale-90 transition-all"
            aria-label="Exit Reader"
          >
            <X size={20} />
          </button>
          <div className="flex flex-col">
            <h3 className="text-sm font-bold truncate max-w-[180px] leading-none mb-0.5">{book.title}</h3>
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest">Page {currentPage + 1}</span>
          </div>
        </div>
        <button className="p-2 -mr-2 active:scale-90 transition-transform">
          <Menu size={24} />
        </button>
      </motion.div>

      {/* Reader Viewport */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center p-2 md:p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ x: 200, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -200, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-full h-full flex items-center justify-center select-none relative"
            drag={highlightMode ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.4}
            onDragEnd={(e, info) => {
              if (info.offset.x < -60) handleNext();
              if (info.offset.x > 60) handlePrev();
            }}
          >
            <div 
              ref={containerRef}
              onClick={handleImageClick}
              className={`relative max-w-full max-h-full rounded-2xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.3)] transition-all duration-700 cursor-crosshair flex items-center justify-center bg-white ${nightMode && !isPDF ? 'invert brightness-[0.8] contrast-[1.2] shadow-white/5' : ''}`}
            >
              {isPDF ? (
                <div className="w-full h-full flex flex-col bg-white">
                   <object
                    data={currentPageUrl}
                    type="application/pdf"
                    className="w-full h-full"
                  >
                    <div className="p-10 text-center flex flex-col items-center gap-4 text-zinc-500">
                      <Layout size={48} />
                      <p className="font-bold">Enhanced Viewer Active</p>
                      <button 
                        onClick={() => window.open(currentPageUrl, '_blank')}
                        className="bg-[#2E7D32] text-white px-6 py-2 rounded-full font-bold shadow-lg"
                      >
                        Open Full View
                      </button>
                    </div>
                  </object>
                </div>
              ) : (
                <img 
                  src={currentPageUrl} 
                  alt={`Page ${currentPage + 1}`}
                  className="max-w-full max-h-full object-contain pointer-events-none"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = 'https://via.placeholder.com/800x1200?text=SAGE+Loading+Error';
                  }}
                />
              )}
              
              {/* Highlight Markers */}
              {!isPDF && pageHighlights.map(h => (
                <motion.div
                  key={h.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute w-10 h-10 -translate-x-1/2 -translate-y-1/2 bg-[#2E7D32]/40 border-2 border-white rounded-full flex items-center justify-center shadow-2xl backdrop-blur-sm"
                  style={{ left: `${h.x}%`, top: `${h.y}%` }}
                >
                   <div className="w-2.5 h-2.5 bg-white rounded-full animate-pulse shadow-sm" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
        
        {/* Simple Navigation Zones */}
        {!highlightMode && (
          <>
            <div className="absolute inset-y-0 left-0 w-24 z-10 cursor-w-resize" onClick={(e) => { e.stopPropagation(); handlePrev(); }} />
            <div className="absolute inset-y-0 right-0 w-24 z-10 cursor-e-resize" onClick={(e) => { e.stopPropagation(); handleNext(); }} />
          </>
        )}

        {/* Highlight Mode Hint */}
        {highlightMode && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute top-20 bg-[#2E7D32] text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-2xl z-[70] flex items-center gap-3 backdrop-blur-md"
          >
            <MousePointer2 size={16} className="animate-bounce" />
            Mark a Point of Interest
          </motion.div>
        )}
      </div>

      {/* Reader Settings Panel (Auto-hides) */}
      <motion.div
        initial={{ y: 200 }}
        animate={{ y: showControls ? 0 : 200 }}
        className={`fixed bottom-0 inset-x-0 bg-white shadow-[0_-15px_50px_rgba(0,0,0,0.15)] rounded-t-[40px] p-8 pb-12 z-[60] flex flex-col gap-8 transition-colors duration-500 ${nightMode ? 'bg-[#1A1A1A] border-t border-white/5' : ''}`}
      >
        <div className="flex items-center justify-between text-zinc-400">
           <span className="text-[10px] font-black uppercase tracking-[0.2em]">{currentPage + 1} / {book.pages.length}</span>
           <div className="h-1.5 w-16 bg-zinc-200 rounded-full mx-auto opacity-50" />
           <span className="text-[10px] font-black uppercase tracking-[0.2em]">{book.type} MODE</span>
        </div>

        <div className="px-4">
          <input 
            type="range" 
            min="0" 
            max={book.pages.length - 1} 
            value={currentPage}
            onChange={(e) => setCurrentPage(parseInt(e.target.value))}
            className="w-full h-2 bg-zinc-100 rounded-full appearance-none outline-none accent-[#2E7D32] shadow-inner"
          />
        </div>

        <div className="grid grid-cols-3 gap-5">
          <button 
            onClick={(e) => { e.stopPropagation(); setHighlightMode(!highlightMode); setShowControls(false); }}
            disabled={isPDF}
            className={`flex flex-col items-center gap-3 p-4 rounded-3xl active:scale-95 transition-all ${highlightMode ? 'bg-[#2E7D32] text-white shadow-lg' : (nightMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-50 text-zinc-600')} ${isPDF ? 'opacity-20 grayscale' : ''}`}
          >
            <Star size={24} className={highlightMode ? 'fill-white' : ''} />
            <span className="text-[10px] font-black tracking-wider uppercase">Mark</span>
          </button>
          <button 
             onClick={(e) => { e.stopPropagation(); onToggleNightMode(); }}
             className={`flex flex-col items-center gap-3 p-4 rounded-3xl active:scale-95 transition-all ${nightMode ? 'bg-[#2E7D32] text-white shadow-lg shadow-[#2E7D32]/20' : 'bg-zinc-50 text-zinc-600'}`}
          >
            {/* Using Moon icon as requested for the toggle */}
            {nightMode ? <Sun size={24} /> : <Moon size={24} />}
            <span className="text-[10px] font-black tracking-wider uppercase">{nightMode ? 'Light' : 'Night'}</span>
          </button>
          <button className={`flex flex-col items-center gap-3 p-4 rounded-3xl active:scale-95 transition-all ${nightMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-50 text-zinc-600'}`}>
            <Layout size={24} />
            <span className="text-[10px] font-black tracking-wider uppercase">Grid</span>
          </button>
        </div>
      </motion.div>

      {/* Bookmark Dialog */}
      <AnimatePresence>
        {showBookmarkDialog && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-md flex items-center justify-center p-8"
            onClick={() => { setShowBookmarkDialog(false); setTempCoords(null); }}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              className="bg-white rounded-[40px] p-8 w-full max-w-sm shadow-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-zinc-900 tracking-tight">Add Context</h3>
                <button onClick={() => { setShowBookmarkDialog(false); setTempCoords(null); }} className="text-zinc-300 hover:text-zinc-500 transition-colors">
                  <X size={24} />
                </button>
              </div>
              <p className="text-xs text-zinc-400 mb-6 font-bold uppercase tracking-widest leading-relaxed">Page {currentPage + 1} Highlight</p>
              <textarea
                value={bookmarkNote}
                onChange={(e) => setBookmarkNote(e.target.value)}
                placeholder="Why is this point significant?"
                className="w-full h-40 bg-zinc-50 rounded-3xl p-5 text-sm font-medium outline-none border-2 border-transparent focus:border-[#2E7D32]/10 focus:bg-white transition-all resize-none leading-relaxed"
                autoFocus
              />
              <button 
                onClick={handleSaveBookmark}
                className="w-full mt-6 bg-[#2E7D32] text-white py-4 rounded-[28px] font-black flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all tracking-wider text-xs uppercase"
              >
                <Check size={18} />
                Save Intelligence
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
