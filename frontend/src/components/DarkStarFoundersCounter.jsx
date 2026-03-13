import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Crown } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DarkStarFoundersCounter = () => {
  const [remaining, setRemaining] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const response = await axios.get(`${API}/darkstar/founders-count`);
        setRemaining(response.data.remaining);
      } catch (err) {
        console.error('Failed to fetch founders count:', err);
        setRemaining(847);
      } finally {
        setLoading(false);
      }
    };
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="mt-8 mb-4"
    >
      <div className="bg-black/60 backdrop-blur-md border border-[#D4AF37]/50 rounded-2xl px-6 py-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Crown className="text-[#D4AF37]" size={20} />
          <span className="text-[#D4AF37] font-bold tracking-wider text-sm">DARK STAR FOUNDERS</span>
          <Crown className="text-[#D4AF37]" size={20} />
        </div>
        <div className="text-white text-lg mb-1">
          <span className="text-white/60">Spots Remaining: </span>
          <motion.span 
            key={remaining}
            initial={{ scale: 1.2 }}
            animate={{ scale: 1 }}
            className="text-[#D4AF37] font-bold text-3xl"
          >
            {remaining}
          </motion.span>
          <span className="text-white/40 text-sm"> / 1000</span>
        </div>
        <p className="text-white/50 text-xs">First 1000 get Free for two years!</p>
      </div>
    </motion.div>
  );
};

export default DarkStarFoundersCounter;
