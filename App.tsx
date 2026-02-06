
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Home } from './components/Home';
import { Processing } from './components/Processing';
import { Reader } from './components/Reader';
import { Toast } from './components/Toast';
import { Login } from './components/Login';
import { AppView, Book, Bookmark } from './types';
import { MOCK_BOOKS, SMART_CRAFTED_BOOK } from './constants';
import { AnimatePresence, motion } from 'framer-motion';
import { Layout, Search, Star, Compass, History } from 'lucide-react';

interface ReaderSettings {
  nightMode: boolean;
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>('LOGIN');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [customBooks, setCustomBooks] = useState<Book[]>([]);
  
  // Persistent reader settings across sessions
  const [readerSettings, setReaderSettings] = useState<ReaderSettings>({
    nightMode: false
  });
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const handleLogin = () => {
    setCurrentView('HOME');
    if (audioRef.current) {
      // Play minimal vibe music
      audioRef.current.currentTime = 0;
      audioRef.current.play().then(() => {
        // Stop music after 4 seconds for a "startup chime" effect
        setTimeout(() => {
          if (audioRef.current) {
            // Optional: Fade out effect
            const fadeOut = setInterval(() => {
              if (audioRef.current && audioRef.current.volume > 0.1) {
                audioRef.current.volume -= 0.1;
              } else {
                if (audioRef.current) {
                  audioRef.current.pause();
                  audioRef.current.volume = 1.0; // Reset for next time
                }
                clearInterval(fadeOut);
              }
            }, 100);
          }
        }, 3500); // Start fade after 3.5s to end at ~4s
      }).catch(e => {
        console.log('Music blocked or failed', e);
      });
    }
  };

  const handleStartIntelligence = async (input: string | File[]) => {
    setCurrentView('PROCESSING');
    await new Promise(r => setTimeout(r, 2000));

    if (Array.isArray(input)) {
      const processedPages = await Promise.all(input.map(file => {
        return new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
      }));

      const isFirstPdf = input[0].type === 'application/pdf';
      const newBook: Book = {
        id: Math.random().toString(36).substr(2, 9),
        title: input[0].name.split('.')[0] || "My Document",
        type: isFirstPdf ? 'PDF' : 'IMAGE',
        coverUrl: isFirstPdf 
          ? 'https://img.icons8.com/color/480/pdf-2.png' 
          : processedPages[0],
        pages: processedPages
      };

      setCustomBooks(prev => [newBook, ...prev]);
      setSelectedBook(newBook);
    } else {
      const craftedBook: Book = {
        ...SMART_CRAFTED_BOOK,
        id: `url-${Date.now()}`,
        title: input.length > 20 ? `Analysis: ${input.slice(0, 15)}...` : input
      };
      setCustomBooks(prev => [craftedBook, ...prev]);
      setSelectedBook(craftedBook);
    }
  };

  const handleProcessingComplete = () => {
    setCurrentView('READER');
  };

  const handleSelectBook = (book: Book) => {
    setSelectedBook(book);
    setCurrentView('READER');
  };

  const handleExitReader = () => {
    setCurrentView('HOME');
    setSelectedBook(null);
  };

  const handleAddBookmark = (bookmark: Bookmark) => {
    setBookmarks(prev => [bookmark, ...prev]);
  };

  const toggleNightMode = () => {
    setReaderSettings(prev => ({ ...prev, nightMode: !prev.nightMode }));
  };

