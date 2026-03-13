import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Home as HomeIcon,
  Radio,
  Vote,
  Crown,
  Film,
  MessageCircle,
  User
} from 'lucide-react';

const BottomToolbar = ({ currentPage }) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  const navItems = [
    { icon: HomeIcon, label: "HOME", path: "/" },
    { icon: Radio, label: "RADAR", path: "/radar" },
    { icon: Vote, label: "VOTE", path: "/vote" },
    { icon: Crown, label: "DARK STAR", path: "/verified" },
    { icon: Film, label: "THEATRE", path: "/theater" },
    { icon: MessageCircle, label: "CHAT", path: "/chat" },
    { icon: User, label: "PROFILE", path: "/profile" },
  ];

  return (
    <div
      data-testid="bottom-toolbar"
      className="fixed bottom-10 left-0 right-0 z-[9999]"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onTouchStart={() => setIsVisible(true)}
    >
      <div className="h-3" />
      <div 
        className={`bg-black/95 border border-white/20 rounded-full mx-auto max-w-2xl transition-transform duration-200 ${
          isVisible ? 'translate-y-0' : 'translate-y-[100px]'
        }`}
      >
        <div className="flex items-center justify-around py-2 px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center p-2 rounded-lg transition-all ${
                  isActive 
                    ? 'text-[#00F0FF] bg-[#00F0FF]/10' 
                    : 'text-white/50 hover:text-white'
                }`}
              >
                <Icon size={20} />
                <span className="text-[9px] mt-1 font-mono tracking-wider">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default BottomToolbar;
