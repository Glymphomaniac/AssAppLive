import React, { useState, useEffect, useRef } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { 
  Home as HomeIcon, 
  Star, 
  Radio, 
  Waves, 
  Film, 
  MessageCircle, 
  Vote, 
  User, 
  Settings,
  Upload,
  Send,
  ChevronUp,
  Crown,
  Sparkles,
  MapPin,
  Play,
  Users,
  Droplets
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// ============== CSS WATER SPLASH COMPONENT ==============
function WaterSplashAnimation() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      {/* Central pulsing orb */}
      <motion.div
        className="absolute w-40 h-40 rounded-full bg-gradient-to-br from-[#00F0FF] to-[#BD00FF]"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.6, 0.8, 0.6],
        }}
        transition={{ duration: 2, repeat: Infinity }}
        style={{ filter: 'blur(20px)' }}
      />
      <motion.div
        className="absolute w-32 h-32 rounded-full bg-[#00F0FF]"
        animate={{
          scale: [1, 1.3, 1],
        }}
        transition={{ duration: 1.5, repeat: Infinity }}
        style={{ filter: 'blur(10px)' }}
      />
      
      {/* Ripple effects */}
      {[...Array(4)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full border-2 border-[#00F0FF]"
          initial={{ width: 50, height: 50, opacity: 1 }}
          animate={{ 
            width: [50, 300], 
            height: [50, 300], 
            opacity: [0.8, 0] 
          }}
          transition={{ 
            duration: 2, 
            repeat: Infinity, 
            delay: i * 0.5,
            ease: "easeOut"
          }}
        />
      ))}
      
      <Droplets className="absolute text-[#00F0FF] z-10" size={64} />
    </div>
  );
}

