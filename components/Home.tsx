
import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, Zap, Search, MoreVertical } from 'lucide-react';
import { MOCK_BOOKS } from '../constants';
import { Book } from '../types';

interface HomeProps {
  onStartIntelligence: (urlOrFile: string | File[]) => void;
  onSelectBook: (book: Book) => void;
  customBooks: Book[];
}

export const Home: React.FC<HomeProps> = ({ onStartIntelligence, onSelectBook, customBooks }) => {
  const [url, setUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim()) {
      onStartIntelligence(url);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const filesArray = Array.from(e.target.files);
      onStartIntelligence(filesArray);
    }
  };

  // Combine mock books and uploaded books
  const allBooks = [...customBooks, ...MOCK_BOOKS];

  return (
    <div className="flex flex-col h-full bg-[#FAFAFA] overflow-y-auto no-scrollbar pb-32">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        className="hidden" 
        multiple
        accept="application/pdf,image/*" 
      />

      {/* Header */}
      <header className="px-6 pt-12 pb-6">
        <motion.h1 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-bold text-zinc-900 tracking-tight"
        >
          SAGE
        </motion.h1>
        <p className="text-zinc-500 text-sm mt-1 font-medium">Your Intelligent Library</p>
      </header>

      {/* Main Action Area */}
      <section className="px-6 mb-8">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleUploadClick}
          className="w-full h-32 bg-gradient-to-br from-[#2E7D32] to-[#43A047] rounded-3xl shadow-xl flex flex-col items-center justify-center gap-3 text-white overflow-hidden relative"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-12 translate-x-12 blur-2xl" />
          <Upload size={32} />
          <span className="font-semibold text-lg">UPLOAD PDF/Images</span>
        </motion.button>
      </section>

      {/* URL Intelligence Bar */}
      <section className="px-6 mb-10">
        <form onSubmit={handleSubmit} className="relative group">
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste Comic or PDF URL"
            className="w-full h-14 bg-white rounded-2xl px-6 pr-16 shadow-sm border border-zinc-100 focus:border-[#2E7D32] focus:ring-2 focus:ring-[#2E7D32]/20 outline-none transition-all text-sm font-medium"
          />
          <button
            type="submit"
            className="absolute right-2 top-2 h-10 w-10 bg-[#2E7D32] text-white rounded-xl flex items-center justify-center shadow-lg active:scale-90 transition-transform"
          >
            <Zap size={20} fill="currentColor" />
          </button>
        </form>
        <p className="text-center text-[10px] uppercase tracking-widest text-zinc-400 mt-4 font-bold">
          Powered by Intelligence AI
        </p>
      </section>

      {/* Library Grid */}
      <section className="px-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-zinc-800">Recents</h2>
          <Search size={20} className="text-zinc-400" />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          {allBooks.map((book, idx) => (
            <motion.div
              key={book.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => onSelectBook(book)}
              className="flex flex-col gap-2 group cursor-pointer"
            >
              <div className="aspect-[3/4] bg-white rounded-2xl overflow-hidden shadow-md group-active:scale-95 transition-transform relative">
                <img 
                  src={book.coverUrl} 
                  alt={book.title} 
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 bg-black/40 backdrop-blur-md text-[10px] text-white px-2 py-0.5 rounded-md font-bold">
                  {book.type}
                </div>
              </div>
              <div className="px-1 flex justify-between items-start">
                <div className="flex flex-col">
                   <h3 className="text-sm font-bold text-zinc-800 line-clamp-1">{book.title}</h3>
                   <span className="text-[10px] text-zinc-500 font-medium">{book.pages.length} Pages</span>
                </div>
                <MoreVertical size={16} className="text-zinc-400 mt-1" />
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
};
