import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';

const HamburgerMenu = () => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { label: "HOME", path: "/" },
    { label: "ASS RADAR", path: "/radar" },
    { label: "BOOTY VOTE", path: "/vote" },
    { label: "DARK STAR VERIFIED", path: "/verified" },
    { label: "POOL PARTY", path: "/poolparty" },
    { label: "COMMUNITY THEATER", path: "/theater" },
    { label: "PRIVATE CHAT", path: "/chat" },
    { label: "PRIDE PORTAL", path: "/portal" },
    { label: "PROFILE", path: "/profile" },
    { label: "TERMS & CONDITIONS", path: "/terms" },
  ];

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="text-white z-50"
        data-testid="hamburger-menu"
      >
        <Menu size={28} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="fixed top-0 right-0 w-72 h-full bg-black/95 backdrop-blur-xl border-l border-white/10 z-50 p-6"
          >
            <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 text-white">
              <X size={24} />
            </button>
            <div className="mt-12 space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => { navigate(item.path); setIsOpen(false); }}
                  className="w-full text-left py-3 px-4 text-white/70 hover:text-white hover:bg-white/5 rounded-lg transition-all font-mono uppercase tracking-wider text-sm"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default HamburgerMenu;
