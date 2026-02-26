import React, { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  Menu,
  X,
  Radio,
  Vote,
  Crown,
  Waves,
  Compass,
  Users,
  Home as HomeIcon,
  MessageCircle,
  User,
  Sparkles,
  Upload,
  Play,
  Send,
  Film,
  Droplets
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// ============== AUTO-HIDING BOTTOM DOCK ==============
const BottomDock = ({ currentPage }) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsVisible(currentScrollY < lastScrollY || currentScrollY < 50);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    
    // Auto-hide after 3 seconds of inactivity
    const hideTimer = setTimeout(() => setIsVisible(false), 3000);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      clearTimeout(hideTimer);
    };
  }, [lastScrollY]);

  const navItems = [
    { icon: HomeIcon, label: "Home", path: "/" },
    { icon: Radio, label: "Ass Radar", path: "/radar" },
    { icon: Vote, label: "Booty Vote", path: "/vote" },
    { icon: Compass, label: "Dark Star Drift", path: "/drift" },
    { icon: Crown, label: "Dark Star Verified", path: "/verified" },
    { icon: Waves, label: "Pool Party", path: "/poolparty" },
    { icon: Users, label: "Pride Portal", path: "/portal" },
  ];

  return (
    <motion.div
      data-testid="bottom-dock"
      initial={{ y: 100, opacity: 0 }}
      animate={{ 
        y: isVisible ? 0 : 100, 
        opacity: isVisible ? 1 : 0 
      }}
      transition={{ duration: 0.3 }}
      className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50"
      onMouseEnter={() => setIsVisible(true)}
    >
      <div className="bg-black/80 backdrop-blur-xl border border-white/10 rounded-full px-6 py-3 flex items-center gap-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.path;
          return (
            <motion.button
              key={item.path}
              data-testid={`dock-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              onClick={() => navigate(item.path)}
              whileHover={{ scale: 1.2, y: -5 }}
              whileTap={{ scale: 0.9 }}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                isActive 
                  ? 'text-[#00F0FF]' 
                  : 'text-white/50 hover:text-white'
              }`}
              title={item.label}
            >
              <Icon size={20} />
              <span className="text-[10px] font-mono uppercase tracking-wider">{item.label}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
};

// ============== HAMBURGER MENU ==============
const HamburgerMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { label: "Home", path: "/" },
    { label: "Ass Radar", path: "/radar" },
    { label: "Booty Vote", path: "/vote" },
    { label: "Dark Star Drift", path: "/drift" },
    { label: "Dark Star Verified", path: "/verified" },
    { label: "Pool Party", path: "/poolparty" },
    { label: "Pride Portal", path: "/portal" },
    { label: "Community Theater", path: "/theater" },
    { label: "Private Chat", path: "/chat" },
    { label: "Profile", path: "/profile" },
  ];

  return (
    <>
      <button 
        data-testid="hamburger-menu"
        onClick={() => setIsOpen(!isOpen)}
        className="text-white p-2 hover:bg-white/10 rounded-lg transition-colors"
      >
        {isOpen ? <X size={28} /> : <Menu size={28} />}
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

// ============== HOME PAGE - MATCHING YOUR ORIGINAL DESIGN ==============
const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div 
      className="min-h-screen relative"
      style={{
        backgroundImage: 'url(https://images.pexels.com/photos/36011555/pexels-photo-36011555.jpeg?auto=compress&cs=tinysrgb&dpr=2&w=1920)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between p-4">
        <div className="flex items-center gap-2">
          <span className="text-[#FF0055] font-bold text-xl tracking-wider" style={{ fontFamily: 'monospace' }}>ASS</span>
          <span className="text-white font-bold text-xl tracking-wider" style={{ fontFamily: 'monospace' }}>APP</span>
          <span className="text-[#00F0FF] font-bold text-xl tracking-wider" style={{ fontFamily: 'monospace' }}>LIVE</span>
        </div>
        <HamburgerMenu />
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex flex-col items-center justify-center px-4 pt-8 pb-32">
        {/* Beta Banner */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          data-testid="beta-banner"
          className="mb-8 px-6 py-2 rounded-full border-2 border-[#00F0FF] bg-black/40 backdrop-blur-sm"
        >
          <span className="text-[#00F0FF] font-mono text-sm tracking-widest">
            ALL TIERS FREE FOR 2 MONTHS!
          </span>
        </motion.div>

        {/* Main Title */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-6"
        >
          <h1 
            data-testid="app-title"
            className="text-7xl md:text-8xl font-bold tracking-wider mb-2"
            style={{ fontFamily: 'serif' }}
          >
            <span className="text-white">ASS APP</span>
          </h1>
          <h2 className="text-4xl md:text-5xl font-bold tracking-[0.3em] text-[#00F0FF]">
            LIVE
          </h2>
        </motion.div>

        {/* Tagline */}
        <p className="text-white/70 text-lg mb-8 tracking-wide">
          All-inclusive. Everyone welcome.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mb-12">
          <motion.button
            data-testid="signup-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-3 bg-[#FF0055] text-white font-bold tracking-widest rounded-lg hover:shadow-[0_0_30px_rgba(255,0,85,0.5)] transition-all"
          >
            SIGN UP FREE
          </motion.button>
          
          <motion.button
            data-testid="enter-portal-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/portal')}
            className="px-8 py-3 bg-[#BD00FF] text-white font-bold tracking-widest rounded-lg hover:shadow-[0_0_30px_rgba(189,0,255,0.5)] transition-all"
          >
            ENTER PORTAL
          </motion.button>
        </div>

        {/* Feature Grid */}
        <div className="w-full max-w-3xl grid grid-cols-2 md:grid-cols-3 gap-4">
          {/* Ass Radar */}
          <motion.button
            data-testid="feature-ass-radar"
            whileHover={{ scale: 1.02, borderColor: '#00F0FF' }}
            onClick={() => navigate('/radar')}
            className="p-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl flex flex-col items-center gap-2 transition-all"
          >
            <Radio className="text-[#00F0FF]" size={24} />
            <span className="text-white/80 font-mono text-sm tracking-wider">ASS RADAR</span>
          </motion.button>

          {/* Pride Portal */}
          <motion.button
            data-testid="feature-pride-portal"
            whileHover={{ scale: 1.02, borderColor: '#BD00FF' }}
            onClick={() => navigate('/portal')}
            className="p-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl flex flex-col items-center gap-2 transition-all"
          >
            <Users className="text-[#BD00FF]" size={24} />
            <span className="text-white/80 font-mono text-sm tracking-wider">PRIDE PORTAL</span>
          </motion.button>

          {/* Booty Vote */}
          <motion.button
            data-testid="feature-booty-vote"
            whileHover={{ scale: 1.02, borderColor: '#FF0055' }}
            onClick={() => navigate('/vote')}
            className="p-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl flex flex-col items-center gap-2 transition-all"
          >
            <Vote className="text-[#FF0055]" size={24} />
            <span className="text-white/80 font-mono text-sm tracking-wider">BOOTY VOTE</span>
          </motion.button>

          {/* Dark Star Drift */}
          <motion.button
            data-testid="feature-dark-star-drift"
            whileHover={{ scale: 1.02, borderColor: '#D4AF37' }}
            onClick={() => navigate('/drift')}
            className="p-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl flex flex-col items-center gap-2 transition-all"
          >
            <Compass className="text-[#D4AF37]" size={24} />
            <span className="text-white/80 font-mono text-sm tracking-wider">DARK STAR DRIFT</span>
          </motion.button>

          {/* Dark Star Verified - Apply Here */}
          <motion.button
            data-testid="feature-dark-star-verified"
            whileHover={{ scale: 1.02, borderColor: '#D4AF37' }}
            onClick={() => navigate('/verified')}
            className="p-4 bg-black/40 backdrop-blur-sm border border-white/20 rounded-lg flex flex-col items-center gap-2 transition-all col-span-2 md:col-span-1"
          >
            <Crown className="text-[#D4AF37]" size={24} />
            <span className="text-[#D4AF37] font-mono text-sm tracking-wider">DARK STAR VERIFIED</span>
            <span className="text-white/50 font-mono text-xs tracking-wider">APPLY HERE</span>
          </motion.button>

          {/* Pool Party - NEW */}
          <motion.button
            data-testid="feature-pool-party"
            whileHover={{ scale: 1.02, borderColor: '#00F0FF' }}
            onClick={() => navigate('/poolparty')}
            className="p-4 bg-black/40 backdrop-blur-sm border border-white/20 rounded-lg flex flex-col items-center gap-2 transition-all col-span-2 md:col-span-3"
          >
            <Waves className="text-[#00F0FF]" size={24} />
            <span className="text-[#00F0FF] font-mono text-sm tracking-wider">POOL PARTY</span>
            <span className="text-white/50 font-mono text-xs tracking-wider">SEMI-ANNUAL EVENT</span>
          </motion.button>
        </div>
      </main>
    </div>
  );
};

// ============== DARK STAR VERIFIED PAGE ==============
const DarkStarVerifiedPage = () => {
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoData, setPhotoData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = React.useRef();

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
        setPhotoData(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] p-6 pb-32">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <Crown className="text-[#D4AF37] mx-auto mb-4" size={48} />
          <h1 
            data-testid="verified-title"
            className="text-4xl font-bold text-[#D4AF37] mb-2"
            style={{ fontFamily: 'serif' }}
          >
            DARK STAR VERIFIED
          </h1>
          <p className="text-white/60 tracking-wider">APPLY HERE</p>
        </div>

        {/* Application Form */}
        <div className="bg-black/40 border border-[#D4AF37]/30 rounded-xl p-6 mb-6">
          <h3 className="text-xl text-white mb-4 font-bold">Submit Your Application</h3>
          
          <div 
            data-testid="photo-upload"
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-[#D4AF37]/30 rounded-xl p-8 text-center cursor-pointer hover:border-[#D4AF37] transition-colors mb-4"
          >
            {photoPreview ? (
              <img src={photoPreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
            ) : (
              <>
                <Upload className="mx-auto text-[#D4AF37]/50 mb-4" size={48} />
                <p className="text-white/60">Click to upload your Dark Star photo</p>
                <p className="text-sm text-white/30 mt-2">Only reviewers will see this</p>
              </>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            data-testid="submit-application"
            disabled={!photoData || submitting}
            className="w-full py-3 bg-[#D4AF37] text-black font-bold tracking-widest rounded-lg disabled:opacity-50 hover:shadow-[0_0_20px_rgba(212,175,55,0.5)] transition-all"
          >
            {submitting ? 'SUBMITTING...' : 'SUBMIT APPLICATION'}
          </button>
        </div>

        {/* Disclaimer */}
        <div data-testid="disclaimer" className="bg-[#1a0505] border border-[#FF0055]/30 rounded-xl p-6">
          <h3 className="text-[#FF0055] font-bold mb-2">DISCLAIMER</h3>
          <p className="text-white/60 text-sm">
            Dark Star Verified is an <strong className="text-white">elite society</strong>. 
            Not everyone will make it. If denied, you may reapply after <strong className="text-white">72 hours</strong>. 
            The perks are tremendous for those who qualify: <strong className="text-[#D4AF37]">EVERYTHING FREE, all access, no restrictions.</strong>
          </p>
        </div>

        {/* Perks */}
        <div className="mt-6 bg-black/40 border border-white/10 rounded-xl p-6">
          <h3 className="text-white font-bold mb-4">ELITE PERKS</h3>
          <ul className="space-y-2 text-white/60 text-sm">
            {['Everything FREE - No restrictions', 'VIP at Pool Parties', 'Priority in Ass Radar', 'Exclusive chat rooms', 'Direct messaging'].map((perk, i) => (
              <li key={i} className="flex items-center gap-2">
                <Sparkles className="text-[#D4AF37]" size={14} />
                {perk}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

// ============== POOL PARTY PAGE ==============
const PoolPartyPage = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [voteNominee, setVoteNominee] = useState('');
  const [attendees] = useState([
    { id: '1', username: 'GoldenStar', tier: 'dark_star', votes: null },
    { id: '2', username: 'EliteOne', tier: 'dark_star', votes: null },
    { id: '3', username: 'LuckyWinner', tier: 'voted', votes: 42 },
    { id: '4', username: 'FanFavorite', tier: 'voted', votes: 38 },
  ]);

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Water Splash Intro */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 z-50 bg-[#050505] flex items-center justify-center"
          >
            {/* Animated water effect */}
            <div className="relative">
              {[...Array(4)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full border-2 border-[#00F0FF]"
                  style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
                  initial={{ width: 50, height: 50, opacity: 1 }}
                  animate={{ width: 300, height: 300, opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.4, ease: "easeOut" }}
                />
              ))}
              <Droplets className="text-[#00F0FF] relative z-10" size={64} />
            </div>
            
            {/* Water drips */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(15)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1 bg-gradient-to-b from-[#00F0FF] to-transparent rounded-full"
                  style={{ left: `${10 + Math.random() * 80}%`, height: `${30 + Math.random() * 60}px` }}
                  initial={{ y: '-100%', opacity: 0 }}
                  animate={{ y: '100vh', opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.5 + Math.random(), delay: Math.random() * 1.5, ease: 'easeIn' }}
                />
              ))}
            </div>
            
            <h1 className="absolute text-5xl font-bold text-[#00F0FF] tracking-widest" style={{ fontFamily: 'serif' }}>
              POOL PARTY
            </h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ticker */}
      <div data-testid="ticker" className="fixed top-0 left-0 right-0 z-40 bg-black/90 py-2 border-b border-white/10 overflow-hidden">
        <motion.div
          animate={{ x: [0, -1000] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="whitespace-nowrap inline-block"
        >
          {[...attendees, ...attendees, ...attendees].map((a, i) => (
            <span key={i} className="mx-6 inline-flex items-center gap-2">
              {a.tier === 'dark_star' ? (
                <Crown className="text-[#D4AF37]" size={14} />
              ) : (
                <Sparkles className="text-[#00F0FF]" size={14} />
              )}
              <span className={a.tier === 'dark_star' ? 'text-[#D4AF37]' : 'text-[#00F0FF]'}>
                {a.username}
              </span>
              {a.votes && <span className="text-white/40">({a.votes} votes)</span>}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Main Content */}
      <div 
        className="min-h-screen pt-16 p-6 pb-32"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1533030265665-8a0445a83c61?crop=entropy&cs=srgb&fm=jpg&q=85)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black/90" />
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: showSplash ? 0 : 1 }}
          className="relative z-10 max-w-4xl mx-auto"
        >
          <div className="text-center mb-8">
            <Waves className="text-[#00F0FF] mx-auto mb-4" size={48} />
            <h1 
              data-testid="poolparty-title"
              className="text-4xl font-bold mb-2"
              style={{ fontFamily: 'serif' }}
            >
              <span className="text-[#00F0FF]">SUMMER</span>
              <span className="text-white"> SPLASH</span>
              <span className="text-[#D4AF37]"> 2026</span>
            </h1>
            <p className="text-white/60">Semi-Annual Pool Party • Dark Star Verified + Voted Members</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Voting Box */}
            <div data-testid="voting-box" className="bg-black/60 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <h2 className="text-xl text-[#00F0FF] font-bold mb-4">VOTE FOR YOUR TIER</h2>
              <p className="text-white/60 text-sm mb-4">
                Vote for someone in your tier to attend with Dark Star Verified members!
              </p>
              <input
                data-testid="nominee-input"
                type="text"
                placeholder="Enter nominee's username"
                value={voteNominee}
                onChange={(e) => setVoteNominee(e.target.value)}
                className="w-full mb-4 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl px-4 py-3 text-white placeholder:text-white/40"
              />
              <button 
                data-testid="cast-vote"
                className="w-full py-3 bg-[#D4AF37] text-black font-bold tracking-widest rounded-lg hover:shadow-[0_0_20px_rgba(212,175,55,0.5)] transition-all"
              >
                CAST YOUR VOTE
              </button>
              <p className="text-white/40 text-xs mt-3">
                Dark Star Verified & Just the Tip get 2 extra votes!
              </p>
            </div>

            {/* Attendees */}
            <div className="bg-black/60 backdrop-blur-sm border border-white/10 rounded-xl p-6">
              <h2 className="text-xl text-[#D4AF37] font-bold mb-4">CONFIRMED ATTENDEES</h2>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {attendees.map((a) => (
                  <div
                    key={a.id}
                    data-testid={`attendee-${a.id}`}
                    className={`flex items-center gap-3 p-3 rounded-lg ${
                      a.tier === 'dark_star' ? 'bg-[#D4AF37]/10' : 'bg-[#00F0FF]/10'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      a.tier === 'dark_star' ? 'bg-[#D4AF37] text-black' : 'bg-[#00F0FF] text-black'
                    }`}>
                      {a.username[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-semibold">{a.username}</p>
                      <p className="text-white/50 text-sm">
                        {a.tier === 'dark_star' ? 'Dark Star Verified' : `Voted (${a.votes})`}
                      </p>
                    </div>
                    {a.tier === 'dark_star' && <Crown className="text-[#D4AF37]" size={18} />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// ============== ASS RADAR PAGE ==============
const AssRadarPage = () => {
  const [nearbyUsers] = useState([
    { id: '1', username: 'StarGazer', tier: 'dark_star', distance: '0.5 mi' },
    { id: '2', username: 'NightOwl', tier: 'just_the_tip', distance: '1.2 mi' },
    { id: '3', username: 'MoonChild', tier: 'taint', distance: '2.8 mi' },
  ]);

  return (
    <div className="min-h-screen bg-[#050505] p-6 pb-32">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Radio className="text-[#00F0FF]" size={36} />
          <h1 data-testid="radar-title" className="text-3xl font-bold text-white" style={{ fontFamily: 'serif' }}>
            <span className="text-[#00F0FF]">ASS</span> RADAR
          </h1>
        </div>

        {/* Radar visualization */}
        <div className="relative h-[400px] bg-black/40 rounded-2xl overflow-hidden mb-6 border border-[#00F0FF]/20">
          <div className="absolute inset-0 flex items-center justify-center">
            {[1, 2, 3, 4].map((ring) => (
              <div
                key={ring}
                className="absolute rounded-full border border-[#00F0FF]/20"
                style={{ width: `${ring * 22}%`, height: `${ring * 22}%` }}
              />
            ))}
            <div className="w-4 h-4 bg-[#D4AF37] rounded-full z-10" />
            
            {/* Scanning line */}
            <motion.div
              className="absolute w-1/2 h-0.5 bg-gradient-to-r from-[#00F0FF] to-transparent origin-left"
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              style={{ transformOrigin: '0% 50%' }}
            />

            {/* Blips */}
            {nearbyUsers.map((user, i) => {
              const angle = (i / nearbyUsers.length) * Math.PI * 2;
              const dist = 20 + (i * 12);
              return (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className={`absolute w-10 h-10 rounded-full flex items-center justify-center text-black font-bold text-sm ${
                    user.tier === 'dark_star' ? 'bg-[#D4AF37]' : 
                    user.tier === 'just_the_tip' ? 'bg-[#FF0055]' : 'bg-[#00F0FF]'
                  }`}
                  style={{
                    left: `calc(50% + ${Math.cos(angle) * dist}%)`,
                    top: `calc(50% + ${Math.sin(angle) * dist}%)`,
                    transform: 'translate(-50%, -50%)'
                  }}
                >
                  {user.username[0]}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* User list */}
        <div className="space-y-3">
          {nearbyUsers.map((user) => (
            <div
              key={user.id}
              data-testid={`user-${user.id}`}
              className="flex items-center gap-4 p-4 bg-black/40 rounded-xl border border-white/10"
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                user.tier === 'dark_star' ? 'bg-[#D4AF37] text-black' : 
                user.tier === 'just_the_tip' ? 'bg-[#FF0055]' : 'bg-[#00F0FF] text-black'
              }`}>
                {user.username[0]}
              </div>
              <div className="flex-1">
                <p className="text-white font-semibold">{user.username}</p>
                <p className="text-white/50 text-sm">{user.distance}</p>
              </div>
              <button className="px-4 py-2 border border-[#00F0FF] text-[#00F0FF] rounded-lg text-sm hover:bg-[#00F0FF]/10 transition-colors">
                MESSAGE
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============== BOOTY VOTE PAGE ==============
const BootyVotePage = () => {
  const [leaderboard] = useState([
    { id: '1', username: 'BootyQueen', score: 156 },
    { id: '2', username: 'PeachPerfect', score: 142 },
    { id: '3', username: 'CurveMaster', score: 128 },
  ]);

  return (
    <div className="min-h-screen bg-[#050505] p-6 pb-32">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Vote className="text-[#FF0055]" size={36} />
          <h1 data-testid="vote-title" className="text-3xl font-bold text-white" style={{ fontFamily: 'serif' }}>
            <span className="text-[#FF0055]">BOOTY</span> VOTE
          </h1>
        </div>

        <div className="bg-black/40 border border-white/10 rounded-xl p-6">
          <h2 className="text-xl text-[#D4AF37] font-bold mb-6">TOP BOOTIES</h2>
          <div className="space-y-4">
            {leaderboard.map((user, i) => (
              <div
                key={user.id}
                data-testid={`rank-${user.id}`}
                className={`flex items-center gap-4 p-4 rounded-xl ${
                  i === 0 ? 'bg-[#D4AF37]/20 border border-[#D4AF37]' : 'bg-white/5'
                }`}
              >
                <span className={`text-3xl font-bold font-mono ${
                  i === 0 ? 'text-[#D4AF37]' : 'text-white/30'
                }`}>
                  #{i + 1}
                </span>
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#FF0055] to-[#BD00FF] flex items-center justify-center font-bold text-white">
                  {user.username[0]}
                </div>
                <div className="flex-1">
                  <p className="text-white font-semibold">{user.username}</p>
                </div>
                <span className="text-2xl font-bold text-[#D4AF37]">{user.score}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============== PLACEHOLDER PAGES ==============
const DarkStarDriftPage = () => (
  <div className="min-h-screen bg-[#050505] p-6 pb-32 flex items-center justify-center">
    <div className="text-center">
      <Compass className="text-[#D4AF37] mx-auto mb-4" size={64} />
      <h1 className="text-4xl font-bold text-[#D4AF37] mb-2">DARK STAR DRIFT</h1>
      <p className="text-white/60">Coming Soon</p>
    </div>
  </div>
);

const PridePortalPage = () => (
  <div className="min-h-screen bg-[#050505] p-6 pb-32 flex items-center justify-center">
    <div className="text-center">
      <Users className="text-[#BD00FF] mx-auto mb-4" size={64} />
      <h1 className="text-4xl font-bold text-[#BD00FF] mb-2">PRIDE PORTAL</h1>
      <p className="text-white/60">Community Hub</p>
    </div>
  </div>
);

const TheaterPage = () => (
  <div className="min-h-screen bg-[#050505] p-6 pb-32">
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Film className="text-[#FF0055]" size={36} />
        <h1 className="text-3xl font-bold text-white">
          <span className="text-[#FF0055]">COMMUNITY</span> THEATER
        </h1>
      </div>
      <div className="aspect-video bg-black/40 rounded-2xl flex items-center justify-center border border-white/10">
        <Play className="text-[#FF0055]" size={64} />
      </div>
    </div>
  </div>
);

const ChatPage = () => (
  <div className="min-h-screen bg-[#050505] p-6 pb-32">
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <MessageCircle className="text-[#BD00FF]" size={36} />
        <h1 className="text-3xl font-bold text-white">
          <span className="text-[#BD00FF]">PRIVATE</span> VIDEO CHAT
        </h1>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {['Threesomes & More', 'Couples Chat', 'Singles Ready'].map((room, i) => (
          <button key={i} className="p-6 bg-black/40 border border-white/10 rounded-xl hover:border-[#BD00FF] transition-colors">
            <Users className="text-[#BD00FF] mx-auto mb-2" size={24} />
            <p className="text-white/80 text-sm">{room}</p>
          </button>
        ))}
      </div>
    </div>
  </div>
);

const ProfilePage = () => (
  <div className="min-h-screen bg-[#050505] p-6 pb-32">
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <User className="text-[#D4AF37]" size={36} />
        <h1 className="text-3xl font-bold text-white">PROFILE</h1>
      </div>
      <div className="bg-black/40 border border-white/10 rounded-xl p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#FF0055] flex items-center justify-center text-3xl font-bold text-white">
            U
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">User</h2>
            <p className="text-white/60">user@assapplive.com</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

// ============== MAIN APP ==============
function App() {
  const location = useLocation();

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/verified" element={<DarkStarVerifiedPage />} />
        <Route path="/poolparty" element={<PoolPartyPage />} />
        <Route path="/radar" element={<AssRadarPage />} />
        <Route path="/vote" element={<BootyVotePage />} />
        <Route path="/drift" element={<DarkStarDriftPage />} />
        <Route path="/portal" element={<PridePortalPage />} />
        <Route path="/theater" element={<TheaterPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
      <BottomDock currentPage={location.pathname} />
    </div>
  );
}

function AppWrapper() {
  return (
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
}

export default AppWrapper;