// ============== FLOATING DOCK NAVIGATION ==============
const FloatingDock = ({ currentPage }) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsVisible(currentScrollY < lastScrollY || currentScrollY < 100);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const navItems = [
    { icon: HomeIcon, label: "Home", path: "/" },
    { icon: Crown, label: "Dark Star", path: "/darkstar" },
    { icon: Radio, label: "Ass Radar", path: "/radar" },
    { icon: Waves, label: "Pool Party", path: "/poolparty" },
    { icon: Film, label: "Theater", path: "/theater" },
    { icon: MessageCircle, label: "Chat", path: "/chat" },
    { icon: Vote, label: "Booty Vote", path: "/vote" },
    { icon: User, label: "Profile", path: "/profile" },
  ];

  return (
    <motion.div
      data-testid="floating-dock"
      initial={{ y: 100, opacity: 0 }}
      animate={{ 
        y: isVisible ? 0 : 100, 
        opacity: isVisible ? 1 : 0 
      }}
      transition={{ duration: 0.3 }}
      className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50"
      onMouseEnter={() => setIsVisible(true)}
    >
      <div className="glass rounded-full px-4 py-3 flex items-center gap-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPage === item.path;
          return (
            <motion.button
              key={item.path}
              data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
              onClick={() => navigate(item.path)}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              className={`p-3 rounded-full transition-all ${
                isActive 
                  ? 'bg-[#D4AF37] text-black' 
                  : 'text-white/60 hover:text-white hover:bg-white/10'
              }`}
              title={item.label}
            >
              <Icon size={20} />
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
};

// ============== HOME PAGE ==============
const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#050505] via-[#121212] to-[#1a0a1a]" />
      
      {/* Animated circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#D4AF37]/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#FF0055]/10 rounded-full blur-3xl" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 text-center"
      >
        <h1 
          data-testid="app-title"
          className="text-7xl md:text-9xl font-bold mb-4"
          style={{ fontFamily: 'Playfair Display, serif' }}
        >
          <span className="gradient-text">ASS</span>
          <span className="text-white"> App</span>
          <span className="text-[#D4AF37]"> Live</span>
        </h1>
        
        <p className="text-xl text-[#A1A1AA] mb-12 max-w-xl mx-auto">
          The exclusive adult social experience. Where connections are real and the elite are verified.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <motion.button
            data-testid="get-verified-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/darkstar')}
            className="btn-gold flex items-center gap-2 justify-center"
          >
            <Crown size={20} />
            Dark Star Verified - Apply Now
          </motion.button>
          
          <motion.button
            data-testid="explore-btn"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/radar')}
            className="btn-outline-blue flex items-center gap-2 justify-center"
          >
            <Radio size={20} />
            Explore Ass Radar
          </motion.button>
        </div>

        {/* Tier badges */}
        <div className="mt-16 flex flex-wrap gap-4 justify-center">
          {['Pride', 'Taint', 'Couples', 'Just the Tip', 'Dark Star'].map((tier, i) => (
            <motion.div
              key={tier}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + i * 0.1 }}
              className={`px-4 py-2 rounded-full text-sm ${
                tier === 'Dark Star' 
                  ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]' 
                  : 'bg-white/5 text-white/60 border border-white/10'
              }`}
            >
              {tier}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

// ============== DARK STAR VERIFIED PAGE ==============
const DarkStarPage = () => {
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoData, setPhotoData] = useState(null);
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef();

  // Demo user - in production this would come from auth
  const demoUser = { id: "demo-user-1", username: "DemoUser" };

  useEffect(() => {
    checkStatus();
  }, []);

  const checkStatus = async () => {
    try {
      const res = await axios.get(`${API}/darkstar/status/${demoUser.id}`);
      setApplicationStatus(res.data);
    } catch (e) {
      console.error(e);
    }
  };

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

  const handleSubmit = async () => {
    if (!photoData) return;
    setSubmitting(true);
    try {
      await axios.post(`${API}/darkstar/apply`, {
        user_id: demoUser.id,
        username: demoUser.username,
        photo_data: photoData
      });
      checkStatus();
    } catch (e) {
      alert(e.response?.data?.detail || "Error submitting application");
    }
    setSubmitting(false);
  };

  return (
    <div className="min-h-screen p-8 pb-32">
      {/* Hero section */}
      <div 
        className="relative h-[50vh] rounded-3xl overflow-hidden mb-12"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1673512703111-c38c42a1f1a3?crop=entropy&cs=srgb&fm=jpg&q=85)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <Crown className="text-[#D4AF37]" size={40} />
              <h1 
                data-testid="darkstar-title"
                className="text-5xl font-bold"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                <span className="text-[#D4AF37]">Dark Star</span>
                <span className="text-white"> Verified</span>
              </h1>
            </div>
            <p className="text-xl text-[#A1A1AA] max-w-2xl">
              The most exclusive tier in ASS App Live. Not everyone makes it. 
              Submit your dark star for review and join the elite.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
        {/* Application form */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card-dark card-gold-border"
        >
          <h2 className="text-2xl font-bold text-[#D4AF37] mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
            Apply Now
          </h2>

          {applicationStatus?.status === 'pending' ? (
            <div data-testid="application-pending" className="text-center py-8">
              <Sparkles className="text-[#D4AF37] mx-auto mb-4" size={48} />
              <p className="text-xl text-[#D4AF37]">Application Pending</p>
              <p className="text-[#A1A1AA] mt-2">Our elite council is reviewing your submission</p>
            </div>
          ) : applicationStatus?.status === 'approved' ? (
            <div data-testid="application-approved" className="text-center py-8">
              <Crown className="text-[#D4AF37] mx-auto mb-4" size={48} />
              <p className="text-xl text-[#D4AF37]">Welcome to Dark Star Verified</p>
              <p className="text-[#A1A1AA] mt-2">You have achieved elite status</p>
            </div>
          ) : applicationStatus?.status === 'denied' && !applicationStatus?.can_apply ? (
            <div data-testid="application-denied" className="text-center py-8">
              <p className="text-xl text-[#FF0055]">Application Denied</p>
              <p className="text-[#A1A1AA] mt-2">You can reapply after 72 hours</p>
              <p className="text-sm text-[#52525B] mt-4 font-mono">
                Reapply available: {new Date(applicationStatus.can_reapply_at).toLocaleString()}
              </p>
            </div>
          ) : (
            <>
              <div 
                data-testid="photo-upload-zone"
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#D4AF37]/30 rounded-xl p-8 text-center cursor-pointer hover:border-[#D4AF37] transition-colors mb-6"
              >
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                ) : (
                  <>
                    <Upload className="mx-auto text-[#D4AF37]/50 mb-4" size={48} />
                    <p className="text-[#A1A1AA]">Click to upload your Dark Star photo</p>
                    <p className="text-sm text-[#52525B] mt-2">Only you and our reviewers will see this</p>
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
                data-testid="submit-application-btn"
                onClick={handleSubmit}
                disabled={!photoData || submitting}
                className="btn-gold w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Submitting...' : 'Submit Application'}
              </button>
            </>
          )}
        </motion.div>

        {/* Perks & Disclaimer */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6"
        >
          <div className="card-dark">
            <h3 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              Elite Perks
            </h3>
            <ul className="space-y-3">
              {[
                'EVERYTHING FREE - No restrictions',
                'All access to every feature',
                'VIP status at Pool Parties',
                'Priority in Ass Radar',
                'Exclusive chat rooms',
                'Direct messaging with anyone'
              ].map((perk, i) => (
                <li key={i} className="flex items-center gap-3 text-[#A1A1AA]">
                  <Sparkles className="text-[#D4AF37]" size={16} />
                  {perk}
                </li>
              ))}
            </ul>
          </div>

          <div data-testid="disclaimer" className="card-dark bg-[#1a0505] border-[#FF0055]/30">
            <h3 className="text-lg font-bold text-[#FF0055] mb-3">Disclaimer</h3>
            <p className="text-sm text-[#A1A1AA]">
              Dark Star Verified is an elite society. <strong className="text-white">Not everyone will make it.</strong> 
              Our council reviews each application carefully. If denied, you may reapply after 72 hours. 
              The perks are tremendous for those who qualify.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// ============== ASS RADAR PAGE ==============
const AssRadarPage = () => {
  const [nearbyUsers, setNearbyUsers] = useState([]);
  const [userTier] = useState('just_the_tip'); // Demo: premium tier

  useEffect(() => {
    // Demo data - in production this would use geolocation
    setNearbyUsers([
      { id: '1', username: 'StarGazer', tier: 'dark_star_verified', profile_pic: null, distance: '0.5 mi' },
      { id: '2', username: 'NightOwl', tier: 'just_the_tip', profile_pic: null, distance: '1.2 mi' },
      { id: '3', username: 'MoonChild', tier: 'taint', profile_pic: null, distance: '2.8 mi' },
      { id: '4', username: 'VelvetRose', tier: 'couples', profile_pic: null, distance: '3.5 mi' },
      { id: '5', username: 'Mystic', tier: 'pride', profile_pic: null, distance: '4.1 mi' },
    ]);
  }, []);

  const isPremium = userTier === 'just_the_tip' || userTier === 'dark_star_verified';

  return (
    <div className="min-h-screen p-8 pb-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex items-center gap-4 mb-8">
          <Radio className="text-[#00F0FF]" size={40} />
          <h1 
            data-testid="radar-title"
            className="text-4xl font-bold"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            <span className="text-[#00F0FF]">Ass</span>
            <span className="text-white"> Radar</span>
          </h1>
        </div>

        {/* Radar visualization */}
        <div 
          className="relative h-[500px] rounded-3xl overflow-hidden mb-8"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1566567638858-b35b987e405f?crop=entropy&cs=srgb&fm=jpg&q=85)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div className="absolute inset-0 bg-[#050505]/80" />
          
          {/* Radar circles */}
          <div className="absolute inset-0 flex items-center justify-center">
            {[1, 2, 3, 4].map((ring) => (
              <div
                key={ring}
                className="absolute rounded-full border border-[#00F0FF]/20"
                style={{
                  width: `${ring * 25}%`,
                  height: `${ring * 25}%`,
                }}
              />
            ))}
            
            {/* Center point (you) */}
            <div className="relative z-10">
              <div className="w-4 h-4 bg-[#D4AF37] rounded-full" />
              <div className="absolute inset-0 w-4 h-4 bg-[#D4AF37] rounded-full radar-pulse" />
            </div>

            {/* Blips/Users */}
            {nearbyUsers.map((user, i) => {
              const angle = (i / nearbyUsers.length) * Math.PI * 2;
              const distance = 30 + (i * 15);
              const x = Math.cos(angle) * distance;
              const y = Math.sin(angle) * distance;
              
              return (
                <motion.div
                  key={user.id}
                  data-testid={`radar-blip-${user.id}`}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  className="absolute cursor-pointer group"
                  style={{ 
                    left: `calc(50% + ${x}%)`,
                    top: `calc(50% + ${y}%)`,
                    transform: 'translate(-50%, -50%)'
                  }}
                >
                  {isPremium ? (
                    // Show profile for premium users
                    <div className="relative">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold
                        ${user.tier === 'dark_star_verified' ? 'bg-[#D4AF37]' : 
                          user.tier === 'just_the_tip' ? 'bg-[#FF0055]' : 'bg-[#00F0FF]'}`}
                      >
                        {user.username[0]}
                      </div>
                      <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="glass px-3 py-1 rounded-full whitespace-nowrap text-sm">
                          {user.username} · {user.distance}
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Show blip for basic users
                    <div className={`w-3 h-3 rounded-full radar-pulse
                      ${user.tier === 'dark_star_verified' ? 'bg-[#D4AF37]' : 
                        user.tier === 'just_the_tip' ? 'bg-[#FF0055]' : 'bg-[#00F0FF]'}`}
                    />
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Scanning line */}
          <motion.div
            className="absolute top-1/2 left-1/2 w-1/2 h-0.5 bg-gradient-to-r from-[#00F0FF] to-transparent origin-left"
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            style={{ transformOrigin: '0% 50%' }}
          />
        </div>

        {/* Nearby list */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {nearbyUsers.map((user) => (
            <motion.div
              key={user.id}
              data-testid={`user-card-${user.id}`}
              whileHover={{ scale: 1.02 }}
              className={`card-dark flex items-center gap-4 cursor-pointer
                ${user.tier === 'dark_star_verified' ? 'card-gold-border' : 
                  user.tier === 'just_the_tip' ? 'card-pink-border' : 'card-blue-border'}`}
            >
              <div className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold
                ${user.tier === 'dark_star_verified' ? 'bg-[#D4AF37] text-black' : 
                  user.tier === 'just_the_tip' ? 'bg-[#FF0055]' : 'bg-[#00F0FF] text-black'}`}
              >
                {user.username[0]}
              </div>
              <div className="flex-1">
                <p className="font-semibold text-white">{user.username}</p>
                <p className="text-sm text-[#A1A1AA]">{user.distance}</p>
              </div>
              {isPremium && (
                <button className="btn-outline-blue text-sm py-2 px-4">
                  <MessageCircle size={16} />
                </button>
              )}
            </motion.div>
          ))}
        </div>

        {!isPremium && (
          <div data-testid="upgrade-prompt" className="mt-8 text-center">
            <p className="text-[#A1A1AA] mb-4">
              Upgrade to <span className="text-[#FF0055]">Just the Tip</span> or <span className="text-[#D4AF37]">Dark Star Verified</span> to see profiles and chat!
            </p>
            <button className="btn-gold">Upgrade Now</button>
          </div>
        )}
      </motion.div>
    </div>
  );
};

// ============== POOL PARTY PAGE ==============
const PoolPartyPage = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [attendees, setAttendees] = useState([]);
  const [voteNominee, setVoteNominee] = useState('');

  useEffect(() => {
    // Hide splash after animation
    const timer = setTimeout(() => setShowSplash(false), 3000);
    
    // Fetch attendees
    fetchAttendees();
    
    return () => clearTimeout(timer);
  }, []);

  const fetchAttendees = async () => {
    try {
      const party = await axios.get(`${API}/poolparty/current`);
      const res = await axios.get(`${API}/poolparty/attendees/${party.data.id}`);
      setAttendees(res.data);
    } catch (e) {
      // Demo data
      setAttendees([
        { user_id: '1', username: 'GoldenStar', tier: 'dark_star_verified', is_voted_in: false },
        { user_id: '2', username: 'EliteOne', tier: 'dark_star_verified', is_voted_in: false },
        { user_id: '3', username: 'LuckyWinner', tier: 'voted', is_voted_in: true, votes: 42 },
        { user_id: '4', username: 'FanFavorite', tier: 'voted', is_voted_in: true, votes: 38 },
      ]);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* 3D Water Splash Overlay */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1 }}
            className="fixed inset-0 z-50 bg-[#050505]"
          >
            <Canvas camera={{ position: [0, 0, 5] }}>
              <ambientLight intensity={0.5} />
              <pointLight position={[10, 10, 10]} intensity={1} />
              <Suspense fallback={null}>
                <WaterSphere />
              </Suspense>
            </Canvas>
            
            {/* Water drips */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 bg-gradient-to-b from-[#00F0FF] to-transparent rounded-full"
                  style={{
                    left: `${Math.random() * 100}%`,
                    height: `${50 + Math.random() * 100}px`,
                  }}
                  initial={{ y: '-100%', opacity: 0 }}
                  animate={{ y: '200vh', opacity: [0, 1, 1, 0] }}
                  transition={{
                    duration: 2 + Math.random(),
                    delay: Math.random() * 2,
                    ease: 'easeIn'
                  }}
                />
              ))}
            </div>
            
            <div className="absolute inset-0 flex items-center justify-center">
              <h1 className="text-6xl font-bold text-[#00F0FF]" style={{ fontFamily: 'Playfair Display, serif' }}>
                Pool Party
              </h1>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Ticker */}
      <div data-testid="attendee-ticker" className="fixed top-0 left-0 right-0 z-40 bg-[#050505]/90 backdrop-blur-sm py-2 border-b border-white/10 overflow-hidden">
        <div className="ticker-content whitespace-nowrap inline-block">
          {[...attendees, ...attendees].map((a, i) => (
            <span key={i} className="mx-8 inline-flex items-center gap-2">
              {a.tier === 'dark_star_verified' ? (
                <Crown className="text-[#D4AF37]" size={16} />
              ) : (
                <Sparkles className="text-[#00F0FF]" size={16} />
              )}
              <span className={a.tier === 'dark_star_verified' ? 'text-[#D4AF37]' : 'text-[#00F0FF]'}>
                {a.username}
              </span>
              {a.is_voted_in && <span className="text-[#A1A1AA]">({a.votes} votes)</span>}
            </span>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div 
        className="min-h-screen pt-16 p-8 pb-32"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1533030265665-8a0445a83c61?crop=entropy&cs=srgb&fm=jpg&q=85)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[#050505]/90 via-[#050505]/70 to-[#050505]/90" />
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: showSplash ? 0 : 1, y: showSplash ? 20 : 0 }}
          transition={{ delay: 0.5 }}
          className="relative z-10 max-w-6xl mx-auto"
        >
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-4 mb-4">
              <Waves className="text-[#00F0FF]" size={48} />
              <h1 
                data-testid="poolparty-title"
                className="text-5xl font-bold"
                style={{ fontFamily: 'Playfair Display, serif' }}
              >
                <span className="text-[#00F0FF]">Summer</span>
                <span className="text-white"> Splash</span>
                <span className="text-[#D4AF37]"> 2026</span>
              </h1>
            </div>
            <p className="text-xl text-[#A1A1AA]">
              Semi-Annual Pool Party • Dark Star Verified + Voted Members Only
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Voting Box */}
            <div data-testid="voting-box" className="card-dark glass">
              <h2 className="text-2xl font-bold text-[#00F0FF] mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
                Vote for Your Tier
              </h2>
              <p className="text-[#A1A1AA] mb-6">
                Vote for someone in your tier to attend the Pool Party with Dark Star Verified members!
              </p>
              
              <div className="space-y-4">
                <input
                  data-testid="nominee-input"
                  type="text"
                  placeholder="Enter nominee's username"
                  value={voteNominee}
                  onChange={(e) => setVoteNominee(e.target.value)}
                  className="w-full"
                />
                <button 
                  data-testid="cast-vote-btn"
                  className="btn-gold w-full flex items-center justify-center gap-2"
                >
                  <Vote size={20} />
                  Cast Your Vote
                </button>
              </div>

              <div className="mt-6 pt-6 border-t border-white/10">
                <p className="text-sm text-[#52525B]">
                  Dark Star Verified & Just the Tip members get 2 extra votes!
                </p>
              </div>
            </div>

            {/* Attendees */}
            <div className="card-dark glass">
              <h2 className="text-2xl font-bold text-[#D4AF37] mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
                Confirmed Attendees
              </h2>
              
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {attendees.map((a, i) => (
                  <motion.div
                    key={a.user_id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    data-testid={`attendee-${a.user_id}`}
                    className={`flex items-center gap-4 p-3 rounded-xl ${
                      a.tier === 'dark_star_verified' ? 'bg-[#D4AF37]/10' : 'bg-[#00F0FF]/10'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                      a.tier === 'dark_star_verified' ? 'bg-[#D4AF37] text-black' : 'bg-[#00F0FF] text-black'
                    }`}>
                      {a.username[0]}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-white">{a.username}</p>
                      <p className="text-sm text-[#A1A1AA]">
                        {a.tier === 'dark_star_verified' ? 'Dark Star Verified' : `Voted In (${a.votes} votes)`}
                      </p>
                    </div>
                    {a.tier === 'dark_star_verified' && <Crown className="text-[#D4AF37]" size={20} />}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// ============== THEATER PAGE ==============
const TheaterPage = () => {
  const [queue, setQueue] = useState([]);
  const [currentVideo, setCurrentVideo] = useState(null);

  useEffect(() => {
    // Demo queue
    setQueue([
      { id: '1', username: 'Performer1', status: 'playing' },
      { id: '2', username: 'Performer2', status: 'queued' },
      { id: '3', username: 'Performer3', status: 'queued' },
    ]);
    setCurrentVideo({ id: '1', username: 'Performer1' });
  }, []);

  return (
    <div className="min-h-screen p-8 pb-32 bg-[#050505]">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex items-center gap-4 mb-8">
          <Film className="text-[#FF0055]" size={40} />
          <h1 
            data-testid="theater-title"
            className="text-4xl font-bold"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            <span className="text-[#FF0055]">Community</span>
            <span className="text-white"> Theater</span>
          </h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main stage */}
          <div className="lg:col-span-2">
            <div 
              data-testid="theater-stage"
              className="aspect-video bg-[#121212] rounded-2xl overflow-hidden relative"
            >
              {currentVideo ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <Play className="text-[#FF0055] mx-auto mb-4" size={64} />
                    <p className="text-xl text-white">Now Playing: {currentVideo.username}</p>
                  </div>
                </div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-[#A1A1AA]">No video playing</p>
                </div>
              )}
              
              {/* Spotlight effect */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-full bg-gradient-to-b from-[#FF0055]/20 to-transparent pointer-events-none" />
            </div>

            <div className="mt-6">
              <button 
                data-testid="submit-video-btn"
                className="btn-gold flex items-center gap-2"
              >
                <Upload size={20} />
                Submit Your Video (Queue)
              </button>
              <p className="text-sm text-[#52525B] mt-2">
                Taint & Couples tiers: One video at a time. Wait your turn in the queue.
              </p>
            </div>
          </div>

          {/* Queue */}
          <div data-testid="video-queue" className="card-dark">
            <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              Queue
            </h2>
            <div className="space-y-3">
              {queue.map((item, i) => (
                <div
                  key={item.id}
                  className={`flex items-center gap-3 p-3 rounded-xl ${
                    item.status === 'playing' ? 'bg-[#FF0055]/20 border border-[#FF0055]' : 'bg-white/5'
                  }`}
                >
                  <span className="text-[#A1A1AA] font-mono w-6">{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-white">{item.username}</p>
                    <p className="text-sm text-[#A1A1AA]">
                      {item.status === 'playing' ? 'Now Playing' : 'In Queue'}
                    </p>
                  </div>
                  {item.status === 'playing' && (
                    <div className="w-3 h-3 bg-[#FF0055] rounded-full animate-pulse" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ============== CHAT PAGE ==============
const ChatPage = () => {
  const [activeRoom, setActiveRoom] = useState('threesomes');
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [userTier] = useState('just_the_tip'); // Demo

  const rooms = [
    { id: 'threesomes', name: 'Threesomes, Foursomes & Moresomes', icon: Users },
    { id: 'couples_chat', name: 'Couples Chat', icon: Users },
    { id: 'single_ready', name: 'Single Ready to Mingle', icon: Users },
  ];

  const canAccessPrivateChat = userTier === 'just_the_tip' || userTier === 'dark_star_verified';

  useEffect(() => {
    // Demo messages
    setMessages([
      { id: '1', username: 'User1', message: 'Hey everyone!', created_at: new Date() },
      { id: '2', username: 'User2', message: 'Welcome to the chat!', created_at: new Date() },
    ]);
  }, [activeRoom]);

  if (!canAccessPrivateChat) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div data-testid="chat-locked" className="text-center">
          <MessageCircle className="text-[#FF0055] mx-auto mb-4" size={64} />
          <h2 className="text-2xl font-bold text-white mb-4">Private Video Chat</h2>
          <p className="text-[#A1A1AA] mb-6">
            Upgrade to <span className="text-[#FF0055]">Just the Tip</span> to access private video chat rooms
          </p>
          <button className="btn-gold">Upgrade Now</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8 pb-32">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-6xl mx-auto"
      >
        <div className="flex items-center gap-4 mb-8">
          <MessageCircle className="text-[#BD00FF]" size={40} />
          <h1 
            data-testid="chat-title"
            className="text-4xl font-bold"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            <span className="text-[#BD00FF]">Private</span>
            <span className="text-white"> Video Chat</span>
          </h1>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Room selector */}
          <div className="space-y-2">
            {rooms.map((room) => {
              const Icon = room.icon;
              return (
                <button
                  key={room.id}
                  data-testid={`room-${room.id}`}
                  onClick={() => setActiveRoom(room.id)}
                  className={`w-full text-left p-4 rounded-xl transition-all ${
                    activeRoom === room.id 
                      ? 'bg-[#BD00FF]/20 border border-[#BD00FF]' 
                      : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  <Icon className={activeRoom === room.id ? 'text-[#BD00FF]' : 'text-[#A1A1AA]'} size={20} />
                  <p className={`mt-2 text-sm ${activeRoom === room.id ? 'text-white' : 'text-[#A1A1AA]'}`}>
                    {room.name}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Chat area */}
          <div className="lg:col-span-3 card-dark flex flex-col h-[600px]">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {messages.map((msg) => (
                <div key={msg.id} className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#BD00FF] flex items-center justify-center font-bold text-white">
                    {msg.username[0]}
                  </div>
                  <div>
                    <p className="text-sm text-[#A1A1AA]">{msg.username}</p>
                    <p className="text-white">{msg.message}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <input
                data-testid="chat-input"
                type="text"
                placeholder="Type a message or drop a video..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="flex-1"
              />
              <button className="btn-gold px-6">
                <Send size={20} />
              </button>
            </div>

            <p className="text-xs text-[#52525B] mt-2">
              Submit videos privately - no regulation in this zone
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ============== BOOTY VOTE PAGE ==============
const BootyVotePage = () => {
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    // Demo leaderboard
    setLeaderboard([
      { user_id: '1', username: 'BootyQueen', score: 156, up_votes: 180, down_votes: 24 },
      { user_id: '2', username: 'PeachPerfect', score: 142, up_votes: 160, down_votes: 18 },
      { user_id: '3', username: 'CurveMaster', score: 128, up_votes: 145, down_votes: 17 },
      { user_id: '4', username: 'BunBun', score: 115, up_votes: 130, down_votes: 15 },
      { user_id: '5', username: 'CheekyOne', score: 98, up_votes: 120, down_votes: 22 },
    ]);
  }, []);

  return (
    <div className="min-h-screen p-8 pb-32">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-4xl mx-auto"
      >
        <div className="flex items-center gap-4 mb-8">
          <Vote className="text-[#FF0055]" size={40} />
          <h1 
            data-testid="bootyvote-title"
            className="text-4xl font-bold"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            <span className="text-[#FF0055]">Booty</span>
            <span className="text-white"> Vote</span>
          </h1>
        </div>

        {/* Leaderboard */}
        <div data-testid="leaderboard" className="card-dark">
          <h2 className="text-2xl font-bold text-[#D4AF37] mb-6" style={{ fontFamily: 'Playfair Display, serif' }}>
            Top Booties
          </h2>

          <div className="space-y-4">
            {leaderboard.map((user, i) => (
              <motion.div
                key={user.user_id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                data-testid={`leaderboard-${user.user_id}`}
                className={`flex items-center gap-4 p-4 rounded-xl ${
                  i === 0 ? 'bg-[#D4AF37]/20 border border-[#D4AF37]' :
                  i === 1 ? 'bg-[#C0C0C0]/10 border border-[#C0C0C0]/30' :
                  i === 2 ? 'bg-[#CD7F32]/10 border border-[#CD7F32]/30' :
                  'bg-white/5'
                }`}
              >
                <span className={`text-3xl font-bold font-mono w-12 ${
                  i === 0 ? 'text-[#D4AF37]' :
                  i === 1 ? 'text-[#C0C0C0]' :
                  i === 2 ? 'text-[#CD7F32]' :
                  'text-[#52525B]'
                }`}>
                  #{i + 1}
                </span>
                
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FF0055] to-[#BD00FF] flex items-center justify-center text-xl font-bold text-white">
                  {user.username[0]}
                </div>
                
                <div className="flex-1">
                  <p className="font-semibold text-white text-lg">{user.username}</p>
                  <p className="text-sm text-[#A1A1AA]">
                    <span className="text-green-500">+{user.up_votes}</span> / 
                    <span className="text-red-500"> -{user.down_votes}</span>
                  </p>
                </div>
                
                <div className="text-right">
                  <p className="text-2xl font-bold text-[#D4AF37]">{user.score}</p>
                  <p className="text-xs text-[#52525B]">points</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ============== PROFILE PAGE ==============
const ProfilePage = () => {
  const [userTier] = useState('just_the_tip');

  const tiers = [
    { id: 'pride', name: 'Pride', price: 'Free', color: '#52525B' },
    { id: 'taint', name: 'Taint', price: '$9.99/mo', color: '#00F0FF' },
    { id: 'couples', name: 'Couples', price: '$14.99/mo', color: '#BD00FF' },
    { id: 'just_the_tip', name: 'Just the Tip', price: '$29.99/mo', color: '#FF0055' },
    { id: 'dark_star_verified', name: 'Dark Star Verified', price: 'Invite Only', color: '#D4AF37' },
  ];

  return (
    <div className="min-h-screen p-8 pb-32">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-4xl mx-auto"
      >
        <div className="flex items-center gap-4 mb-8">
          <User className="text-[#D4AF37]" size={40} />
          <h1 
            data-testid="profile-title"
            className="text-4xl font-bold"
            style={{ fontFamily: 'Playfair Display, serif' }}
          >
            <span className="text-white">Your</span>
            <span className="text-[#D4AF37]"> Profile</span>
          </h1>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Profile card */}
          <div className="card-dark card-gold-border">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#FF0055] flex items-center justify-center text-3xl font-bold text-white">
                D
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">DemoUser</h2>
                <p className="text-[#A1A1AA]">demo@assapplive.com</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FF0055]/10 border border-[#FF0055]">
              <p className="text-sm text-[#A1A1AA]">Current Tier</p>
              <p className="text-xl font-bold text-[#FF0055]">Just the Tip</p>
            </div>
          </div>

          {/* Tier upgrades */}
          <div className="card-dark">
            <h3 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Playfair Display, serif' }}>
              Membership Tiers
            </h3>
            
            <div className="space-y-3">
              {tiers.map((tier) => (
                <div
                  key={tier.id}
                  data-testid={`tier-${tier.id}`}
                  className={`p-4 rounded-xl flex items-center justify-between ${
                    tier.id === userTier ? 'bg-white/10 border' : 'bg-white/5'
                  }`}
                  style={{ borderColor: tier.id === userTier ? tier.color : 'transparent' }}
                >
                  <div>
                    <p className="font-semibold" style={{ color: tier.color }}>{tier.name}</p>
                    <p className="text-sm text-[#A1A1AA]">{tier.price}</p>
                  </div>
                  {tier.id === userTier ? (
                    <span className="text-sm text-[#A1A1AA]">Current</span>
                  ) : tier.id === 'dark_star_verified' ? (
                    <button className="btn-gold text-sm py-2 px-4">Apply</button>
                  ) : (
                    <button className="btn-outline-blue text-sm py-2 px-4">Upgrade</button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ============== MAIN APP ==============
function App() {
  const location = useLocation();

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/darkstar" element={<DarkStarPage />} />
        <Route path="/radar" element={<AssRadarPage />} />
        <Route path="/poolparty" element={<PoolPartyPage />} />
        <Route path="/theater" element={<TheaterPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/vote" element={<BootyVotePage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
      <FloatingDock currentPage={location.pathname} />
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