  const filteredBookmarks = bookmarks.filter(b => 
    b.note.toLowerCase().includes(searchQuery.toLowerCase()) || 
    b.bookTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="relative w-full h-screen max-w-[500px] mx-auto overflow-hidden bg-[#FAFAFA] shadow-2xl flex flex-col font-sans">
      <audio 
        ref={audioRef} 
        src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3" 
      />

      <AnimatePresence mode="wait">
        {currentView === 'LOGIN' && (
          <motion.div key="login" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full">
            <Login onLogin={handleLogin} />
          </motion.div>
        )}

        {currentView === 'HOME' && (
          <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full">
            <Home 
              onStartIntelligence={handleStartIntelligence} 
              onSelectBook={handleSelectBook} 
              customBooks={customBooks}
            />
          </motion.div>
        )}

        {currentView === 'DISCOVER' && (
          <motion.div key="discover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full p-6 pt-12">
            <h2 className="text-3xl font-bold mb-6">Discover</h2>
            <div className="flex flex-col gap-4">
              <div className="bg-[#43A047]/10 p-6 rounded-3xl border border-[#43A047]/20">
                <Compass className="text-[#2E7D32] mb-2" />
                <h3 className="font-bold text-[#2E7D32]">Trending Intelligence</h3>
                <p className="text-sm text-[#43A047]">AI is generating a summary of today's news.</p>
              </div>
              <div className="grid grid-cols-1 gap-4 overflow-y-auto max-h-[60vh] no-scrollbar">
                {[...customBooks, ...MOCK_BOOKS].slice(0, 3).map((book, i) => (
                  <div key={i} onClick={() => handleSelectBook(book)} className="flex gap-4 items-center bg-white p-4 rounded-2xl shadow-sm border border-zinc-100 active:scale-95 transition-transform cursor-pointer">
                    <div className="w-16 h-20 bg-zinc-100 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={book.coverUrl} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm line-clamp-1">{book.title}</h4>
                      <p className="text-xs text-zinc-500">Popular amongst your circle</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {currentView === 'SAVED' && (
          <motion.div key="saved" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full p-6 pt-12 flex flex-col">
            <h2 className="text-3xl font-bold mb-4">Secure Notes</h2>
            <div className="relative mb-6">
              <Search className="absolute left-4 top-3.5 text-zinc-400" size={18} />
              <input 
                type="text" 
                placeholder="Search notes..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-100 rounded-2xl py-3 pl-12 pr-4 text-sm font-medium outline-none focus:ring-2 focus:ring-[#2E7D32]/20 transition-all"
              />
            </div>

            <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
              {filteredBookmarks.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-zinc-400">
                   <Star size={48} className="mb-4 opacity-10" />
                   <p className="font-medium text-center px-10">Use 'Highlight' while reading to save excerpts here.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {filteredBookmarks.map(b => (
                    <motion.div 
                      key={b.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      onClick={() => {
                        const book = [...customBooks, ...MOCK_BOOKS, SMART_CRAFTED_BOOK].find(book => book.id === b.bookId);
                        if (book) handleSelectBook(book);
                      }}
                      className="bg-white p-5 rounded-3xl shadow-sm border border-zinc-50 flex flex-col gap-2 active:scale-98 transition-all cursor-pointer"
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-bold text-[#2E7D32] uppercase tracking-widest">{b.bookTitle} • P{b.pageIndex + 1}</span>
                        <History size={12} className="text-zinc-300" />
                      </div>
                      <p className="text-sm font-medium text-zinc-700 italic">"{b.note}"</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {currentView === 'PROCESSING' && (
          <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full h-full">
            <Processing onComplete={handleProcessingComplete} />
          </motion.div>
        )}

        {currentView === 'READER' && selectedBook && (
          <motion.div
            key="reader"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="w-full h-full"
          >
            <Reader 
              book={selectedBook} 
              onExit={handleExitReader} 
              showToast={showToast}
              onAddBookmark={handleAddBookmark}
              bookmarks={bookmarks}
              nightMode={readerSettings.nightMode}
              onToggleNightMode={toggleNightMode}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Toast message={toastMessage} onClear={() => setToastMessage(null)} />

      {(currentView === 'HOME' || currentView === 'DISCOVER' || currentView === 'SAVED') && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[500px] h-20 bg-white/95 backdrop-blur-lg flex items-center justify-around border-t border-zinc-100 z-40 px-6 rounded-t-[32px] shadow-[0_-8px_20px_rgba(0,0,0,0.05)]">
          <button onClick={() => setCurrentView('HOME')} className={`flex flex-col items-center gap-1 transition-all ${currentView === 'HOME' ? 'text-[#2E7D32]' : 'text-zinc-400'}`}>
             <div className={`w-14 h-8 rounded-full flex items-center justify-center transition-all ${currentView === 'HOME' ? 'bg-[#2E7D32]/10 scale-110' : ''}`}>
                <Layout size={20} fill={currentView === 'HOME' ? 'currentColor' : 'none'} />
             </div>
             <span className="text-[10px] font-bold">LIBRARY</span>
          </button>
          <button onClick={() => setCurrentView('DISCOVER')} className={`flex flex-col items-center gap-1 transition-all ${currentView === 'DISCOVER' ? 'text-[#2E7D32]' : 'text-zinc-400'}`}>
             <div className={`w-14 h-8 rounded-full flex items-center justify-center transition-all ${currentView === 'DISCOVER' ? 'bg-[#2E7D32]/10 scale-110' : ''}`}>
                <Compass size={20} fill={currentView === 'DISCOVER' ? 'currentColor' : 'none'} />
             </div>
             <span className="text-[10px] font-bold">DISCOVER</span>
          </button>
          <button onClick={() => setCurrentView('SAVED')} className={`flex flex-col items-center gap-1 transition-all ${currentView === 'SAVED' ? 'text-[#2E7D32]' : 'text-zinc-400'}`}>
             <div className={`w-14 h-8 rounded-full flex items-center justify-center transition-all ${currentView === 'SAVED' ? 'bg-[#2E7D32]/10 scale-110' : ''}`}>
                <Star size={20} fill={currentView === 'SAVED' ? 'currentColor' : 'none'} />
             </div>
             <span className="text-[10px] font-bold">SAVED</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default App;
