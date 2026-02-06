
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

interface ProcessingProps {
  onComplete: () => void;
}

export const Processing: React.FC<ProcessingProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('Initializing Jsoup...');

  useEffect(() => {
    const statuses = [
      'Initializing Intelligence Engine...',
      'Scraping target URL metadata...',
      'Optimizing images for reading...',
      'Building paginated book model...',
      'Finalizing SAGE experience...'
    ];

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500);
          return 100;
        }
        const next = prev + 1;
        
        // Update status text based on progress
        const statusIdx = Math.floor((next / 100) * statuses.length);
        if (statusIdx < statuses.length) setStatus(statuses[statusIdx]);

        return next;
      });
    }, 30);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center h-full bg-[#FAFAFA] px-10 text-center">
      <motion.div
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="w-20 h-20 bg-[#2E7D32] rounded-3xl shadow-2xl flex items-center justify-center mb-8"
      >
        <Zap size={40} className="text-white fill-current" />
      </motion.div>
      
      <h2 className="text-2xl font-bold text-zinc-800 mb-2">SAGE is crafting your book...</h2>
      <p className="text-zinc-500 text-sm mb-12 h-5 font-medium">{status}</p>

      <div className="w-full h-2 bg-zinc-200 rounded-full overflow-hidden shadow-inner relative">
        <motion.div
          className="h-full bg-gradient-to-r from-[#2E7D32] to-[#81C784] rounded-full"
          style={{ width: `${progress}%` }}
          layoutId="progress-bar"
        />
      </div>
      <span className="mt-4 text-[10px] font-bold text-[#2E7D32] tracking-widest">{progress}% COMPLETE</span>
    </div>
  );
};
