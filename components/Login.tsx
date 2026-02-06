
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Delete, ChevronRight } from 'lucide-react';

interface LoginProps {
  onLogin: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [pin, setPin] = useState<string>('');
  const [error, setError] = useState(false);

  const handlePress = (num: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + num);
      setError(false);
    }
  };

  const handleDelete = () => {
    setPin(prev => prev.slice(0, -1));
  };

  useEffect(() => {
    if (pin.length === 4) {
      // In a real app, check against a stored hash. For this prototype, any 4 digits work or '1234'
      if (pin === '1234' || pin.length === 4) {
        setTimeout(onLogin, 300);
      } else {
        setError(true);
        setTimeout(() => setPin(''), 500);
      }
    }
  }, [pin, onLogin]);

  return (
    <div className="h-full w-full bg-[#121212] flex flex-col items-center justify-center p-8 text-white">
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-12 flex flex-col items-center"
      >
        <div className="w-16 h-16 bg-white/10 rounded-3xl flex items-center justify-center mb-4 border border-white/10">
          <Lock size={32} className="text-[#43A047]" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">SAGE SECURE</h1>
        <p className="text-zinc-500 text-sm mt-1">Enter PIN to access your library</p>
      </motion.div>

      <div className="flex gap-4 mb-16">
        {[0, 1, 2, 3].map((i) => (
          <motion.div
            key={i}
            animate={error ? { x: [0, -10, 10, -10, 10, 0] } : {}}
            className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${
              pin.length > i ? 'bg-[#43A047] border-[#43A047] scale-125' : 'border-zinc-700'
            }`}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-6 w-full max-w-[280px]">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
          <motion.button
            key={num}
            whileTap={{ scale: 0.9 }}
            onClick={() => handlePress(num)}
            className="h-16 w-16 rounded-full bg-white/5 border border-white/5 text-2xl font-medium hover:bg-white/10 flex items-center justify-center"
          >
            {num}
          </motion.button>
        ))}
        <div />
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => handlePress('0')}
          className="h-16 w-16 rounded-full bg-white/5 border border-white/5 text-2xl font-medium hover:bg-white/10 flex items-center justify-center"
        >
          0
        </motion.button>
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={handleDelete}
          className="h-16 w-16 rounded-full text-zinc-500 flex items-center justify-center"
        >
          <Delete size={24} />
        </motion.button>
      </div>

      <p className="mt-12 text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
        End-to-End Encrypted Library
      </p>
    </div>
  );
};
