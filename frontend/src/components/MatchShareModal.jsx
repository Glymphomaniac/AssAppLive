import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, Instagram } from 'lucide-react';

const MatchShareModal = ({ isOpen, onClose, matchedUser }) => {
  if (!isOpen) return null;

  const shareToInstagram = () => {
    window.open(`https://www.instagram.com/`, '_blank');
    alert('Screenshot this match and share to your Instagram story!');
  };

  const shareToTikTok = () => {
    window.open(`https://www.tiktok.com/`, '_blank');
    alert('Screenshot this match and share to TikTok!');
  };

  const shareGeneric = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'New Match on ASSAPP!',
          text: `I just matched with ${matchedUser?.username || 'someone'} on ASSAPP!`,
          url: 'https://assapp.world'
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      navigator.clipboard.writeText(`I just matched on ASSAPP! Check it out at assapp.world`);
      alert('Link copied to clipboard!');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          className="bg-gradient-to-br from-[#1a0a1a] to-[#0a0505] border border-[#FF0055]/50 rounded-3xl p-8 w-full max-w-md text-center"
          onClick={(e) => e.stopPropagation()}
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-6xl mb-4"
          >
            🔥
          </motion.div>
          
          <h2 className="text-3xl font-bold text-white mb-2">IT'S A MATCH!</h2>
          <p className="text-[#FF0055] text-xl mb-6">
            You matched with <span className="font-bold">{matchedUser?.username || 'someone special'}</span>!
          </p>
          
          <p className="text-white/60 mb-6">Share the excitement!</p>
          
          <div className="space-y-3 mb-6">
            <button
              onClick={shareToInstagram}
              className="w-full py-4 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white font-bold rounded-2xl flex items-center justify-center gap-3 hover:opacity-90 transition-opacity"
            >
              <Instagram size={24} />
              Share on Instagram
            </button>
            
            <button
              onClick={shareToTikTok}
              className="w-full py-4 bg-black border-2 border-[#00F2EA] text-white font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-[#00F2EA]/10 transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1-.1z"/>
              </svg>
              Share on TikTok
            </button>
            
            <button
              onClick={shareGeneric}
              className="w-full py-4 bg-[#FF0055] text-white font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-[#FF0055]/80 transition-colors"
            >
              <Share2 size={24} />
              Share Link
            </button>
          </div>
          
          <button
            onClick={onClose}
            className="text-white/50 hover:text-white transition-colors"
          >
            Maybe Later
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default MatchShareModal;
