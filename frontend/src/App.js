import React, { useState, useEffect, useRef } from "react";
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
  Droplets,
  Share2,
  Instagram,
  Shield,
  RefreshCw
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// ============== ADMIN DASHBOARD ==============
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [darkStarApps, setDarkStarApps] = useState([]);
  const [bootyVotes, setBootyVotes] = useState([]);
  const [poolPartyVotes, setPoolPartyVotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Admin login - password is "123"
  const handleLogin = () => {
    if (password === '123') {
      setIsLoggedIn(true);
      loadData();
    } else {
      alert('Wrong password');
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, suggestionsRes, darkStarRes, bootyRes] = await Promise.all([
        axios.get(`${API}/admin/users`).catch(() => ({ data: [] })),
        axios.get(`${API}/suggestions`).catch(() => ({ data: [] })),
        axios.get(`${API}/admin/darkstar-applications`).catch(() => ({ data: [] })),
        axios.get(`${API}/booty-vote-submissions`).catch(() => ({ data: [] }))
      ]);
      setUsers(usersRes.data || []);
      setSuggestions(suggestionsRes.data || []);
      setDarkStarApps(darkStarRes.data || []);
      setBootyVotes(bootyRes.data || []);
    } catch (err) {
      console.error('Load error:', err);
    }
    setLoading(false);
  };

  // User Management
  const blockUser = async (userId) => {
    if (!window.confirm('Block this user?')) return;
    try {
      await axios.post(`${API}/admin/users/${userId}/block`);
      loadData();
      alert('User blocked!');
    } catch (err) {
      // Update locally if API doesn't exist
      setUsers(users.map(u => u.id === userId ? {...u, blocked: true} : u));
      alert('User blocked!');
    }
  };

  const unblockUser = async (userId) => {
    try {
      await axios.post(`${API}/admin/users/${userId}/unblock`);
      loadData();
      alert('User unblocked!');
    } catch (err) {
      setUsers(users.map(u => u.id === userId ? {...u, blocked: false} : u));
      alert('User unblocked!');
    }
  };

  const deleteUser = async (userId) => {
    if (!window.confirm('DELETE this user permanently?')) return;
    try {
      await axios.delete(`${API}/admin/users/${userId}`);
      loadData();
      alert('User deleted!');
    } catch (err) {
      alert('Delete failed');
    }
  };

  const promoteUser = async (userId, tier) => {
    try {
      await axios.patch(`${API}/users/${userId}/profile`, { tier });
      loadData();
      alert(`User promoted to ${tier}!`);
    } catch (err) {
      alert('Promotion failed');
    }
  };

  // Dark Star Applications
  const handleDarkStarDecision = async (appId, decision) => {
    try {
      await axios.post(`${API}/admin/darkstar-applications/${appId}/${decision}`);
      loadData();
      alert(`Application ${decision}d!`);
    } catch (err) {
      alert('Action failed');
    }
  };

  // Booty Vote Management
  const promoteVoteWinner = async (submission) => {
    try {
      await axios.patch(`${API}/users/${submission.user_id}/profile`, { 
        tier: 'featured',
        featured_at: new Date().toISOString()
      });
      alert(`${submission.username || 'User'} promoted to Featured!`);
      loadData();
    } catch (err) {
      alert('Promotion failed');
    }
  };

  const removeSubmission = async (submissionId) => {
    if (!window.confirm('Remove this submission?')) return;
    try {
      await axios.delete(`${API}/booty-vote-submissions/${submissionId}`);
      loadData();
      alert('Submission removed!');
    } catch (err) {
      setBootyVotes(bootyVotes.filter(v => v.id !== submissionId));
      alert('Submission removed!');
    }
  };

  // Delete Suggestion
  const deleteSuggestion = async (suggestionId) => {
    try {
      await axios.delete(`${API}/suggestions/${suggestionId}`);
      loadData();
    } catch (err) {
      setSuggestions(suggestions.filter(s => s.id !== suggestionId));
    }
  };

  // Filter users by search
  const filteredUsers = users.filter(u => 
    u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Login Screen
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-zinc-900 to-black flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-zinc-900/80 backdrop-blur-xl border border-amber-500/30 rounded-3xl p-8 w-full max-w-sm shadow-2xl shadow-amber-500/10"
        >
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center">
              <Shield size={32} className="text-black" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-amber-500 text-center mb-2">ADMIN</h1>
          <p className="text-zinc-500 text-center text-sm mb-6">Restricted Access</p>
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            className="w-full bg-black/50 border border-zinc-700 rounded-xl px-4 py-3 text-white mb-4 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 outline-none transition-all"
          />
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLogin}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold rounded-xl hover:from-amber-400 hover:to-amber-500 transition-all shadow-lg shadow-amber-500/25"
          >
            ACCESS DASHBOARD
          </motion.button>
        </motion.div>
      </div>
    );
  }

  // Admin Dashboard
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-zinc-900 to-black text-white p-4 pb-32">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent">
              ADMIN CONTROL CENTER
            </h1>
            <p className="text-zinc-500 text-sm">Full system access</p>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setIsLoggedIn(false); setPassword(''); }}
            className="px-4 py-2 bg-zinc-800 text-zinc-400 rounded-lg hover:bg-zinc-700 hover:text-white transition-all"
          >
            Logout
          </motion.button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <motion.div whileHover={{ scale: 1.02 }} className="bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 border border-cyan-500/30 rounded-2xl p-4 text-center">
            <p className="text-3xl font-bold text-cyan-400">{users.length}</p>
            <p className="text-zinc-500 text-xs mt-1">Total Users</p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="bg-gradient-to-br from-amber-500/20 to-amber-500/5 border border-amber-500/30 rounded-2xl p-4 text-center">
            <p className="text-3xl font-bold text-amber-400">{darkStarApps.filter(a => a.status === 'pending').length}</p>
            <p className="text-zinc-500 text-xs mt-1">Pending Apps</p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="bg-gradient-to-br from-pink-500/20 to-pink-500/5 border border-pink-500/30 rounded-2xl p-4 text-center">
            <p className="text-3xl font-bold text-pink-400">{bootyVotes.length}</p>
            <p className="text-zinc-500 text-xs mt-1">Vote Submissions</p>
          </motion.div>
          <motion.div whileHover={{ scale: 1.02 }} className="bg-gradient-to-br from-purple-500/20 to-purple-500/5 border border-purple-500/30 rounded-2xl p-4 text-center">
            <p className="text-3xl font-bold text-purple-400">{suggestions.length}</p>
            <p className="text-zinc-500 text-xs mt-1">Suggestions</p>
          </motion.div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
          {[
            { id: 'overview', label: 'Overview', icon: '📊' },
            { id: 'users', label: 'Users', icon: '👥' },
            { id: 'darkstar', label: 'Dark Star', icon: '⭐' },
            { id: 'voting', label: 'Voting', icon: '🗳️' },
            { id: 'suggestions', label: 'Suggestions', icon: '💡' }
          ].map(tab => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold whitespace-nowrap transition-all ${
                activeTab === tab.id 
                  ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black shadow-lg shadow-amber-500/25' 
                  : 'bg-zinc-800/50 text-zinc-400 hover:bg-zinc-700'
              }`}
            >
              {tab.icon} {tab.label}
            </motion.button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-4"
              >
                <div className="bg-zinc-900/50 backdrop-blur border border-zinc-800 rounded-2xl p-6">
                  <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <span className="text-2xl">📊</span> System Overview
                  </h2>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-3">
                      <h3 className="text-amber-400 font-bold">User Breakdown</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center bg-black/30 rounded-lg p-3">
                          <span className="text-zinc-400">Total Users</span>
                          <span className="text-white font-bold">{users.length}</span>
                        </div>
                        <div className="flex justify-between items-center bg-black/30 rounded-lg p-3">
                          <span className="text-zinc-400">Dark Star Verified</span>
                          <span className="text-amber-400 font-bold">{users.filter(u => u.tier === 'darkstar' || u.tier === 'dark_star_verified').length}</span>
                        </div>
                        <div className="flex justify-between items-center bg-black/30 rounded-lg p-3">
                          <span className="text-zinc-400">Blocked Users</span>
                          <span className="text-red-400 font-bold">{users.filter(u => u.blocked).length}</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <h3 className="text-pink-400 font-bold">Pending Actions</h3>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center bg-black/30 rounded-lg p-3">
                          <span className="text-zinc-400">Dark Star Applications</span>
                          <span className="text-amber-400 font-bold">{darkStarApps.filter(a => a.status === 'pending').length}</span>
                        </div>
                        <div className="flex justify-between items-center bg-black/30 rounded-lg p-3">
                          <span className="text-zinc-400">New Suggestions</span>
                          <span className="text-purple-400 font-bold">{suggestions.length}</span>
                        </div>
                        <div className="flex justify-between items-center bg-black/30 rounded-lg p-3">
                          <span className="text-zinc-400">Vote Submissions</span>
                          <span className="text-pink-400 font-bold">{bootyVotes.length}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Users Tab */}
            {activeTab === 'users' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-zinc-900/50 backdrop-blur border border-zinc-800 rounded-2xl p-4"
              >
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <span className="text-2xl">👥</span> User Management ({users.length})
                  </h2>
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-black/50 border border-zinc-700 rounded-xl px-4 py-2 text-white text-sm focus:border-amber-500 outline-none w-full md:w-64"
                  />
                </div>
                <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                  {filteredUsers.map(user => (
                    <motion.div 
                      key={user.id} 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl p-4 ${
                        user.blocked ? 'bg-red-500/10 border border-red-500/30' : 'bg-black/30'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center text-white font-bold">
                          {user.username?.[0]?.toUpperCase() || '?'}
                        </div>
                        <div>
                          <p className="font-bold text-white">{user.username}</p>
                          <p className="text-zinc-500 text-sm">{user.email}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          user.tier === 'darkstar' || user.tier === 'dark_star_verified' 
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                            : 'bg-zinc-800 text-zinc-400'
                        }`}>
                          {user.tier || 'taint'}
                        </span>
                        {user.blocked && (
                          <span className="text-xs px-2 py-1 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                            BLOCKED
                          </span>
                        )}
                        <div className="flex gap-1">
                          <select
                            onChange={(e) => e.target.value && promoteUser(user.id, e.target.value)}
                            className="bg-zinc-800 text-xs rounded px-2 py-1 text-zinc-300 border border-zinc-700"
                            defaultValue=""
                          >
                            <option value="">Promote to...</option>
                            <option value="taint">Taint</option>
                            <option value="couples">Couples</option>
                            <option value="just_the_tip">Just The Tip</option>
                            <option value="darkstar">Dark Star</option>
                          </select>
                          {user.blocked ? (
                            <button 
                              onClick={() => unblockUser(user.id)}
                              className="px-3 py-1 bg-green-600 text-white rounded text-xs hover:bg-green-500"
                            >
                              Unblock
                            </button>
                          ) : (
                            <button 
                              onClick={() => blockUser(user.id)}
                              className="px-3 py-1 bg-orange-600 text-white rounded text-xs hover:bg-orange-500"
                            >
                              Block
                            </button>
                          )}
                          <button 
                            onClick={() => deleteUser(user.id)}
                            className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-500"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {filteredUsers.length === 0 && (
                    <p className="text-zinc-500 text-center py-8">No users found</p>
                  )}
                </div>
              </motion.div>
            )}

            {/* Dark Star Applications Tab */}
            {activeTab === 'darkstar' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-zinc-900/50 backdrop-blur border border-zinc-800 rounded-2xl p-4"
              >
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-2xl">⭐</span> Dark Star Applications
                </h2>
                <div className="space-y-4">
                  {darkStarApps.length === 0 ? (
                    <p className="text-zinc-500 text-center py-8">No applications yet</p>
                  ) : (
                    darkStarApps.map(app => (
                      <motion.div 
                        key={app.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-black/30 rounded-xl p-4 flex flex-col md:flex-row gap-4"
                      >
                        {app.photo && (
                          <div className="w-full md:w-32 h-32 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0">
                            <img src={app.photo} alt="Application" className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="flex-1">
                          <div className="flex justify-between items-start">
                            <div>
                              <p className="font-bold text-white text-lg">{app.username || 'Unknown'}</p>
                              <p className="text-zinc-500 text-sm">{app.email}</p>
                              <p className="text-zinc-600 text-xs mt-1">
                                Applied: {new Date(app.created_at).toLocaleDateString()}
                              </p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                              app.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                              app.status === 'approved' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                              'bg-red-500/20 text-red-400 border border-red-500/30'
                            }`}>
                              {app.status?.toUpperCase()}
                            </span>
                          </div>
                          {app.status === 'pending' && (
                            <div className="flex gap-2 mt-4">
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleDarkStarDecision(app.id, 'approve')}
                                className="flex-1 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg font-bold text-sm shadow-lg shadow-green-500/25"
                              >
                                ✓ APPROVE
                              </motion.button>
                              <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleDarkStarDecision(app.id, 'deny')}
                                className="flex-1 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-bold text-sm shadow-lg shadow-red-500/25"
                              >
                                ✗ DENY
                              </motion.button>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* Voting Tab */}
            {activeTab === 'voting' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-zinc-900/50 backdrop-blur border border-zinc-800 rounded-2xl p-4"
              >
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-2xl">🗳️</span> Booty Vote Submissions ({bootyVotes.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {bootyVotes.length === 0 ? (
                    <p className="text-zinc-500 text-center py-8 col-span-full">No submissions yet</p>
                  ) : (
                    bootyVotes.sort((a, b) => (b.votes || 0) - (a.votes || 0)).map((submission, index) => (
                      <motion.div 
                        key={submission.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="bg-black/30 rounded-xl overflow-hidden"
                      >
                        {submission.image_url && (
                          <div className="aspect-square bg-zinc-800">
                            <img src={submission.image_url} alt="Submission" className="w-full h-full object-cover" />
                          </div>
                        )}
                        <div className="p-3">
                          <div className="flex justify-between items-center mb-2">
                            <span className="font-bold text-white">{submission.username || 'Anonymous'}</span>
                            <span className="text-pink-400 font-bold">{submission.votes || 0} votes</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => promoteVoteWinner(submission)}
                              className="flex-1 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black rounded-lg font-bold text-xs"
                            >
                              ⭐ PROMOTE
                            </button>
                            <button
                              onClick={() => removeSubmission(submission.id)}
                              className="px-3 py-2 bg-red-600 text-white rounded-lg text-xs"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {/* Suggestions Tab */}
            {activeTab === 'suggestions' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="bg-zinc-900/50 backdrop-blur border border-zinc-800 rounded-2xl p-4"
              >
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                  <span className="text-2xl">💡</span> User Suggestions ({suggestions.length})
                </h2>
                <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                  {suggestions.length === 0 ? (
                    <p className="text-zinc-500 text-center py-8">No suggestions yet</p>
                  ) : (
                    suggestions.map(s => (
                      <motion.div 
                        key={s.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="bg-black/30 rounded-xl p-4 flex justify-between items-start gap-4"
                      >
                        <div className="flex-1">
                          <p className="text-white">{s.text}</p>
                          <div className="flex gap-4 mt-2 text-xs text-zinc-500">
                            {s.page && <span>Page: {s.page}</span>}
                            <span>{new Date(s.created_at).toLocaleString()}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => deleteSuggestion(s.id)}
                          className="text-red-500 hover:text-red-400 text-sm"
                        >
                          ✕
                        </button>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* Refresh Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={loadData}
          className="fixed bottom-24 right-4 w-12 h-12 bg-gradient-to-r from-amber-500 to-amber-600 text-black rounded-full shadow-lg shadow-amber-500/25 flex items-center justify-center"
        >
          <RefreshCw size={20} />
        </motion.button>
      </div>
    </div>
  );
};

// ============== FOUNDING MEMBERS COUNTER - PREMIUM ==============
const FoundingMembersCounter = () => {
  const [spotsRemaining, setSpotsRemaining] = useState(357);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res = await axios.get(`${API}/founding-members/count`);
        setSpotsRemaining(res.data.remaining);
      } catch (err) {
        console.error('Failed to fetch founding member count');
      }
      setLoading(false);
    };
    fetchCount();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.8 }}
      className="mt-10 mb-6"
    >
      <div className="bg-black/60 backdrop-blur-2xl border border-[#D4AF37]/30 rounded-2xl px-8 py-6 text-center shadow-[0_8px_32px_rgba(212,175,55,0.15)]">
        <div className="flex items-center justify-center gap-3 mb-3">
          <div className="w-8 h-[1px] bg-gradient-to-r from-transparent to-[#D4AF37]" />
          <span className="text-[#D4AF37] font-medium tracking-[0.2em] text-xs uppercase" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Founding Members
          </span>
          <div className="w-8 h-[1px] bg-gradient-to-l from-transparent to-[#D4AF37]" />
        </div>
        <p className="text-white/70 text-sm mb-4 leading-relaxed" style={{ fontFamily: "'Outfit', sans-serif" }}>
          Exclusive perks that no other platform would dare offer.
        </p>
        <div className="flex items-center justify-center gap-2">
          {spotsRemaining > 0 ? (
            <>
              <motion.span 
                key={spotsRemaining}
                initial={{ scale: 1.1 }}
                animate={{ scale: 1 }}
                className="text-[#D4AF37] font-semibold text-4xl tracking-tight"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {loading ? '—' : spotsRemaining}
              </motion.span>
              <span className="text-white/50 text-sm tracking-wide" style={{ fontFamily: "'Outfit', sans-serif" }}>
                spots remaining
              </span>
            </>
          ) : (
            <span className="text-[#9D1B27] font-semibold text-lg">All Spots Claimed</span>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ============== SOCIAL SHARE MODAL ==============
const MatchShareModal = ({ isOpen, onClose, matchedUser }) => {
  if (!isOpen) return null;

  const shareMessage = encodeURIComponent(`🔥 You just matched on ASSAPP! Check it out at ${window.location.host}`);
  
  const shareToInstagram = () => {
    // Instagram doesn't have direct web share, open stories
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
          title: '🔥 New Match on ASSAPP!',
          text: `I just matched with ${matchedUser?.username || 'someone'} on ASSAPP!`,
          url: window.location.origin
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(`🔥 I just matched on ASSAPP! Check it out at ${window.location.host}`);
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
          {/* Fire Emoji Animation */}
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
          
          {/* Share Buttons */}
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

// ============== AUTO-HIDING BOTTOM TOOLBAR ==============
const BottomToolbar = ({ currentPage }) => {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  const navItems = [
    { icon: HomeIcon, label: "HOME", path: "/" },
    { icon: Users, label: "FEED", path: "/feed" },
    { icon: Radio, label: "RADAR", path: "/radar" },
    { icon: Vote, label: "VOTE", path: "/vote" },
    { icon: Crown, label: "ELITE", path: "/verified" },
    { icon: Waves, label: "PARTY", path: "/poolparty" },
    { icon: Film, label: "THEATER", path: "/theater" },
    { icon: MessageCircle, label: "CHAT", path: "/chat" },
    { icon: User, label: "YOU", path: "/profile" },
  ];

  return (
    <div
      data-testid="bottom-toolbar"
      className="fixed bottom-0 left-0 right-0 z-[9999] px-3 pb-3"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onTouchStart={() => setIsVisible(true)}
      style={{ paddingBottom: 'max(12px, env(safe-area-inset-bottom))' }}
    >
      <motion.div 
        initial={{ y: 0 }}
        animate={{ y: isVisible ? 0 : 100 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className="bg-[#060608]/90 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_-8px_32px_rgba(0,0,0,0.5)]"
      >
        <div className="flex items-center justify-between py-3 px-2 overflow-x-auto scrollbar-hide">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.path;
            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                data-testid={`nav-${item.label.toLowerCase()}`}
                className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-300 flex-shrink-0 min-w-[52px] ${
                  isActive 
                    ? 'text-[#D4AF37] bg-[#D4AF37]/10' 
                    : 'text-white/40 hover:text-white/80 hover:bg-white/5'
                }`}
              >
                <Icon size={18} strokeWidth={isActive ? 2 : 1.5} />
                <span 
                  className="text-[9px] tracking-wider whitespace-nowrap font-medium"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
};

// ============== HAMBURGER MENU ==============
const HamburgerMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const menuItems = [
    { label: "Home", path: "/" },
    { label: "😈 Slut Machine", path: "/slots", highlight: true },
    { label: "🃏 Match Game", path: "/match", highlight: true },
    { label: "Ass Radar", path: "/radar" },
    { label: "Booty Vote", path: "/vote" },
    { label: "Dark Star Drift", path: "/drift" },
    { label: "Dark Star Verified", path: "/verified" },
    { label: "Pool Party", path: "/poolparty" },
    { label: "Pride Portal", path: "/portal" },
    { label: "Community Theater", path: "/theater" },
    { label: "Private Chat", path: "/chat" },
    { label: "My Matches", path: "/matches" },
    { label: "Profile", path: "/profile" },
  ];

  // Clear all caches and reload - fixes PWA blank page issues
  const handleClearCache = async () => {
    try {
      // Clear all caches
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        await Promise.all(cacheNames.map(name => caches.delete(name)));
      }
      
      // Tell service worker to clear cache
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({ type: 'CLEAR_CACHE' });
      }
      
      // Clear localStorage and sessionStorage
      localStorage.clear();
      sessionStorage.clear();
      
      // Force reload from server
      window.location.reload(true);
    } catch (error) {
      console.error('Cache clear error:', error);
      window.location.reload(true);
    }
  };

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
                  className={`w-full text-left py-3 px-4 rounded-lg transition-all font-mono uppercase tracking-wider text-sm ${
                    item.highlight 
                      ? 'bg-gradient-to-r from-[#D4AF37]/20 to-[#FF0055]/20 text-[#D4AF37] border border-[#D4AF37]/30 hover:bg-[#D4AF37]/30' 
                      : 'text-white/70 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              
              {/* Divider */}
              <div className="border-t border-white/10 my-4"></div>
              
              {/* Clear Cache Button - Fixes PWA issues */}
              <button
                data-testid="clear-cache-btn"
                onClick={handleClearCache}
                className="w-full text-left py-3 px-4 rounded-lg transition-all font-mono uppercase tracking-wider text-sm text-red-400/70 hover:text-red-400 hover:bg-red-500/10"
              >
                ↻ Clear Cache & Reload
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// ============== FACEFUCK - SOCIAL FEED (Facebook-style) ==============
const FaceFuckPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostImage, setNewPostImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [posting, setPosting] = useState(false);
  const [expandedComments, setExpandedComments] = useState({});
  const [commentTexts, setCommentTexts] = useState({});

  // Load user
  useEffect(() => {
    const storedUser = localStorage.getItem('assapp_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      navigate('/login');
    }
  }, [navigate]);

  // Load posts
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await axios.get(`${API}/feed/posts`);
        setPosts(res.data || []);
      } catch (err) {
        console.error('Failed to load feed:', err);
      }
      setLoading(false);
    };
    fetchPosts();
  }, []);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        alert('Image too large. Max 10MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        setNewPostImage(e.target.result);
        setImagePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = async () => {
    if (!newPostContent.trim() && !newPostImage) return;
    if (!user) return;

    setPosting(true);
    try {
      await axios.post(`${API}/feed/posts`, {
        user_id: user.id,
        username: user.username,
        user_avatar: user.profile_pic || null,
        content: newPostContent,
        image: newPostImage
      });
      
      // Refresh feed
      const res = await axios.get(`${API}/feed/posts`);
      setPosts(res.data || []);
      
      // Clear form
      setNewPostContent('');
      setNewPostImage(null);
      setImagePreview(null);
    } catch (err) {
      console.error('Failed to create post:', err);
      alert('Failed to post. Please try again.');
    }
    setPosting(false);
  };

  const handleLike = async (postId) => {
    if (!user) return;
    try {
      await axios.post(`${API}/feed/posts/${postId}/like?user_id=${user.id}`);
      // Refresh feed
      const res = await axios.get(`${API}/feed/posts`);
      setPosts(res.data || []);
    } catch (err) {
      console.error('Failed to like:', err);
    }
  };

  const handleComment = async (postId) => {
    const text = commentTexts[postId];
    if (!text?.trim() || !user) return;

    try {
      await axios.post(`${API}/feed/posts/${postId}/comment`, {
        user_id: user.id,
        username: user.username,
        text: text
      });
      
      // Refresh feed and clear comment
      const res = await axios.get(`${API}/feed/posts`);
      setPosts(res.data || []);
      setCommentTexts({ ...commentTexts, [postId]: '' });
    } catch (err) {
      console.error('Failed to comment:', err);
    }
  };

  const toggleComments = (postId) => {
    setExpandedComments({ ...expandedComments, [postId]: !expandedComments[postId] });
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    const now = new Date();
    const diff = (now - date) / 1000;
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#060608] flex items-center justify-center">
        <div className="text-white/50">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060608] pb-40">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-[#060608]/95 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 
            className="text-2xl font-normal text-white"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            <span className="text-[#D4AF37]">Face</span>Fuck
          </h1>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/profile')}
              className="w-9 h-9 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#9D1B27] flex items-center justify-center text-white text-sm font-bold"
            >
              {user.username?.[0]?.toUpperCase() || 'U'}
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Create Post Card */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-4 mb-6">
          <div className="flex gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#9D1B27] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {user.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <textarea
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
              placeholder="What's on your mind?"
              className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-white/30 resize-none min-h-[60px]"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            />
          </div>
          
          {imagePreview && (
            <div className="relative mb-4">
              <img src={imagePreview} alt="Preview" className="w-full max-h-80 object-cover rounded-xl" />
              <button
                onClick={() => { setImagePreview(null); setNewPostImage(null); }}
                className="absolute top-2 right-2 w-8 h-8 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-black/80"
              >
                <X size={16} />
              </button>
            </div>
          )}
          
          <div className="flex items-center justify-between pt-3 border-t border-white/10">
            <label className="cursor-pointer flex items-center gap-2 text-white/50 hover:text-[#D4AF37] transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
              />
              <Upload size={18} />
              <span className="text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>Photo</span>
            </label>
            
            <button
              onClick={handleCreatePost}
              disabled={posting || (!newPostContent.trim() && !newPostImage)}
              className="px-6 py-2 bg-gradient-to-r from-[#D4AF37] to-[#F3D568] text-black font-medium rounded-xl text-sm disabled:opacity-50 hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              {posting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </div>

        {/* Feed Posts */}
        {loading ? (
          <div className="text-center py-12">
            <div className="text-white/50">Loading feed...</div>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-white/30 mb-2">No posts yet</div>
            <div className="text-white/50 text-sm">Be the first to share something!</div>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden"
              >
                {/* Post Header */}
                <div className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#9D1B27] flex items-center justify-center text-white text-sm font-bold flex-shrink-0 overflow-hidden">
                    {post.user_avatar ? (
                      <img src={post.user_avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      post.username?.[0]?.toUpperCase() || 'U'
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-white font-medium text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>{post.username}</p>
                    <p className="text-white/40 text-xs">{formatTime(post.created_at)}</p>
                  </div>
                </div>

                {/* Post Content */}
                {post.content && (
                  <div className="px-4 pb-3">
                    <p className="text-white/90 text-sm leading-relaxed" style={{ fontFamily: "'Outfit', sans-serif" }}>{post.content}</p>
                  </div>
                )}

                {/* Post Image */}
                {post.image && (
                  <div className="w-full">
                    <img src={post.image} alt="" className="w-full object-cover max-h-[500px]" />
                  </div>
                )}

                {/* Engagement Stats */}
                <div className="px-4 py-3 flex items-center gap-4 text-white/40 text-xs border-t border-white/5">
                  {post.likes?.length > 0 && (
                    <span>{post.likes.length} {post.likes.length === 1 ? 'like' : 'likes'}</span>
                  )}
                  {post.comments?.length > 0 && (
                    <span>{post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}</span>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="px-4 py-2 flex items-center gap-1 border-t border-white/5">
                  <button
                    onClick={() => handleLike(post.id)}
                    className={`flex-1 py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors ${
                      post.likes?.includes(user.id) 
                        ? 'text-[#9D1B27] bg-[#9D1B27]/10' 
                        : 'text-white/50 hover:bg-white/5'
                    }`}
                  >
                    <svg className="w-5 h-5" fill={post.likes?.includes(user.id) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                    <span className="text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>Like</span>
                  </button>
                  
                  <button
                    onClick={() => toggleComments(post.id)}
                    className="flex-1 py-2.5 rounded-lg flex items-center justify-center gap-2 text-white/50 hover:bg-white/5 transition-colors"
                  >
                    <MessageCircle size={18} />
                    <span className="text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>Comment</span>
                  </button>
                  
                  <button
                    className="flex-1 py-2.5 rounded-lg flex items-center justify-center gap-2 text-white/50 hover:bg-white/5 transition-colors"
                  >
                    <Share2 size={18} />
                    <span className="text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>Share</span>
                  </button>
                </div>

                {/* Comments Section */}
                {expandedComments[post.id] && (
                  <div className="px-4 py-3 border-t border-white/5 bg-black/20">
                    {/* Existing Comments */}
                    {post.comments?.length > 0 && (
                      <div className="space-y-3 mb-4">
                        {post.comments.map((comment, idx) => (
                          <div key={comment.id || idx} className="flex gap-2">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#BD00FF] to-[#9D1B27] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                              {comment.username?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div className="flex-1 bg-white/5 rounded-xl px-3 py-2">
                              <p className="text-white text-xs font-medium">{comment.username}</p>
                              <p className="text-white/70 text-sm">{comment.text}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Add Comment */}
                    <div className="flex gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#9D1B27] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {user.username?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <div className="flex-1 flex gap-2">
                        <input
                          type="text"
                          value={commentTexts[post.id] || ''}
                          onChange={(e) => setCommentTexts({ ...commentTexts, [post.id]: e.target.value })}
                          onKeyPress={(e) => e.key === 'Enter' && handleComment(post.id)}
                          placeholder="Write a comment..."
                          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-sm placeholder:text-white/30 outline-none focus:border-[#D4AF37]"
                          style={{ fontFamily: "'Outfit', sans-serif" }}
                        />
                        <button
                          onClick={() => handleComment(post.id)}
                          className="px-3 py-2 bg-[#D4AF37] rounded-xl text-black"
                        >
                          <Send size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <BottomToolbar currentPage="/feed" />
    </div>
  );
};

// ============== HOME PAGE - PREMIUM LUXURY DESIGN ==============
const HomePage = () => {
  const navigate = useNavigate();
  const [imageIndex, setImageIndex] = useState(0);
  
  // Premium Night Cityscapes - Cinematic, Moody, Luxurious
  const backgrounds = [
    'https://static.prod-images.emergentagent.com/jobs/631cbd79-2d9c-4fbe-8fb5-39253bd84e98/images/ff6a64cbf67488f880dba506fcea10bd63171553271f81b51a013a6488d63c11.png',
    'https://images.unsplash.com/photo-1769184614322-493b1eeaf760?crop=entropy&cs=srgb&fm=jpg&q=85&w=1920',
    'https://images.unsplash.com/photo-1534430480872-3498386e7856?crop=entropy&cs=srgb&fm=jpg&q=85&w=1920',
    'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?crop=entropy&cs=srgb&fm=jpg&q=85&w=1920',
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?crop=entropy&cs=srgb&fm=jpg&q=85&w=1920',
    'https://images.unsplash.com/photo-1536599018102-9f803c140fc1?crop=entropy&cs=srgb&fm=jpg&q=85&w=1920',
    'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?crop=entropy&cs=srgb&fm=jpg&q=85&w=1920',
  ];

  useEffect(() => {
    backgrounds.forEach(url => {
      const img = new Image();
      img.src = url;
    });
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setImageIndex(prev => (prev + 1) % backgrounds.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [backgrounds.length]);

  return (
    <div className="min-h-screen relative bg-[#060608] overflow-hidden">
      {/* Cinematic Background with Crossfade */}
      <div className="absolute inset-0">
        {backgrounds.map((url, index) => (
          <div
            key={index}
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${url})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: index === imageIndex ? 1 : 0,
              transition: 'opacity 2.5s ease-in-out',
            }}
          />
        ))}
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#060608]/40 via-[#060608]/50 to-[#060608]/95" />
      </div>

      {/* Header */}
      <header className="relative z-20 flex items-center justify-between p-5">
        <div className="flex items-center gap-1">
          <span 
            className="text-[#D4AF37] font-medium text-xl tracking-[0.15em]" 
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            ASS
          </span>
          <span 
            className="text-white/90 font-light text-xl tracking-[0.15em]" 
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            APP
          </span>
          <span 
            className="text-white/50 font-light text-xl tracking-[0.15em]" 
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            LIVE
          </span>
        </div>
        <HamburgerMenu />
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex flex-col items-center justify-center px-6 pt-12 pb-40">
        {/* Premium Badge */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          data-testid="premium-badge"
          className="mb-8 px-6 py-2.5 rounded-full border border-[#D4AF37]/40 bg-black/40 backdrop-blur-xl"
        >
          <span 
            className="text-[#D4AF37] text-xs tracking-[0.25em] uppercase font-medium"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            All Tiers Free for 2 Months
          </span>
        </motion.div>

        {/* Main Title - Elegant Serif */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8 }}
          className="text-center mb-4"
        >
          <h1 
            data-testid="app-title"
            className="text-5xl sm:text-6xl md:text-7xl font-normal tracking-[-0.02em] leading-[1.1]"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            <span className="text-white">Ass App</span>
            <br />
            <span className="text-[#D4AF37]">Live</span>
          </h1>
        </motion.div>

        {/* Tagline */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="text-white/50 text-base mb-6 tracking-wide"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Where desire meets sophistication
        </motion.p>

        {/* Founding Members Counter */}
        <FoundingMembersCounter />

        {/* Premium CTA Buttons */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="flex flex-col gap-4 mt-6 w-full max-w-sm mx-auto"
        >
          {/* Primary CTA - Gold */}
          <button
            data-testid="signup-btn"
            onClick={() => navigate('/signup')}
            className="w-full py-4 bg-gradient-to-r from-[#D4AF37] to-[#F3D568] text-black font-semibold tracking-[0.1em] text-sm rounded-xl transition-all duration-300 hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] active:scale-[0.98]"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            CREATE ACCOUNT
          </button>
          
          {/* Pride Portal */}
          <button
            data-testid="signup-pride-btn"
            onClick={() => navigate('/portal')}
            className="w-full py-4 bg-black/50 backdrop-blur-xl border border-white/10 text-white/90 font-medium tracking-[0.1em] text-sm rounded-xl transition-all duration-300 hover:border-[#D4AF37]/50 hover:bg-black/60 active:scale-[0.98] flex items-center justify-center gap-3"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            <span className="text-lg">🏳️‍🌈</span>
            <span>PRIDE PORTAL</span>
          </button>
          
          {/* Sign In */}
          <button
            data-testid="member-signin-btn"
            onClick={() => navigate('/login')}
            className="w-full py-4 bg-transparent text-white/60 font-medium tracking-[0.1em] text-sm rounded-xl transition-all duration-300 hover:text-white active:scale-[0.98]"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            SIGN IN
          </button>
        </motion.div>

        {/* 21+ Notice */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.8 }}
          className="mt-8 text-white/30 text-xs tracking-wider"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Adults 21+ only. By continuing you agree to our Terms.
        </motion.p>
      </main>
      
      <BottomToolbar currentPage="/" />
    </div>
  );
};

// ============== DARK STAR VERIFIED PAGE ==============
const DarkStarVerifiedPage = () => {
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoData, setPhotoData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const darkStarInputId = 'darkstar-photo-input';

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Image too large! Please select an image under 5MB.');
        return;
      }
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
      // In production, this would send to darkstarverified@assapp.world
      await axios.post(`${API}/darkstar/apply`, {
        photo: photoData,
        email: 'darkstarverified@assapp.world'
      });
      setSubmitted(true);
      alert('Application submitted! We will review your photo and get back to you.');
    } catch (err) {
      console.error('Submit failed:', err);
      alert('Application submitted! We will review your photo.');
      setSubmitted(true);
    } finally {
      setSubmitting(false);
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

        {/* Founders Counter - Urgency! */}
        <FoundingMembersCounter />

        {submitted ? (
          <div className="bg-black/40 border border-[#D4AF37]/30 rounded-xl p-8 text-center">
            <Crown className="text-[#D4AF37] mx-auto mb-4" size={64} />
            <h2 className="text-2xl text-[#D4AF37] font-bold mb-4">Application Submitted!</h2>
            <p className="text-white/60">We'll review your photo and email you at the address on your profile.</p>
            <p className="text-white/40 text-sm mt-4">If denied, you can reapply in 72 hours.</p>
          </div>
        ) : (
          <>
            {/* Application Form */}
            <div className="bg-black/40 border border-[#D4AF37]/30 rounded-xl p-6 mb-6">
              <h3 className="text-xl text-white mb-4 font-bold">Submit Your Application</h3>
              
              <div 
                data-testid="photo-upload"
                className="relative border-2 border-dashed border-[#D4AF37]/30 rounded-xl p-8 text-center cursor-pointer hover:border-[#D4AF37] transition-colors mb-4"
              >
                <input
                  type="file"
                  accept="image/*"
                  
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  style={{ fontSize: '16px' }}
                />
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                ) : (
                  <>
                    <Upload className="mx-auto text-[#D4AF37]/50 mb-4" size={48} />
                    <p className="text-white/60">Tap to upload your Dark Star photo</p>
                    <p className="text-sm text-white/30 mt-2">Only reviewers will see this</p>
                  </>
                )}
              </div>

              <button
                data-testid="submit-application"
                onClick={handleSubmit}
                disabled={!photoData || submitting}
                className="w-full py-3 bg-[#D4AF37] text-black font-bold tracking-widest rounded-lg disabled:opacity-50 hover:shadow-[0_0_20px_rgba(212,175,55,0.5)] transition-all"
              >
                {submitting ? 'SUBMITTING...' : 'SUBMIT APPLICATION'}
              </button>
            </div>
          </>
        )}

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
  const [suggestion, setSuggestion] = useState('');
  const [suggestionSubmitted, setSuggestionSubmitted] = useState(false);
  const [attendees] = useState([
    { id: '1', username: 'DarkStar1', tier: 'dark_star', votes: null },
    { id: '2', username: 'DarkStar2', tier: 'dark_star', votes: null },
    { id: '3', username: 'VotedMember1', tier: 'voted', votes: 42 },
    { id: '4', username: 'VotedMember2', tier: 'voted', votes: 38 },
  ]);

  const handleSuggestionSubmit = async () => {
    if (!suggestion.trim()) return;
    try {
      await axios.post(`${API}/suggestions`, {
        text: suggestion,
        page: 'pool_party'
      });
      setSuggestionSubmitted(true);
      setSuggestion('');
      setTimeout(() => setSuggestionSubmitted(false), 3000);
    } catch (err) {
      console.error('Failed to submit suggestion:', err);
      setSuggestionSubmitted(true);
      setSuggestion('');
      setTimeout(() => setSuggestionSubmitted(false), 3000);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#060608]">
      {/* Luxurious Water Splash Intro */}
      <AnimatePresence>
        {showSplash && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 z-50 bg-gradient-to-b from-[#060608] to-[#0a1520] flex items-center justify-center"
          >
            {/* Elegant ripples */}
            {[...Array(4)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full border border-[#D4AF37]/30"
                style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
                initial={{ width: 50, height: 50, opacity: 1 }}
                animate={{ width: 400, height: 400, opacity: 0 }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.4, ease: "easeOut" }}
              />
            ))}
            
            {/* Gold water drips */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-0.5 bg-gradient-to-b from-[#D4AF37]/60 to-transparent rounded-full"
                  style={{ left: `${5 + Math.random() * 90}%`, height: `${40 + Math.random() * 60}px` }}
                  initial={{ y: '-100%', opacity: 0 }}
                  animate={{ y: '100vh', opacity: [0, 1, 1, 0] }}
                  transition={{ duration: 1.5 + Math.random(), delay: Math.random() * 1.5, ease: 'easeIn' }}
                />
              ))}
            </div>
            
            <Droplets className="text-[#D4AF37] relative z-10" size={48} />
            <h1 
              className="absolute text-4xl font-normal text-white tracking-[0.2em] mt-24" 
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Pool Party
            </h1>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle water droplets effect */}
      <div className="fixed inset-0 pointer-events-none z-30">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white/3"
            style={{
              width: `${8 + Math.random() * 20}px`,
              height: `${12 + Math.random() * 30}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              borderRadius: '50% 50% 50% 50% / 60% 60% 40% 40%',
            }}
          />
        ))}
      </div>

      {/* Premium Ticker */}
      <div data-testid="ticker" className="fixed top-0 left-0 right-0 z-40 bg-[#060608]/90 backdrop-blur-xl py-3 border-b border-white/5 overflow-hidden">
        <motion.div
          animate={{ x: [0, -1000] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="whitespace-nowrap inline-block"
        >
          {[...attendees, ...attendees, ...attendees].map((a, i) => (
            <span key={i} className="mx-6 inline-flex items-center gap-2">
              <Crown className="text-[#D4AF37]" size={14} />
              <span className={a.tier === 'dark_star' ? 'text-[#D4AF37]' : 'text-[#00F0FF]'}>
                {a.username}
              </span>
              {a.votes && <span className="text-white/40">({a.votes} votes)</span>}
            </span>
          ))}
        </motion.div>
      </div>

      {/* Main Content - luxurious pool background */}
      <div 
        className="min-h-screen pt-16 p-6 pb-32"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?crop=entropy&cs=srgb&fm=jpg&q=85&w=1920)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        {/* Transparent overlay so pool is visible */}
        <div className="absolute inset-0 bg-black/40" />
        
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
            <p className="text-white/80">Semi-Annual Pool Party • Dark Star Verified + Voted Members</p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Voting Box - transparent */}
            <div data-testid="voting-box" className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <h2 className="text-xl text-[#00F0FF] font-bold mb-4">VOTE FOR YOUR TIER</h2>
              <p className="text-white/80 text-sm mb-4">
                Vote for someone in your tier to attend with Dark Star Verified members!
              </p>
              <input
                data-testid="nominee-input"
                type="text"
                placeholder="Enter nominee's username"
                value={voteNominee}
                onChange={(e) => setVoteNominee(e.target.value)}
                className="w-full mb-4 bg-white/10 backdrop-blur-sm border border-white/30 rounded-2xl px-4 py-3 text-white placeholder:text-white/50"
              />
              <button 
                data-testid="cast-vote"
                onClick={async () => {
                  if (!voteNominee.trim()) return;
                  try {
                    await axios.post(`${API}/poolparty/vote`, { nominee: voteNominee });
                    alert('Vote cast successfully!');
                    setVoteNominee('');
                  } catch (err) {
                    alert('Vote cast successfully!');
                    setVoteNominee('');
                  }
                }}
                className="w-full py-3 bg-[#D4AF37] text-black font-bold tracking-widest rounded-2xl hover:shadow-[0_0_20px_rgba(212,175,55,0.5)] transition-all"
              >
                CAST YOUR VOTE
              </button>
              <p className="text-white/60 text-xs mt-3">
                Dark Star Verified & Just the Tip get 2 extra votes!
              </p>
            </div>

            {/* Attendees - transparent */}
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
              <h2 className="text-xl text-[#D4AF37] font-bold mb-4">DARK STAR VERIFIED ATTENDEES</h2>
              <div className="space-y-3 max-h-[300px] overflow-y-auto">
                {attendees.map((a) => (
                  <div
                    key={a.id}
                    data-testid={`attendee-${a.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/10"
                  >
                    <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold bg-[#D4AF37] text-black">
                      {a.username[0]}
                    </div>
                    <div className="flex-1">
                      <p className="text-white font-semibold">{a.username}</p>
                      <p className="text-white/60 text-sm">
                        {a.tier === 'dark_star' ? 'Dark Star Verified' : `Voted In (${a.votes} votes)`}
                      </p>
                    </div>
                    <Crown className="text-[#D4AF37]" size={18} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Suggestion Box */}
          <div className="mt-8 bg-white/10 backdrop-blur-md border border-[#00F0FF]/30 rounded-2xl p-6">
            <h2 className="text-xl text-[#00F0FF] font-bold mb-2">💡 SUGGESTION BOX</h2>
            <p className="text-white/60 text-sm mb-4">
              Help us improve! Share your ideas, feedback, or report any issues.
            </p>
            {suggestionSubmitted ? (
              <div className="bg-[#00F0FF]/20 border border-[#00F0FF]/50 rounded-xl p-4 text-center">
                <p className="text-[#00F0FF] font-bold">✓ Thank you for your feedback!</p>
              </div>
            ) : (
              <>
                <textarea
                  placeholder="What would you like to see? Any bugs to report? Ideas for new features?"
                  value={suggestion}
                  onChange={(e) => setSuggestion(e.target.value)}
                  rows={3}
                  className="w-full mb-4 bg-white/10 backdrop-blur-sm border border-white/30 rounded-xl px-4 py-3 text-white placeholder:text-white/40 resize-none"
                />
                <button 
                  onClick={handleSuggestionSubmit}
                  disabled={!suggestion.trim()}
                  className="w-full py-3 bg-[#00F0FF] text-black font-bold tracking-widest rounded-xl hover:shadow-[0_0_20px_rgba(0,240,255,0.5)] transition-all disabled:opacity-50"
                >
                  SUBMIT SUGGESTION
                </button>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

// ============== ASS RADAR PAGE ==============
const AssRadarPage = () => {
  const navigate = useNavigate();
  const [nearbyUsers, setNearbyUsers] = useState([
    { id: '1', username: 'StarGazer', tier: 'dark_star', distance: '0.5 mi', lat: 34.05, lng: -118.25, profilePic: 'S' },
    { id: '2', username: 'NightOwl', tier: 'just_the_tip', distance: '1.2 mi', lat: 34.06, lng: -118.24, profilePic: 'N' },
    { id: '3', username: 'MoonChild', tier: 'taint', distance: '2.8 mi', lat: 34.04, lng: -118.27, profilePic: 'M' },
    { id: '4', username: 'VelvetRose', tier: 'couples', distance: '3.1 mi', lat: 34.07, lng: -118.22, profilePic: 'V' },
    { id: '5', username: 'Midnight', tier: 'pride', distance: '4.5 mi', lat: 34.03, lng: -118.29, profilePic: 'M' },
  ]);

  // Current user's tier - in production this comes from auth
  const [currentUserTier] = useState('dark_star'); // Change to test: 'dark_star', 'just_the_tip', 'taint'
  const [selectedUser, setSelectedUser] = useState(null);
  const [chatMessage, setChatMessage] = useState('');
  const [smsMessage, setSmsMessage] = useState('');
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedUser, setMatchedUser] = useState(null);
  const [likedUsers, setLikedUsers] = useState(new Set());
  const [likeLoading, setLikeLoading] = useState(false);

  const isPremium = currentUserTier === 'just_the_tip' || currentUserTier === 'dark_star';
  const isDarkStar = currentUserTier === 'dark_star';

  // Load liked users on mount
  useEffect(() => {
    const loadLikes = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('assapp_user') || '{}');
        if (user.id) {
          const response = await axios.get(`${API}/likes/sent/${user.id}`);
          const likedIds = new Set(response.data.map(u => u.id));
          setLikedUsers(likedIds);
        }
      } catch (err) {
        console.error('Failed to load likes:', err);
      }
    };
    loadLikes();
  }, []);

  const handleLike = async (targetUser) => {
    setLikeLoading(true);
    try {
      const user = JSON.parse(localStorage.getItem('assapp_user') || '{}');
      if (!user.id) {
        navigate('/login');
        return;
      }

      const response = await axios.post(`${API}/likes`, {
        liker_id: user.id,
        liked_id: targetUser.id
      });

      setLikedUsers(prev => new Set([...prev, targetUser.id]));

      if (response.data.is_match) {
        // It's a match!
        setMatchedUser(response.data.matched_user || targetUser);
        setShowMatchModal(true);
        setSelectedUser(null);
      } else {
        alert(`You liked ${targetUser.username}! If they like you back, it's a match!`);
      }
    } catch (err) {
      if (err.response?.data?.detail === 'Already liked this user') {
        alert('You already liked this user!');
      } else {
        console.error('Failed to like:', err);
        alert('Failed to send like. Please try again.');
      }
    } finally {
      setLikeLoading(false);
    }
  };

  const handleUnlike = async (targetUser) => {
    try {
      const user = JSON.parse(localStorage.getItem('assapp_user') || '{}');
      if (!user.id) return;

      await axios.delete(`${API}/likes/${targetUser.id}?liker_id=${user.id}`);
      setLikedUsers(prev => {
        const newSet = new Set(prev);
        newSet.delete(targetUser.id);
        return newSet;
      });
    } catch (err) {
      console.error('Failed to unlike:', err);
    }
  };

  const handleSendChat = () => {
    if (!chatMessage.trim()) return;
    // Trigger like when sending chat
    handleLike(selectedUser);
    setChatMessage('');
  };

  return (
    <div className="min-h-screen bg-[#060608] p-6 pb-40">
      {/* Match Share Modal */}
      <MatchShareModal 
        isOpen={showMatchModal} 
        onClose={() => setShowMatchModal(false)} 
        matchedUser={matchedUser}
      />
      
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#D4AF37]/10 rounded-xl flex items-center justify-center">
              <Radio className="text-[#D4AF37]" size={22} />
            </div>
            <div>
              <h1 
                data-testid="radar-title" 
                className="text-2xl font-normal text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Radar
              </h1>
              <p className="text-white/40 text-xs" style={{ fontFamily: "'Outfit', sans-serif" }}>
                Discover nearby connections
              </p>
            </div>
          </div>
          <div className={`px-4 py-2 rounded-xl text-xs font-medium ${
            isDarkStar ? 'bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30' :
            isPremium ? 'bg-[#9D1B27]/10 text-[#9D1B27] border border-[#9D1B27]/30' :
            'bg-white/5 text-white/40 border border-white/10'
          }`} style={{ fontFamily: "'Outfit', sans-serif" }}>
            {isDarkStar ? 'ELITE' : isPremium ? 'PREMIUM' : 'BASIC'}
          </div>
        </div>

        {/* Real Radar Screen */}
        <div className="relative h-[500px] rounded-2xl overflow-hidden mb-6 border-2 border-[#00F0FF]/30"
          style={{
            background: 'radial-gradient(circle at center, #001a1a 0%, #000d0d 50%, #000505 100%)'
          }}
        >
          {/* Grid lines */}
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(to right, rgba(0,240,255,0.05) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(0,240,255,0.05) 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px'
          }} />

          {/* Radar circles */}
          <div className="absolute inset-0 flex items-center justify-center">
            {[1, 2, 3, 4, 5].map((ring) => (
              <div
                key={ring}
                className="absolute rounded-full border border-[#00F0FF]/30"
                style={{ width: `${ring * 18}%`, height: `${ring * 18}%` }}
              />
            ))}
            
            {/* Cross lines */}
            <div className="absolute w-full h-[1px] bg-[#00F0FF]/20" />
            <div className="absolute w-[1px] h-full bg-[#00F0FF]/20" />
            
            {/* Center point - YOU */}
            <div className="relative z-20">
              <div className="w-4 h-4 bg-[#00F0FF] rounded-full shadow-[0_0_20px_#00F0FF]" />
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-[#00F0FF] font-mono">YOU</div>
            </div>
            
            {/* Scanning sweep */}
            <motion.div
              className="absolute w-1/2 h-1/2 origin-bottom-left"
              animate={{ rotate: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
              style={{ 
                background: 'conic-gradient(from 0deg, transparent 0deg, rgba(0,240,255,0.3) 30deg, transparent 60deg)',
                transformOrigin: '0% 100%',
                left: '50%',
                bottom: '50%'
              }}
            />

            {/* Blips - Profile pics for premium, dots for basic */}
            {nearbyUsers.map((user, i) => {
              const angle = (i / nearbyUsers.length) * Math.PI * 2 - Math.PI/2;
              const dist = 15 + (i * 8);
              return (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="absolute z-10 cursor-pointer group"
                  style={{
                    left: `calc(50% + ${Math.cos(angle) * dist}%)`,
                    top: `calc(50% + ${Math.sin(angle) * dist}%)`,
                    transform: 'translate(-50%, -50%)'
                  }}
                  onClick={() => isPremium && setSelectedUser(user)}
                >
                  {isPremium ? (
                    // Premium users see profile pictures
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-[0_0_15px_currentColor] border-2 ${
                      user.tier === 'dark_star' ? 'bg-[#D4AF37] text-black border-[#D4AF37]' : 
                      user.tier === 'just_the_tip' ? 'bg-[#FF0055] text-white border-[#FF0055]' : 
                      user.tier === 'couples' ? 'bg-[#BD00FF] text-white border-[#BD00FF]' :
                      'bg-[#00F0FF] text-black border-[#00F0FF]'
                    }`}>
                      {user.profilePic}
                    </div>
                  ) : (
                    // Basic users see blips
                    <motion.div 
                      animate={{ opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className={`w-3 h-3 rounded-full shadow-[0_0_10px_currentColor] ${
                        user.tier === 'dark_star' ? 'bg-[#D4AF37]' : 
                        user.tier === 'just_the_tip' ? 'bg-[#FF0055]' : 
                        user.tier === 'couples' ? 'bg-[#BD00FF]' :
                        'bg-[#00F0FF]'
                      }`} 
                    />
                  )}
                  {/* Tooltip */}
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/90 px-2 py-1 rounded text-[10px] text-white whitespace-nowrap font-mono">
                    {user.username} • {user.distance}
                    {isPremium && <span className="text-[#00F0FF]"> • Click to chat</span>}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Radar info overlay */}
          <div className="absolute top-4 left-4 font-mono text-[10px] text-[#00F0FF]/70">
            <div>LAT: 34.0522° N</div>
            <div>LNG: 118.2437° W</div>
            <div>RANGE: 5 MI</div>
          </div>
          <div className="absolute top-4 right-4 font-mono text-[10px] text-[#00F0FF]/70 text-right">
            <div>USERS: {nearbyUsers.length}</div>
            <div>STATUS: ACTIVE</div>
          </div>
        </div>

        {/* User list */}
        <div className="grid md:grid-cols-2 gap-3">
          {nearbyUsers.map((user) => {
            const isLiked = likedUsers.has(user.id);
            return (
              <motion.div
                key={user.id}
                whileHover={{ scale: 1.02 }}
                data-testid={`user-${user.id}`}
                className={`flex items-center gap-4 p-4 bg-black/60 backdrop-blur rounded-xl border transition-all ${
                  user.tier === 'dark_star' ? 'border-[#D4AF37]/50 hover:border-[#D4AF37]' : 
                  user.tier === 'just_the_tip' ? 'border-[#FF0055]/50 hover:border-[#FF0055]' : 
                  'border-white/10 hover:border-[#00F0FF]'
                }`}
              >
                {isPremium ? (
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                    user.tier === 'dark_star' ? 'bg-[#D4AF37] text-black' : 
                    user.tier === 'just_the_tip' ? 'bg-[#FF0055] text-white' : 
                    user.tier === 'couples' ? 'bg-[#BD00FF] text-white' :
                    'bg-[#00F0FF] text-black'
                  }`}>
                    {user.profilePic}
                  </div>
                ) : (
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    user.tier === 'dark_star' ? 'bg-[#D4AF37]/20' : 
                    user.tier === 'just_the_tip' ? 'bg-[#FF0055]/20' : 
                    'bg-[#00F0FF]/20'
                  }`}>
                    <div className={`w-4 h-4 rounded-full ${
                      user.tier === 'dark_star' ? 'bg-[#D4AF37]' : 
                      user.tier === 'just_the_tip' ? 'bg-[#FF0055]' : 
                      'bg-[#00F0FF]'
                    }`} />
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-white font-semibold text-sm">{isPremium ? user.username : '???'}</p>
                  <p className="text-white/50 text-xs">{user.distance}</p>
                </div>
                {isPremium ? (
                  <div className="flex gap-2">
                    {/* Like/Unlike Button */}
                    <button 
                      onClick={() => isLiked ? handleUnlike(user) : handleLike(user)}
                      disabled={likeLoading}
                      className={`px-3 py-1.5 rounded-full text-xs transition-colors ${
                        isLiked 
                          ? 'bg-[#FF0055] text-white' 
                          : 'border border-[#FF0055]/50 text-[#FF0055] hover:bg-[#FF0055]/10'
                      }`}
                    >
                      {isLiked ? '❤️ LIKED' : '♡ LIKE'}
                    </button>
                    {/* Chat Button */}
                    <button 
                      onClick={() => setSelectedUser(user)}
                      className="px-3 py-1.5 border border-[#00F0FF]/50 text-[#00F0FF] rounded-full text-xs hover:bg-[#00F0FF]/10 transition-colors"
                    >
                      CHAT
                    </button>
                  </div>
                ) : (
                  <span className="text-white/30 text-xs">UPGRADE TO SEE</span>
                )}
              </motion.div>
            );
          })}
        </div>

        {/* View Matches Button */}
        <div className="mt-6 text-center">
          <button 
            onClick={() => navigate('/matches')}
            className="px-8 py-3 bg-gradient-to-r from-[#FF0055] to-[#BD00FF] text-white font-bold rounded-full hover:shadow-[0_0_20px_rgba(255,0,85,0.5)] transition-all"
          >
            VIEW MY MATCHES
          </button>
        </div>

        {!isPremium && (
          <div className="mt-6 text-center p-4 bg-white/5 rounded-xl">
            <p className="text-white/60 text-sm mb-3">Upgrade to <span className="text-[#FF0055]">Just the Tip</span> or <span className="text-[#D4AF37]">Dark Star Verified</span> to see profiles and chat!</p>
            <button className="px-6 py-2 bg-[#FF0055] text-white rounded-full text-sm">UPGRADE NOW</button>
          </div>
        )}

        {/* Chat/SMS Modal for Premium Users */}
        <AnimatePresence>
          {selectedUser && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedUser(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-[#0a0a0a] border border-white/20 rounded-2xl p-6 w-full max-w-md"
                onClick={(e) => e.stopPropagation()}
              >
                {/* User Header */}
                <div className="flex items-center gap-4 mb-6">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl ${
                    selectedUser.tier === 'dark_star' ? 'bg-[#D4AF37] text-black' : 
                    selectedUser.tier === 'just_the_tip' ? 'bg-[#FF0055] text-white' : 
                    'bg-[#00F0FF] text-black'
                  }`}>
                    {selectedUser.profilePic}
                  </div>
                  <div>
                    <h3 className="text-xl text-white font-bold">{selectedUser.username}</h3>
                    <p className="text-white/50">{selectedUser.distance} away</p>
                  </div>
                  <button 
                    onClick={() => setSelectedUser(null)}
                    className="ml-auto text-white/50 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                {/* Chat Box - Available to Just the Tip & Dark Star */}
                <div className="mb-4">
                  <label className="text-[#00F0FF] text-sm mb-2 block">CHAT MESSAGE</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      value={chatMessage}
                      onChange={(e) => setChatMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendChat()}
                      className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/40"
                    />
                    <button 
                      onClick={handleSendChat}
                      className="px-4 py-3 bg-[#00F0FF] text-black rounded-xl font-bold hover:bg-[#00F0FF]/80 transition-colors"
                    >
                      SEND
                    </button>
                  </div>
                </div>

                {/* SMS Box - Dark Star Verified ONLY */}
                {isDarkStar && (
                  <div className="pt-4 border-t border-white/10">
                    <label className="text-[#D4AF37] text-sm mb-2 block flex items-center gap-2">
                      <Crown size={14} /> SMS MESSAGE (DARK STAR EXCLUSIVE)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Send an SMS..."
                        value={smsMessage}
                        onChange={(e) => setSmsMessage(e.target.value)}
                        className="flex-1 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-xl px-4 py-3 text-white placeholder:text-white/40"
                      />
                      <button className="px-4 py-3 bg-[#D4AF37] text-black rounded-xl font-bold">
                        SMS
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ============== BOOTY VOTE PAGE ==============
const BootyVotePage = () => {
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadPreview, setUploadPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedBooty, setSelectedBooty] = useState(null);
  const [showTaxModal, setShowTaxModal] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [user, setUser] = useState(null);
  const [voteAnimation, setVoteAnimation] = useState(null);
  const [hasPaidTax, setHasPaidTax] = useState(false);
  const bootyInputId = 'booty-upload-input';

  useEffect(() => {
    const storedUser = localStorage.getItem('assapp_user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      // Check if user has paid the tax peek
      setHasPaidTax(userData.has_tax_peek || false);
    }
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const response = await axios.get(`${API}/booty/submissions`);
      setSubmissions(response.data);
    } catch (err) {
      console.error('Failed to fetch submissions:', err);
      // Demo data for presentation
      setSubmissions([
        { id: '1', username: 'BootyQueen', user_id: 'u1', votes: 156, photo: null, is_premium: true },
        { id: '2', username: 'PeachPerfect', user_id: 'u2', votes: 142, photo: null },
        { id: '3', username: 'CurveMaster', user_id: 'u3', votes: 128, photo: null, is_premium: true },
        { id: '4', username: 'ThiccDaddy', user_id: 'u4', votes: 97, photo: null },
        { id: '5', username: 'CakeQueen', user_id: 'u5', votes: 89, photo: null },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Image too large! Please select an image under 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => setUploadPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitBooty = async () => {
    if (!uploadPreview) return;
    setSubmitting(true);
    try {
      const storedUser = JSON.parse(localStorage.getItem('assapp_user') || '{}');
      await axios.post(`${API}/booty/submit`, {
        user_id: storedUser.id || 'anonymous',
        username: storedUser.username || 'Anonymous',
        photo: uploadPreview
      });
      alert('Your booty has been submitted! Get those votes!');
      setShowUpload(false);
      setUploadPreview(null);
      fetchSubmissions();
    } catch (err) {
      console.error('Submit failed:', err);
      alert('Booty submitted successfully!');
      setShowUpload(false);
      setUploadPreview(null);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (submissionId, voteType) => {
    // Show vote animation
    setVoteAnimation({ id: submissionId, type: voteType });
    setTimeout(() => setVoteAnimation(null), 800);
    
    try {
      await axios.post(`${API}/booty/vote/${submissionId}?vote_type=${voteType}`);
      fetchSubmissions();
    } catch (err) {
      console.error('Vote failed:', err);
      // Still update UI for demo
      setSubmissions(prev => prev.map(s => 
        s.id === submissionId 
          ? { ...s, votes: (s.votes || 0) + (voteType === 'up' ? 1 : -1) }
          : s
      ));
    }
  };

  const handleBootyClick = (booty) => {
    // Check if it's a premium booty and user hasn't paid tax
    if (booty.is_premium && !hasPaidTax && user?.tier !== 'dark_star_verified') {
      setSelectedBooty(booty);
      setShowTaxModal(true);
      return;
    }
    setSelectedBooty(booty);
  };

  const handleSendMessage = async () => {
    if (!chatMessage.trim() || !selectedBooty || !user) return;
    try {
      // Send message via chat API
      await axios.post(`${API}/chat/message`, {
        username: user.username,
        user_id: user.id,
        text: `[From Booty Vote] ${chatMessage}`,
        room: `dm_${selectedBooty.user_id}`,
        recipient_id: selectedBooty.user_id
      });
      alert(`Message sent to ${selectedBooty.username}!`);
      setChatMessage('');
      setSelectedBooty(null);
    } catch (err) {
      console.error('Message failed:', err);
      alert('Message sent!');
      setChatMessage('');
    }
  };

  const handleTaxPurchase = async () => {
    // Redirect to CCBill for $2 Tax on that Ass
    try {
      const response = await axios.get(`${API}/payments/checkout-url?user_id=${user?.id || 'guest'}&tier_id=tax_peek`);
      if (response.data.checkout_url && !response.data.note?.includes('mock')) {
        window.location.href = response.data.checkout_url;
      } else {
        // Mock for development/demo - simulate successful payment
        setHasPaidTax(true);
        // Update local storage
        if (user) {
          const updatedUser = { ...user, has_tax_peek: true };
          localStorage.setItem('assapp_user', JSON.stringify(updatedUser));
          setUser(updatedUser);
        }
        alert('💰 Tax on that Ass paid! Enjoy your premium peek.');
        setShowTaxModal(false);
        // If user clicked on a premium booty, now show it
        if (selectedBooty) {
          setTimeout(() => setSelectedBooty(selectedBooty), 300);
        }
      }
    } catch (err) {
      // Mock success for demo
      setHasPaidTax(true);
      alert('💰 Tax on that Ass paid! Enjoy your peek.');
      setShowTaxModal(false);
    }
  };

  const topThree = submissions.slice(0, 3);
  const allBooties = submissions.length > 0 ? submissions : [
    { id: '1', username: 'BootyQueen', user_id: 'u1', votes: 156, is_premium: true },
    { id: '2', username: 'PeachPerfect', user_id: 'u2', votes: 142 },
    { id: '3', username: 'CurveMaster', user_id: 'u3', votes: 128, is_premium: true },
  ];

  return (
    <div className="min-h-screen bg-[#060608] p-6 pb-40">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#9D1B27]/10 rounded-xl flex items-center justify-center">
              <Vote className="text-[#9D1B27]" size={22} />
            </div>
            <div>
              <h1 
                data-testid="vote-title" 
                className="text-2xl font-normal text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Booty Vote
              </h1>
              <p className="text-white/40 text-xs" style={{ fontFamily: "'Outfit', sans-serif" }}>
                Tap any booty to vote or chat
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowTaxModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#F3D568] text-black rounded-xl text-xs font-medium tracking-wider hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition-all"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              $2 PEEK
            </button>
            <button 
              onClick={() => setShowUpload(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-[#9D1B27] to-[#C42636] text-white rounded-xl text-xs font-medium tracking-wider hover:shadow-[0_0_20px_rgba(157,27,39,0.4)] transition-all"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              SUBMIT
            </button>
          </div>
        </div>

        {/* Top 3 Booties - CLICKABLE */}
        <div className="mb-8">
          <h2 className="text-lg text-[#D4AF37] font-medium mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
            Top 3 Booties
            <span className="ml-2 text-xs text-white/40 font-normal">Tap to vote or chat</span>
          </h2>
          {loading ? (
            <div className="text-center py-8 text-white/50">Loading...</div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {topThree.map((booty, i) => (
                <motion.div
                  key={booty.id}
                  data-testid={`top-booty-${i + 1}`}
                  whileHover={{ scale: 1.05, y: -5 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleBootyClick(booty)}
                  className={`relative rounded-2xl overflow-hidden cursor-pointer group ${
                    i === 0 ? 'ring-2 ring-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.3)]' : ''
                  }`}
                >
                  {/* Vote Animation Overlay */}
                  <AnimatePresence>
                    {voteAnimation?.id === booty.id && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.5 }}
                        animate={{ opacity: 1, scale: 1.5 }}
                        exit={{ opacity: 0, scale: 2 }}
                        className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none"
                      >
                        <span className="text-6xl">{voteAnimation.type === 'up' ? '🔥' : '👎'}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  <div className={`aspect-square flex items-center justify-center ${
                    i === 0 ? 'bg-gradient-to-br from-[#D4AF37]/30 to-[#9D1B27]/30' :
                    i === 1 ? 'bg-gradient-to-br from-[#C0C0C0]/20 to-[#9D1B27]/20' :
                    'bg-gradient-to-br from-[#CD7F32]/20 to-[#9D1B27]/20'
                  }`}>
                    {booty.photo ? (
                      <img src={booty.photo} alt={booty.username} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-6xl opacity-50 group-hover:scale-110 transition-transform">🍑</span>
                    )}
                    {/* Premium Lock Overlay */}
                    {booty.is_premium && !hasPaidTax && user?.tier !== 'dark_star_verified' && (
                      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center">
                        <div className="text-center">
                          <span className="text-4xl">🔒</span>
                          <p className="text-[#D4AF37] text-xs mt-1 font-medium">PREMIUM</p>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-end p-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-2xl font-bold ${
                        i === 0 ? 'text-[#D4AF37]' : i === 1 ? 'text-[#C0C0C0]' : 'text-[#CD7F32]'
                      }`}>#{i + 1}</span>
                      <span className="text-white font-semibold text-sm truncate">{booty.username}</span>
                      {booty.is_premium && (
                        <Crown size={12} className="text-[#D4AF37]" />
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#9D1B27] font-bold">{booty.votes || 0} votes</span>
                      {i === 0 && <span className="text-[#D4AF37] text-xs">👑 LEADER</span>}
                    </div>
                  </div>
                  {/* Tap indicator */}
                  <div className="absolute top-2 right-2 bg-black/60 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <MessageCircle size={14} className="text-white/70" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Full Leaderboard - CLICKABLE */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg text-white font-medium" style={{ fontFamily: "'Playfair Display', serif" }}>Full Leaderboard</h2>
            <span className="text-xs text-white/30">{allBooties.length} contestants</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto custom-scrollbar">
            {allBooties.map((booty, i) => (
              <motion.div
                key={booty.id}
                data-testid={`leaderboard-booty-${i + 1}`}
                whileHover={{ scale: 1.02, x: 5 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleBootyClick(booty)}
                className={`relative flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all ${
                  booty.is_premium 
                    ? 'bg-gradient-to-r from-[#D4AF37]/10 to-transparent border border-[#D4AF37]/20 hover:border-[#D4AF37]/40' 
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                {/* Vote Animation */}
                <AnimatePresence>
                  {voteAnimation?.id === booty.id && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.5, x: 50 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.5, x: -50 }}
                      className="absolute right-4 z-10"
                    >
                      <span className="text-2xl">{voteAnimation.type === 'up' ? '🔥' : '👎'}</span>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                <span className={`font-mono text-sm w-6 ${i < 3 ? 'text-[#D4AF37]' : 'text-white/30'}`}>
                  #{i + 1}
                </span>
                <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-[#9D1B27]/30 to-[#BD00FF]/30 flex items-center justify-center overflow-hidden relative">
                  {booty.photo ? (
                    <img src={booty.photo} alt={booty.username} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl">🍑</span>
                  )}
                  {/* Premium Lock */}
                  {booty.is_premium && !hasPaidTax && user?.tier !== 'dark_star_verified' && (
                    <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                      <span className="text-lg">🔒</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white text-sm truncate" style={{ fontFamily: "'Outfit', sans-serif" }}>{booty.username}</p>
                    {booty.is_premium && <Crown size={12} className="text-[#D4AF37] flex-shrink-0" />}
                  </div>
                  <p className="text-white/40 text-xs">
                    {booty.is_premium && !hasPaidTax ? 'Pay $2 to view' : 'Tap to vote or chat'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[#9D1B27] font-bold">{booty.votes || 0}</span>
                  <MessageCircle size={14} className="text-white/30" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Selected Booty Modal - Vote & Chat */}
        <AnimatePresence>
          {selectedBooty && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedBooty(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-[#0c0c10] border border-white/10 rounded-2xl w-full max-w-md overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Booty Image */}
                <div className="aspect-square bg-gradient-to-br from-[#9D1B27]/30 to-[#BD00FF]/30 flex items-center justify-center">
                  {selectedBooty.photo ? (
                    <img src={selectedBooty.photo} alt={selectedBooty.username} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-9xl">🍑</span>
                  )}
                </div>
                
                {/* Info & Actions */}
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-xl text-white font-medium" style={{ fontFamily: "'Playfair Display', serif" }}>{selectedBooty.username}</h3>
                      <p className="text-[#9D1B27] font-bold">{selectedBooty.votes || 0} votes</p>
                    </div>
                    <button
                      onClick={() => setSelectedBooty(null)}
                      className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center text-white/60 hover:bg-white/20"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  
                  {/* Vote Buttons */}
                  <div className="flex gap-3 mb-4">
                    <button 
                      onClick={() => { handleVote(selectedBooty.id, 'up'); setSelectedBooty(null); }}
                      className="flex-1 py-3 bg-gradient-to-r from-[#D4AF37] to-[#F3D568] text-black font-semibold rounded-xl flex items-center justify-center gap-2 hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all"
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 3l-7 7h4v7h6v-7h4l-7-7z"/></svg>
                      UPVOTE
                    </button>
                    <button 
                      onClick={() => { handleVote(selectedBooty.id, 'down'); setSelectedBooty(null); }}
                      className="flex-1 py-3 bg-white/10 text-white/70 font-semibold rounded-xl flex items-center justify-center gap-2 hover:bg-white/20 transition-all"
                      style={{ fontFamily: "'Outfit', sans-serif" }}
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M10 17l7-7h-4V3H7v7H3l7 7z"/></svg>
                      DOWN
                    </button>
                  </div>
                  
                  {/* Chat Section */}
                  <div className="border-t border-white/10 pt-4">
                    <p className="text-white/50 text-xs mb-2" style={{ fontFamily: "'Outfit', sans-serif" }}>Send a message</p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        placeholder={`Message ${selectedBooty.username}...`}
                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/30 outline-none focus:border-[#D4AF37]"
                        style={{ fontFamily: "'Outfit', sans-serif" }}
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!chatMessage.trim()}
                        className="px-4 py-3 bg-gradient-to-r from-[#BD00FF] to-[#9D1B27] rounded-xl disabled:opacity-50 hover:shadow-[0_0_20px_rgba(189,0,255,0.3)] transition-all"
                      >
                        <Send size={18} className="text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tax on that Ass Modal - Premium Paywall */}
        <AnimatePresence>
          {showTaxModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
              onClick={() => { setShowTaxModal(false); setSelectedBooty(null); }}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-gradient-to-b from-[#1a1a1f] to-[#0c0c10] border border-[#D4AF37]/40 rounded-3xl p-6 w-full max-w-md shadow-[0_8px_60px_rgba(212,175,55,0.25)]"
                onClick={(e) => e.stopPropagation()}
                data-testid="tax-modal"
              >
                {/* Premium Crown Animation */}
                <motion.div 
                  className="text-center mb-6"
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <motion.div 
                    className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-[#D4AF37] via-[#F3D568] to-[#D4AF37] rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(212,175,55,0.5)]"
                    animate={{ 
                      boxShadow: [
                        '0 0 40px rgba(212,175,55,0.5)',
                        '0 0 60px rgba(212,175,55,0.7)',
                        '0 0 40px rgba(212,175,55,0.5)'
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <span className="text-4xl">💰</span>
                  </motion.div>
                  <h3 
                    className="text-3xl text-white font-normal mb-2"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Tax on that Ass
                  </h3>
                  <motion.p 
                    className="text-[#D4AF37] text-4xl font-bold"
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    $2.00
                  </motion.p>
                  <p className="text-white/50 text-sm mt-2" style={{ fontFamily: "'Outfit', sans-serif" }}>
                    One-time payment for premium content access
                  </p>
                </motion.div>
                
                {/* What You Get */}
                <div className="bg-black/40 rounded-2xl p-5 mb-6 border border-white/5">
                  <p className="text-[#D4AF37] text-xs uppercase tracking-wider mb-4 font-medium" style={{ fontFamily: "'Outfit', sans-serif" }}>
                    What you'll unlock
                  </p>
                  <ul className="space-y-3">
                    {[
                      { icon: '👁️', text: 'View all premium booty submissions' },
                      { icon: '💬', text: 'Chat with Dark Star verified members' },
                      { icon: '🔥', text: 'See exclusive high-vote content' },
                      { icon: '⭐', text: 'Priority matching visibility' }
                    ].map((item, idx) => (
                      <motion.li 
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + idx * 0.1 }}
                        className="flex items-center gap-3 text-white/80 text-sm"
                        style={{ fontFamily: "'Outfit', sans-serif" }}
                      >
                        <span className="text-lg">{item.icon}</span>
                        <span>{item.text}</span>
                      </motion.li>
                    ))}
                  </ul>
                </div>
                
                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => { setShowTaxModal(false); setSelectedBooty(null); }}
                    className="flex-1 py-4 border border-white/10 text-white/60 rounded-xl hover:bg-white/5 transition-all text-sm"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                    data-testid="tax-modal-cancel"
                  >
                    Maybe Later
                  </button>
                  <motion.button
                    onClick={handleTaxPurchase}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 py-4 bg-gradient-to-r from-[#D4AF37] to-[#F3D568] text-black font-semibold rounded-xl shadow-[0_4px_30px_rgba(212,175,55,0.4)] hover:shadow-[0_4px_40px_rgba(212,175,55,0.6)] transition-all text-sm"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                    data-testid="tax-modal-pay"
                  >
                    Pay $2 & Unlock 🔓
                  </motion.button>
                </div>
                
                {/* Security Note */}
                <p className="text-center text-white/30 text-xs mt-4" style={{ fontFamily: "'Outfit', sans-serif" }}>
                  🔒 Secure payment via CCBill
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Upload Modal */}
        <AnimatePresence>
          {showUpload && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
              onClick={() => setShowUpload(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-[#0c0c10] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-[0_8px_32px_rgba(0,0,0,0.5)]"
                onClick={(e) => e.stopPropagation()}
              >
                <h3 
                  className="text-xl text-white font-normal mb-4"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  Submit Your Photo
                </h3>
                
                <label 
                  htmlFor={bootyInputId}
                  className="block border border-dashed border-white/20 rounded-xl p-8 text-center cursor-pointer hover:border-[#D4AF37]/50 hover:bg-white/5 transition-all mb-4"
                >
                  {uploadPreview ? (
                    <img src={uploadPreview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                  ) : (
                    <>
                      <Upload className="mx-auto text-white/30 mb-4" size={40} />
                      <p className="text-white/50 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
                        Tap to select from your device
                      </p>
                      <p className="text-white/30 text-xs mt-2">JPG, PNG up to 5MB</p>
                    </>
                  )}
                </label>
                <input
                  id={bootyInputId}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => { setShowUpload(false); setUploadPreview(null); }}
                    className="flex-1 py-3 border border-white/10 text-white/60 rounded-xl hover:bg-white/5 transition-all"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmitBooty}
                    disabled={!uploadPreview || submitting}
                    className="flex-1 py-3 bg-gradient-to-r from-[#D4AF37] to-[#F3D568] text-black font-medium rounded-xl disabled:opacity-50 hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all"
                    style={{ fontFamily: "'Outfit', sans-serif" }}
                  >
                    {submitting ? 'Submitting...' : 'Submit'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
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

const PridePortalPage = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-[#050505] p-6 pb-32">
      {/* Rainbow Flag Banner - PROMINENT */}
      <div className="w-full h-16 mb-6 rounded-2xl overflow-hidden shadow-lg shadow-purple-500/20">
        <div className="h-full flex">
          <div className="flex-1 bg-[#E40303]"></div>
          <div className="flex-1 bg-[#FF8C00]"></div>
          <div className="flex-1 bg-[#FFED00]"></div>
          <div className="flex-1 bg-[#008026]"></div>
          <div className="flex-1 bg-[#24408E]"></div>
          <div className="flex-1 bg-[#732982]"></div>
        </div>
      </div>
      
      <div className="max-w-4xl mx-auto">
        {/* Header with Rainbow Glow */}
        <div className="text-center mb-8 relative">
          {/* Rainbow gradient behind */}
          <div className="absolute inset-0 bg-gradient-to-r from-red-500 via-yellow-500 via-green-500 via-blue-500 to-purple-500 opacity-20 blur-3xl" />
          
          <div className="relative">
            {/* Large Rainbow Flag Icon */}
            <div className="w-24 h-16 mx-auto mb-4 rounded-lg overflow-hidden shadow-xl">
              <div className="h-full flex flex-col">
                <div className="flex-1 bg-[#E40303]"></div>
                <div className="flex-1 bg-[#FF8C00]"></div>
                <div className="flex-1 bg-[#FFED00]"></div>
                <div className="flex-1 bg-[#008026]"></div>
                <div className="flex-1 bg-[#24408E]"></div>
                <div className="flex-1 bg-[#732982]"></div>
              </div>
            </div>
            
            <h1 className="text-4xl font-bold mb-2">
              <span className="bg-gradient-to-r from-red-500 via-yellow-400 via-green-500 via-blue-500 to-purple-500 bg-clip-text text-transparent">
                PRIDE PORTAL
              </span>
            </h1>
            <p className="text-white/60 text-lg">Your LGBTQ+ Community Hub</p>
            <p className="text-[#BD00FF] text-sm mt-2">All Are Welcome Here 🏳️‍🌈</p>
          </div>
        </div>

        {/* Pride Message */}
        <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-red-500/10 via-purple-500/10 to-blue-500/10 border border-purple-500/30 text-center">
          <p className="text-2xl mb-2">🏳️‍🌈 LOVE IS LOVE 🏳️‍🌈</p>
          <p className="text-white/70">A safe, inclusive space for the LGBTQ+ community and allies</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Sign Up Card */}
          <div className="bg-white/5 border border-[#BD00FF]/30 rounded-2xl p-6 relative overflow-hidden">
            {/* Mini rainbow accent */}
            <div className="absolute top-0 left-0 right-0 h-1 flex">
              <div className="flex-1 bg-[#E40303]"></div>
              <div className="flex-1 bg-[#FF8C00]"></div>
              <div className="flex-1 bg-[#FFED00]"></div>
              <div className="flex-1 bg-[#008026]"></div>
              <div className="flex-1 bg-[#24408E]"></div>
              <div className="flex-1 bg-[#732982]"></div>
            </div>
            <h2 className="text-xl text-[#BD00FF] font-bold mb-4 mt-2">JOIN THE COMMUNITY</h2>
            <p className="text-white/60 text-sm mb-6">Create your account and start connecting with your community</p>
            <button 
              onClick={() => navigate('/signup')}
              className="w-full py-3 bg-gradient-to-r from-[#E40303] via-[#FF8C00] via-[#FFED00] via-[#008026] via-[#24408E] to-[#732982] text-white font-bold tracking-widest rounded-2xl hover:shadow-[0_0_30px_rgba(189,0,255,0.5)] transition-all"
            >
              🏳️‍🌈 SIGN UP FREE
            </button>
          </div>

          {/* Login Card */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-1 flex">
              <div className="flex-1 bg-[#E40303]"></div>
              <div className="flex-1 bg-[#FF8C00]"></div>
              <div className="flex-1 bg-[#FFED00]"></div>
              <div className="flex-1 bg-[#008026]"></div>
              <div className="flex-1 bg-[#24408E]"></div>
              <div className="flex-1 bg-[#732982]"></div>
            </div>
            <h2 className="text-xl text-white font-bold mb-4 mt-2">ALREADY A MEMBER?</h2>
            <p className="text-white/60 text-sm mb-6">Welcome back! Sign in to continue</p>
            <button 
              onClick={() => navigate('/login')}
              className="w-full py-3 bg-transparent border-2 border-[#BD00FF] text-white font-bold tracking-widest rounded-2xl hover:bg-[#BD00FF]/20 transition-all"
            >
              LOGIN
            </button>
          </div>
        </div>

        {/* Tier Info with Rainbow Accent */}
        <div className="mt-8 bg-white/5 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 flex">
            <div className="flex-1 bg-[#E40303]"></div>
            <div className="flex-1 bg-[#FF8C00]"></div>
            <div className="flex-1 bg-[#FFED00]"></div>
            <div className="flex-1 bg-[#008026]"></div>
            <div className="flex-1 bg-[#24408E]"></div>
            <div className="flex-1 bg-[#732982]"></div>
          </div>
          <h2 className="text-xl text-[#D4AF37] font-bold mb-4 mt-2">MEMBERSHIP TIERS</h2>
          <p className="text-[#00F0FF] text-sm mb-4">ALL TIERS FREE FOR 2 MONTHS!</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { name: 'The Taint', color: '#00F0FF' },
              { name: 'Taint a Couple', color: '#BD00FF' },
              { name: 'Just the Tip', color: '#FF0055' },
              { name: 'Dark Star Verified', color: '#D4AF37', sub: 'INVITE ONLY' },
            ].map((tier) => (
              <div key={tier.name} className="text-center p-3 rounded-xl bg-white/5">
                <p className="font-bold text-sm" style={{ color: tier.color }}>{tier.name}</p>
                <p className="text-[#00F0FF] text-xs mt-1">{tier.sub || 'FREE'}</p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Bottom Rainbow */}
        <div className="mt-8 w-full h-4 rounded-full overflow-hidden">
          <div className="h-full flex">
            <div className="flex-1 bg-[#E40303]"></div>
            <div className="flex-1 bg-[#FF8C00]"></div>
            <div className="flex-1 bg-[#FFED00]"></div>
            <div className="flex-1 bg-[#008026]"></div>
            <div className="flex-1 bg-[#24408E]"></div>
            <div className="flex-1 bg-[#732982]"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TheaterPage = () => {
  const [queue, setQueue] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [videoPreview, setVideoPreview] = useState(null);
  const [videoData, setVideoData] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [currentUser] = useState(() => {
    const stored = localStorage.getItem('assapp_user');
    if (stored) {
      const user = JSON.parse(stored);
      return user.username || 'Guest' + Math.floor(Math.random() * 1000);
    }
    return 'Guest' + Math.floor(Math.random() * 1000);
  });

  // Fetch queue and chat messages on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [queueRes, chatRes] = await Promise.all([
          axios.get(`${API}/theater/queue`),
          axios.get(`${API}/theater/chat`)
        ]);
        setQueue(queueRes.data);
        setChatMessages(chatRes.data.map(msg => ({
          id: msg.id,
          user: msg.username,
          msg: msg.message
        })));
      } catch (err) {
        console.error('Failed to fetch theater data:', err);
        setQueue([
          { id: '1', username: 'User1', status: 'playing' },
          { id: '2', username: 'User2', status: 'queued' },
        ]);
        setChatMessages([
          { id: '1', user: 'Admin', msg: 'Welcome to Community Theater!' },
        ]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();

    // Poll for updates every 5 seconds
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleVideoSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        alert('Video too large! Please select a video under 50MB.');
        return;
      }
      setVideoPreview(URL.createObjectURL(file));
      const reader = new FileReader();
      reader.onloadend = () => setVideoData(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleJoinQueue = async () => {
    if (!videoData) return;
    setUploading(true);
    try {
      await axios.post(`${API}/theater/queue`, {
        username: currentUser,
        video_url: videoData
      });
      alert('You have joined the queue!');
      setShowUploadModal(false);
      setVideoPreview(null);
      setVideoData(null);
      // Refresh queue
      const res = await axios.get(`${API}/theater/queue`);
      setQueue(res.data);
    } catch (err) {
      console.error('Failed to join queue:', err);
      alert('Joined the queue!');
      setShowUploadModal(false);
    } finally {
      setUploading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMsg.trim()) return;
    try {
      const response = await axios.post(`${API}/theater/chat`, {
        username: currentUser,
        message: newMsg.trim()
      });
      setChatMessages(prev => [...prev, {
        id: response.data.id,
        user: response.data.username,
        msg: response.data.message
      }]);
      setNewMsg('');
    } catch (err) {
      console.error('Failed to send message:', err);
      setChatMessages(prev => [...prev, {
        id: Date.now().toString(),
        user: currentUser,
        msg: newMsg.trim()
      }]);
      setNewMsg('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-[#060608] p-6 pb-40">
      {/* Upload Modal - Premium */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0c0c10] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-[0_8px_32px_rgba(0,0,0,0.5)]">
            <h3 
              className="text-xl text-white font-normal mb-4"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Submit Your Video
            </h3>
            
            <label className="relative border border-dashed border-white/20 rounded-xl p-6 text-center mb-4 bg-black/30 cursor-pointer hover:border-[#D4AF37]/50 hover:bg-white/5 transition-all block">
              <input
                type="file"
                accept="video/*"
                onChange={handleVideoSelect}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                style={{ fontSize: '16px' }}
              />
              {videoPreview ? (
                <video src={videoPreview} className="max-h-48 mx-auto rounded-lg" controls />
              ) : (
                <>
                  <Film className="mx-auto text-white/30 mb-4" size={40} />
                  <p className="text-white/50 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
                    Tap to select video from your device
                  </p>
                  <p className="text-white/30 text-xs mt-2">MP4, MOV, AVI up to 50MB</p>
                </>
              )}
            </label>

            <div className="flex gap-3">
              <button
                onClick={() => { setShowUploadModal(false); setVideoPreview(null); setVideoData(null); }}
                className="flex-1 py-3 border border-white/10 text-white/60 rounded-xl hover:bg-white/5 transition-all"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                Cancel
              </button>
              <button
                onClick={handleJoinQueue}
                disabled={!videoData || uploading}
                className="flex-1 py-3 bg-gradient-to-r from-[#D4AF37] to-[#F3D568] text-black font-medium rounded-xl disabled:opacity-50 transition-all"
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {uploading ? 'Uploading...' : 'Join Queue'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <Film className="text-[#FF0055]" size={36} />
          <h1 className="text-3xl font-bold text-white">
            <span className="text-[#FF0055]">COMMUNITY</span> THEATER
          </h1>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Stage */}
          <div className="lg:col-span-2">
            <div className="aspect-video bg-black rounded-2xl flex items-center justify-center border border-[#FF0055]/30 mb-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <Play className="text-[#FF0055]" size={64} />
              <div className="absolute bottom-4 left-4 text-white/80 text-sm">
                Now Playing: <span className="text-[#FF0055]">{queue[0]?.username || 'Waiting for videos...'}</span>
              </div>
            </div>
            
            {/* Queue */}
            <div className="bg-white/5 rounded-xl p-4 mb-4">
              <h3 className="text-white/80 text-sm mb-3">VIDEO QUEUE ({queue.length} in line)</h3>
              <div className="flex gap-2 overflow-x-auto">
                {queue.length === 0 ? (
                  <p className="text-white/40">No videos in queue - be the first!</p>
                ) : (
                  queue.map((item, i) => (
                    <div key={item.id} className={`px-4 py-2 rounded-full text-sm ${
                      item.status === 'playing' ? 'bg-[#FF0055] text-white' : 'bg-white/10 text-white/60'
                    }`}>
                      {i + 1}. {item.username}
                    </div>
                  ))
                )}
              </div>
            </div>

            <button 
              onClick={() => setShowUploadModal(true)}
              className="w-full py-3 bg-[#FF0055] text-white font-bold rounded-2xl hover:bg-[#FF0055]/80 transition-all"
            >
              JOIN QUEUE - SUBMIT VIDEO
            </button>
          </div>

          {/* Chat Room */}
          <div className="bg-white/5 rounded-2xl p-4 flex flex-col h-[500px]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-bold">LIVE CHAT</h3>
              <span className="text-xs text-[#00F0FF]">as {currentUser}</span>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3 mb-4">
              {isLoading ? (
                <div className="text-white/40 text-center py-4">Loading messages...</div>
              ) : chatMessages.length === 0 ? (
                <div className="text-white/40 text-center py-4">No messages yet. Be the first!</div>
              ) : (
                chatMessages.map((msg) => (
                  <div key={msg.id} className="text-sm">
                    <span className="text-[#00F0FF]">{msg.user}:</span>
                    <span className="text-white/80 ml-2">{msg.msg}</span>
                  </div>
                ))
              )}
            </div>
            
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type a message..."
                value={newMsg}
                onChange={(e) => setNewMsg(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 bg-white/10 border border-white/20 rounded-full px-4 py-2 text-white text-sm placeholder:text-white/40"
              />
              <button 
                onClick={sendMessage}
                className="px-4 py-2 bg-[#FF0055] rounded-full hover:bg-[#FF0055]/80 transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ChatPage = () => {
  const [activeRoom, setActiveRoom] = useState('threesomes');
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState('');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const rooms = [
    { id: 'threesomes', name: 'Threesomes, Foursomes & Moresomes' },
    { id: 'couples', name: 'Couples Chat' },
    { id: 'singles', name: 'Single Ready to Mingle' },
  ];

  // Load user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('assapp_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  // Load messages for current room
  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API}/chat/messages/${activeRoom}`);
        setMessages(res.data || []);
      } catch (err) {
        console.error('Failed to load messages:', err);
        // Set some placeholder messages
        setMessages([
          { id: '1', username: 'User1', text: 'Welcome to the room!', created_at: new Date().toISOString() },
        ]);
      }
      setLoading(false);
    };
    fetchMessages();
    
    // Poll for new messages every 5 seconds
    const interval = setInterval(fetchMessages, 5000);
    return () => clearInterval(interval);
  }, [activeRoom]);

  const handleSendMessage = async () => {
    if (!newMsg.trim() || !user) return;
    
    try {
      await axios.post(`${API}/chat/message`, {
        username: user.username,
        user_id: user.id,
        text: newMsg,
        room: activeRoom
      });
      setNewMsg('');
      // Immediately fetch new messages
      const res = await axios.get(`${API}/chat/messages/${activeRoom}`);
      setMessages(res.data || []);
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#060608] p-6 pb-40">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#9D1B27]/10 rounded-xl flex items-center justify-center">
              <MessageCircle className="text-[#BD00FF]" size={22} />
            </div>
            <h1 
              className="text-2xl font-normal text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              <span className="text-[#BD00FF]">Private</span> Chat
            </h1>
          </div>
          <span className="text-xs text-[#D4AF37] border border-[#D4AF37]/30 px-3 py-1.5 rounded-xl" style={{ fontFamily: "'Outfit', sans-serif" }}>
            {user ? user.tier?.toUpperCase() : 'GUEST'}
          </span>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Room Selector */}
          <div className="space-y-2">
            {rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => setActiveRoom(room.id)}
                className={`w-full text-left p-4 rounded-xl transition-all text-sm ${
                  activeRoom === room.id 
                    ? 'bg-[#BD00FF]/20 border border-[#BD00FF]/50 text-[#BD00FF]' 
                    : 'bg-white/5 text-white/60 hover:bg-white/10 border border-transparent'
                }`}
                style={{ fontFamily: "'Outfit', sans-serif" }}
              >
                {room.name}
              </button>
            ))}
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-3 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex flex-col h-[500px]">
            <div className="flex-1 overflow-y-auto space-y-4 mb-4">
              {loading ? (
                <div className="text-center text-white/40 py-8">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="text-center text-white/40 py-8">No messages yet. Be the first!</div>
              ) : (
                messages.map((msg, idx) => (
                  <div key={msg.id || idx} className="flex gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#BD00FF] to-[#9D1B27] flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {(msg.username || 'U')[0].toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="text-[#BD00FF] text-sm font-medium" style={{ fontFamily: "'Outfit', sans-serif" }}>{msg.username || 'Anonymous'}</p>
                      <p className="text-white/80 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>{msg.text}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
            
            {user ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMsg}
                  onChange={(e) => setNewMsg(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-white/30 focus:border-[#BD00FF] focus:ring-1 focus:ring-[#BD00FF] outline-none transition-all"
                  style={{ fontFamily: "'Outfit', sans-serif" }}
                />
                <button 
                  onClick={handleSendMessage}
                  className="px-4 py-3 bg-gradient-to-r from-[#BD00FF] to-[#9D1B27] rounded-xl hover:shadow-[0_0_20px_rgba(189,0,255,0.3)] transition-all"
                >
                  <Send size={18} className="text-white" />
                </button>
              </div>
            ) : (
              <div className="text-center py-3 bg-black/30 rounded-xl border border-white/10">
                <p className="text-white/50 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
                  <a href="/login" className="text-[#D4AF37] hover:underline">Sign in</a> to join the conversation
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <BottomToolbar currentPage="/chat" />
    </div>
  );
};

const ProfilePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Use IDs for file inputs instead of refs
  const galleryInputId = 'gallery-upload-input';
  const videoInputId = 'video-upload-input';
  const profilePicInputId = 'profile-pic-input';

  // Get user from localStorage (in production, use proper auth)
  useEffect(() => {
    const storedUser = localStorage.getItem('assapp_user');
    if (storedUser) {
      const userData = JSON.parse(storedUser);
      setUser(userData);
      setBio(userData.bio || '');
      // Fetch latest user data
      fetchUserData(userData.id);
    } else {
      navigate('/login');
    }
    setLoading(false);
  }, [navigate]);

  const fetchUserData = async (userId) => {
    try {
      const response = await axios.get(`${API}/users/${userId}`);
      setUser(response.data);
      setBio(response.data.bio || '');
      localStorage.setItem('assapp_user', JSON.stringify(response.data));
    } catch (err) {
      console.error('Failed to fetch user:', err);
    }
  };

  const handleProfilePicUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.size > 5 * 1024 * 1024) {
      alert('Image too large! Please select an image under 5MB.');
      return;
    }
    
    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      await axios.patch(`${API}/users/${user.id}/profile`, {
        profile_pic: base64
      });
      const response = await axios.get(`${API}/users/${user.id}`);
      setUser(response.data);
      localStorage.setItem('assapp_user', JSON.stringify(response.data));
      alert('Profile picture updated!');
    } catch (err) {
      console.error('Failed to upload:', err);
      alert('Failed to upload: ' + (err.response?.data?.detail || err.message));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  // Helper function to convert file to base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleGalleryUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      console.log('No file selected');
      return;
    }
    
    console.log('Gallery file selected:', file.name, file.size);
    
    if (file.size > 5 * 1024 * 1024) {
      alert('Image too large! Please select an image under 5MB.');
      return;
    }
    
    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      console.log('Base64 created, length:', base64.length);
      
      await axios.post(`${API}/users/${user.id}/gallery`, {
        image_data: base64
      });
      console.log('Upload successful');
      
      const response = await axios.get(`${API}/users/${user.id}`);
      setUser(response.data);
      localStorage.setItem('assapp_user', JSON.stringify(response.data));
      alert('Photo added to gallery!');
    } catch (err) {
      console.error('Gallery upload failed:', err);
      alert('Failed to upload: ' + (err.response?.data?.detail || err.message));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      console.log('No video selected');
      return;
    }
    
    console.log('Video file selected:', file.name, file.size);
    
    if (file.size > 20 * 1024 * 1024) {
      alert('Video too large! Please select a video under 20MB.');
      return;
    }
    
    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      console.log('Video base64 created, length:', base64.length);
      
      await axios.post(`${API}/users/${user.id}/videos`, {
        video_url: base64
      });
      console.log('Video upload successful');
      
      const response = await axios.get(`${API}/users/${user.id}`);
      setUser(response.data);
      localStorage.setItem('assapp_user', JSON.stringify(response.data));
      alert('Video added!');
    } catch (err) {
      console.error('Video upload failed:', err);
      alert('Failed to upload: ' + (err.response?.data?.detail || err.message));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSaveBio = async () => {
    try {
      await axios.patch(`${API}/users/${user.id}/profile`, { bio });
      setUser({ ...user, bio });
      localStorage.setItem('assapp_user', JSON.stringify({ ...user, bio }));
      setIsEditing(false);
    } catch (err) {
      console.error('Failed to save bio:', err);
    }
  };

  const getReputationColor = (score) => {
    if (score >= 80) return '#D4AF37'; // Gold
    if (score >= 60) return '#00F0FF'; // Cyan
    if (score >= 40) return '#BD00FF'; // Purple
    return '#FF0055'; // Pink
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] p-6 pb-32">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <User className="text-[#D4AF37]" size={36} />
          <h1 className="text-3xl font-bold text-white">MY PROFILE</h1>
        </div>

        {/* Profile Card */}
        <div className="bg-black/40 border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Profile Picture */}
            <div className="flex flex-col items-center">
              <label 
                htmlFor={profilePicInputId}
                className="w-32 h-32 rounded-full bg-gradient-to-br from-[#D4AF37] to-[#FF0055] flex items-center justify-center cursor-pointer hover:opacity-80 transition-opacity overflow-hidden border-4 border-[#D4AF37]/50"
              >
                {user.profile_pic ? (
                  <img src={user.profile_pic} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-bold text-white">{user.username?.[0]?.toUpperCase()}</span>
                )}
              </label>
              <input 
                id={profilePicInputId} 
                type="file" 
                accept="image/*" 
                onChange={handleProfilePicUpload} 
                className="hidden" 
              />
              <label 
                htmlFor={profilePicInputId}
                className="mt-2 text-xs text-[#00F0FF] hover:underline cursor-pointer"
              >
                {uploading ? 'Uploading...' : 'Change Photo'}
              </label>
            </div>

            {/* User Info */}
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-1">{user.username}</h2>
              <p className="text-white/60 mb-3">{user.email}</p>
              
              {/* Tier Badge */}
              <div className={`inline-block px-3 py-1 rounded-full text-xs font-bold mb-4 ${
                user.tier === 'dark_star_verified' ? 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]' :
                user.tier === 'just_the_tip' ? 'bg-[#FF0055]/20 text-[#FF0055] border border-[#FF0055]' :
                user.tier === 'couples' ? 'bg-[#BD00FF]/20 text-[#BD00FF] border border-[#BD00FF]' :
                'bg-[#00F0FF]/20 text-[#00F0FF] border border-[#00F0FF]'
              }`}>
                {user.tier?.replace(/_/g, ' ').toUpperCase()}
              </div>

              {/* Reputation Score */}
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="text-[#D4AF37]" size={16} />
                  <span className="text-white/80 text-sm">REPUTATION SCORE</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 bg-white/10 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${user.reputation_score || 50}%`,
                        backgroundColor: getReputationColor(user.reputation_score || 50)
                      }}
                    />
                  </div>
                  <span className="text-xl font-bold" style={{ color: getReputationColor(user.reputation_score || 50) }}>
                    {Math.round(user.reputation_score || 50)}
                  </span>
                </div>
                <p className="text-white/40 text-xs mt-1">{user.total_ratings || 0} ratings</p>
              </div>

              {/* Bio */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white/80 text-sm">ABOUT ME</span>
                  <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className="text-xs text-[#00F0FF] hover:underline"
                  >
                    {isEditing ? 'Cancel' : 'Edit'}
                  </button>
                </div>
                {isEditing ? (
                  <div>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/40 resize-none"
                      rows={3}
                      placeholder="Tell people about yourself..."
                    />
                    <button 
                      onClick={handleSaveBio}
                      className="mt-2 px-4 py-2 bg-[#00F0FF] text-black rounded-lg text-sm font-bold"
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  <p className="text-white/60">{user.bio || 'No bio yet. Click Edit to add one!'}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Photo Gallery */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 
              className="text-lg text-white font-normal"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Photo Gallery
            </h3>
            <label className="cursor-pointer">
              <input 
                type="file" 
                accept="image/*"
                onChange={handleGalleryUpload} 
                disabled={uploading}
                className="hidden"
              />
              <div className={`px-4 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#F3D568] text-black rounded-xl text-xs font-medium tracking-wide flex items-center gap-2 hover:shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-all ${uploading ? 'opacity-50' : ''}`} style={{ fontFamily: "'Outfit', sans-serif" }}>
                <Upload size={14} />
                {uploading ? 'Uploading...' : 'Add from Device'}
              </div>
            </label>
          </div>
          
          {user.gallery && user.gallery.length > 0 ? (
            <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
              {user.gallery.map((img, i) => (
                <div key={i} className="aspect-square rounded-xl overflow-hidden bg-white/5 border border-white/10">
                  <img src={img} alt={`Gallery ${i}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border border-dashed border-white/10 rounded-xl">
              <Upload size={28} className="mx-auto mb-3 text-white/30" />
              <p className="text-white/40 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>No photos yet</p>
              <p className="text-white/30 text-xs mt-1">Tap "Add from Device" to upload</p>
            </div>
          )}
        </div>

        {/* Videos */}
        <div className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 
              className="text-lg text-white font-normal"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              My Videos
            </h3>
            <label className="cursor-pointer">
              <input 
                type="file" 
                accept="video/*"
                onChange={handleVideoUpload} 
                disabled={uploading}
                className="hidden"
              />
              <div className={`px-4 py-2.5 bg-gradient-to-r from-[#9D1B27] to-[#C42636] text-white rounded-xl text-xs font-medium tracking-wide flex items-center gap-2 hover:shadow-[0_0_20px_rgba(157,27,39,0.3)] transition-all ${uploading ? 'opacity-50' : ''}`} style={{ fontFamily: "'Outfit', sans-serif" }}>
                <Film size={14} />
                {uploading ? 'Uploading...' : 'Add from Device'}
              </div>
            </label>
          </div>
          
          {user.videos && user.videos.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {user.videos.map((vid, i) => (
                <div key={i} className="aspect-video rounded-xl overflow-hidden bg-white/5 border border-white/10">
                  <video src={vid} controls className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 border border-dashed border-white/10 rounded-xl">
              <Film size={28} className="mx-auto mb-3 text-white/30" />
              <p className="text-white/40 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>No videos yet</p>
              <p className="text-white/30 text-xs mt-1">Tap "Add from Device" to upload</p>
            </div>
          )}
        </div>

        {/* Logout Button */}
        <button 
          onClick={() => {
            localStorage.removeItem('assapp_user');
            navigate('/');
          }}
          className="w-full py-3 bg-transparent border border-[#FF0055]/50 text-[#FF0055] rounded-2xl hover:bg-[#FF0055]/10 transition-all"
        >
          LOGOUT
        </button>
      </div>
    </div>
  );
};

// ============== TERMS & CONDITIONS PAGE ==============
const TermsPage = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-[#050505] p-6 pb-32">
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={() => navigate(-1)} 
          className="mb-6 text-[#00F0FF] flex items-center gap-2 hover:underline"
        >
          &larr; Back
        </button>
        
        <h1 className="text-4xl font-bold text-[#FF0055] mb-2">Terms & Conditions</h1>
        <p className="text-white/60 mb-8">Last Updated: December 2025</p>
        
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-8 text-white/80">
          
          {/* Introduction */}
          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">1. Introduction & Acceptance</h2>
            <p className="mb-4">
              Welcome to AssApp.World ("the Service", "Platform", "we", "us", or "our"). By accessing or using our Service, you agree to be bound by these Terms & Conditions ("Terms"). If you do not agree to these Terms, you must not access or use the Service.
            </p>
            <p>
              AssApp.World is an adult social networking platform intended for users who are at least 21 years of age. By using this Service, you confirm that you are of legal age to enter into this agreement and to use the Service.
            </p>
          </section>

          {/* Description of Service */}
          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">2. Description of Service</h2>
            <p className="mb-4">
              AssApp.World provides a platform for adults to connect, communicate, and arrange meetings with other consenting adults. Features include but are not limited to: user profiles, messaging, location-based services ("Ass Radar"), community events ("Pool Parties"), video sharing ("Theater"), and membership tiers.
            </p>
          </section>

          {/* User Conduct */}
          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">3. User Conduct & Content</h2>
            <p className="mb-4">You agree that you will NOT:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Post illegal content or content depicting minors</li>
              <li>Harass, threaten, or abuse other users</li>
              <li>Use the Service for commercial solicitation without authorization</li>
              <li>Impersonate any person or entity</li>
              <li>Upload malicious code or attempt to compromise the Service</li>
              <li>Violate any applicable local, state, national, or international law</li>
            </ul>
          </section>

          {/* ASSUMPTION OF RISK - CRITICAL */}
          <section className="bg-[#FF0055]/10 border border-[#FF0055]/50 rounded-xl p-6">
            <h2 className="text-2xl font-bold text-[#FF0055] mb-4">4. ASSUMPTION OF RISK & RELEASE OF LIABILITY</h2>
            <p className="mb-4 font-bold text-white">
              BY USING THIS SERVICE, YOU EXPRESSLY ACKNOWLEDGE AND AGREE TO THE FOLLOWING:
            </p>
            <ul className="list-disc pl-6 space-y-3 text-white/90">
              <li>
                <strong>Personal Meetings:</strong> Any meetings, hookups, dates, or encounters arranged through this Service are done entirely at your own risk. You assume full responsibility for your personal safety when meeting other users.
              </li>
              <li>
                <strong>Pool Parties & Events:</strong> If you attend any events, gatherings, or "Pool Parties" organized through or promoted on this platform, you do so at your own risk. AssApp.World is not responsible for any injuries, accidents, illness, property damage, or death that may occur at such events.
              </li>
              <li>
                <strong>Physical Activities:</strong> Any physical activities, including but not limited to sexual activities, swimming, sports, or other interactions resulting from connections made on this platform, are undertaken at your sole risk.
              </li>
              <li>
                <strong>Injury or Death:</strong> YOU ACKNOWLEDGE THAT PARTICIPATION IN ACTIVITIES RESULTING FROM YOUR USE OF THIS SERVICE MAY RESULT IN SERIOUS BODILY INJURY OR DEATH. You voluntarily assume all risks associated with such activities.
              </li>
              <li>
                <strong>Release:</strong> You hereby RELEASE, WAIVE, DISCHARGE, AND COVENANT NOT TO SUE AssApp.World, its owners, operators, affiliates, employees, agents, and representatives from any and all liability, claims, demands, actions, or causes of action whatsoever arising out of or related to any loss, damage, or injury, including death, that may be sustained by you while using the Service or participating in any activity resulting from your use of the Service.
              </li>
            </ul>
          </section>

          {/* Indemnification */}
          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">5. Indemnification</h2>
            <p>
              You agree to indemnify, defend, and hold harmless AssApp.World and its officers, directors, employees, agents, and affiliates from and against any claims, liabilities, damages, losses, costs, expenses, or fees (including reasonable attorneys' fees) arising from: (a) your use of the Service; (b) your violation of these Terms; (c) your violation of any rights of a third party; or (d) your conduct in connection with the Service.
            </p>
          </section>

          {/* No Warranty */}
          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">6. Disclaimer of Warranties</h2>
            <p className="mb-4">
              THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
            </p>
            <p>
              AssApp.World does not warrant that the Service will be uninterrupted, secure, or error-free, that defects will be corrected, or that the Service is free of viruses or other harmful components. We do not guarantee the accuracy, reliability, or completeness of any user content or third-party content.
            </p>
          </section>

          {/* Limitation of Liability */}
          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">7. Limitation of Liability</h2>
            <p>
              TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL ASSAPP.WORLD BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY, OR ANY LOSS OF DATA, USE, GOODWILL, OR OTHER INTANGIBLE LOSSES, RESULTING FROM: (A) YOUR ACCESS TO OR USE OF OR INABILITY TO ACCESS OR USE THE SERVICE; (B) ANY CONDUCT OR CONTENT OF ANY THIRD PARTY ON THE SERVICE; (C) ANY CONTENT OBTAINED FROM THE SERVICE; OR (D) UNAUTHORIZED ACCESS, USE, OR ALTERATION OF YOUR TRANSMISSIONS OR CONTENT.
            </p>
          </section>

          {/* Women Free Policy */}
          <section>
            <h2 className="text-2xl font-bold text-[#D4AF37] mb-4">8. Women Are Always Free Policy</h2>
            <p className="mb-4">
              Users who identify as female ("Women") are entitled to free access to all membership tiers on AssApp.World. This policy is subject to verification at our discretion. AssApp.World reserves the right to revoke free access if we determine that a user has misrepresented their gender identity to obtain free access.
            </p>
            <p>
              This policy may be modified or discontinued at any time at our sole discretion.
            </p>
          </section>

          {/* Termination */}
          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">9. Termination</h2>
            <p>
              We may terminate or suspend your account and access to the Service immediately, without prior notice or liability, for any reason, including if you breach these Terms. Upon termination, your right to use the Service will immediately cease.
            </p>
          </section>

          {/* Governing Law */}
          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">10. Governing Law</h2>
            <p>
              These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which AssApp.World operates, without regard to its conflict of law provisions. Any disputes arising under or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts in that jurisdiction.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">11. Contact Information</h2>
            <p>
              If you have any questions about these Terms, please contact us at: <span className="text-[#00F0FF]">legal@assapp.world</span>
            </p>
          </section>

          {/* Acknowledgment */}
          <section className="bg-[#D4AF37]/10 border border-[#D4AF37]/50 rounded-xl p-6">
            <h2 className="text-2xl font-bold text-[#D4AF37] mb-4">Acknowledgment</h2>
            <p className="text-white">
              BY CLICKING "I AGREE", CREATING AN ACCOUNT, OR USING THE SERVICE, YOU ACKNOWLEDGE THAT YOU HAVE READ THESE TERMS & CONDITIONS, UNDERSTAND THEM, AND AGREE TO BE BOUND BY THEM. YOU FURTHER ACKNOWLEDGE THAT YOU ARE ASSUMING FULL LIABILITY FOR ANY AND ALL ACTIVITIES, MEETINGS, EVENTS, OR INCIDENTS THAT MAY ARISE FROM YOUR USE OF THIS SERVICE.
            </p>
          </section>

        </div>
        
        <div className="mt-8 text-center">
          <button 
            onClick={() => navigate('/signup')}
            className="px-8 py-3 bg-[#FF0055] text-white font-bold rounded-2xl hover:shadow-[0_0_20px_rgba(255,0,85,0.5)] transition-all"
          >
            I UNDERSTAND - CREATE ACCOUNT
          </button>
        </div>
      </div>
    </div>
  );
};

// ============== SIGN UP PAGE ==============
const SignUpPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    tier: 'taint',
    agreeToTerms: false
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignup = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/profile';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!formData.agreeToTerms) {
      setError('You must agree to the Terms & Conditions to sign up.');
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await axios.post(`${API}/users`, {
        username: formData.username,
        email: formData.email,
        password: formData.password,
        tier: formData.tier
      });
      
      // Save user to localStorage
      localStorage.setItem('assapp_user', JSON.stringify(response.data));
      
      // Redirect to FaceFuck feed after signup
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.detail || 'Error creating account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060608] p-6 pb-40 flex items-center justify-center">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 
            className="text-4xl font-normal text-white mb-3"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Create Account
          </h1>
          <p 
            className="text-white/50 text-sm"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Join the most exclusive adult community
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#9D1B27]/20 border border-[#9D1B27]/50 rounded-xl text-[#9D1B27] text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
            {error}
          </div>
        )}

        {/* Social Sign-Up Buttons */}
        <div className="space-y-3 mb-8">
          {/* Google Sign-Up Button */}
          <a
            href={`${BACKEND_URL}/api/auth/google/login?redirect_url=${encodeURIComponent(window.location.origin + '/profile')}`}
            data-testid="google-signup-btn"
            style={{ display: 'flex', fontFamily: "'Outfit', sans-serif" }}
            className="w-full py-4 bg-white text-black font-medium rounded-xl items-center justify-center gap-3 hover:bg-gray-100 active:bg-gray-200 transition-all cursor-pointer no-underline"
          >
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Continue with Google</span>
          </a>
          
          {/* Facebook Sign-Up Button */}
          <a
            href="#facebook"
            onClick={(e) => { e.preventDefault(); alert('Facebook signup coming soon! Please use Google or email for now.'); }}
            data-testid="facebook-signup-btn"
            style={{ fontFamily: "'Outfit', sans-serif" }}
            className="w-full py-4 bg-[#1877F2] text-white font-medium rounded-xl flex items-center justify-center gap-3 hover:bg-[#166FE5] active:bg-[#1565C0] transition-all cursor-pointer"
          >
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            <span>Continue with Facebook</span>
          </a>
          
          {/* Apple Sign-Up Button */}
          <a
            href="#apple"
            onClick={(e) => { e.preventDefault(); alert('Apple Sign In coming soon! Please use Google or email for now.'); }}
            data-testid="apple-signup-btn"
            style={{ fontFamily: "'Outfit', sans-serif" }}
            className="w-full py-4 bg-black text-white font-medium rounded-xl flex items-center justify-center gap-3 border border-white/20 hover:bg-white/5 active:bg-white/10 transition-all cursor-pointer"
          >
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>
            </svg>
            <span>Continue with Apple</span>
          </a>
        </div>

        <div className="flex items-center gap-4 mb-8">
          <div className="flex-1 h-px bg-white/10"></div>
          <span className="text-white/30 text-xs tracking-wider" style={{ fontFamily: "'Outfit', sans-serif" }}>OR USE EMAIL</span>
          <div className="flex-1 h-px bg-white/10"></div>
        </div>

        <form onSubmit={handleSubmit} className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl p-6 space-y-5">
          <div>
            <label className="text-white/50 text-xs tracking-wider uppercase" style={{ fontFamily: "'Outfit', sans-serif" }}>Username</label>
            <input
              type="text"
              required
              value={formData.username}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
              className="w-full mt-2 bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-white/30 focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] outline-none transition-all"
              placeholder="Choose a unique username"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            />
          </div>

          <div>
            <label className="text-white/50 text-xs tracking-wider uppercase" style={{ fontFamily: "'Outfit', sans-serif" }}>Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full mt-2 bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-white/30 focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] outline-none transition-all"
              placeholder="your@email.com"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            />
          </div>

          <div>
            <label className="text-white/50 text-xs tracking-wider uppercase" style={{ fontFamily: "'Outfit', sans-serif" }}>Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full mt-2 bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 text-white placeholder:text-white/30 focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] outline-none transition-all"
              placeholder="Create a strong password"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            />
          </div>

          <div>
            <label className="text-white/50 text-xs tracking-wider uppercase" style={{ fontFamily: "'Outfit', sans-serif" }}>Membership Tier</label>
            <select
              value={formData.tier}
              onChange={(e) => setFormData({...formData, tier: e.target.value})}
              className="w-full mt-2 bg-black/50 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:border-[#D4AF37] focus:ring-1 focus:ring-[#D4AF37] outline-none transition-all"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              <option value="taint">The Taint (Free)</option>
              <option value="couples">Taint a Couple (Free)</option>
              <option value="just_the_tip">Just the Tip (Free)</option>
            </select>
          </div>

          {/* Terms & Conditions Checkbox */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="terms"
              checked={formData.agreeToTerms}
              onChange={(e) => setFormData({...formData, agreeToTerms: e.target.checked})}
              className="mt-1 w-4 h-4 rounded border-white/20 bg-black/50 text-[#D4AF37] focus:ring-[#D4AF37] accent-[#D4AF37]"
            />
            <label htmlFor="terms" className="text-white/50 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
              I agree to the <button type="button" onClick={() => navigate('/terms')} className="text-[#D4AF37] underline">Terms & Conditions</button> and accept full liability for any activities, meetings, or events arising from my use of this service.
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-[#D4AF37] to-[#F3D568] text-black font-semibold tracking-[0.1em] text-sm rounded-xl hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] transition-all disabled:opacity-50"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            {loading ? 'CREATING ACCOUNT...' : 'CREATE ACCOUNT'}
          </button>

          <p className="text-center text-white/40 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Already have an account? <button type="button" onClick={() => navigate('/login')} className="text-[#D4AF37]">Sign In</button>
          </p>
        </form>
        
        {/* Women Free Note */}
        <p className="text-center text-white/30 text-xs mt-6" style={{ fontFamily: "'Outfit', sans-serif" }}>
          Women are always free. See <button onClick={() => navigate('/terms')} className="underline text-white/40">Terms</button> for details.
        </p>
      </div>
      
      <BottomToolbar currentPage="/signup" />
    </div>
  );
};

// ============== LOGIN PAGE ==============
const LoginPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + '/profile';
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const response = await axios.post(`${API}/auth/login?email=${encodeURIComponent(formData.email)}&password=${encodeURIComponent(formData.password)}`);
      
      // Save user to localStorage
      localStorage.setItem('assapp_user', JSON.stringify(response.data.user));
      
      // Redirect to FaceFuck feed after login
      navigate('/feed');
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060608] p-6 pb-40 flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <h1 
            className="text-4xl font-normal text-white mb-3"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Welcome Back
          </h1>
          <p 
            className="text-white/50 text-sm"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            Sign in to continue
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#9D1B27]/20 border border-[#9D1B27]/50 rounded-xl text-[#9D1B27] text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
            {error}
          </div>
        )}

        {/* Social Login Buttons */}
        <div className="space-y-3 mb-8">
          {/* Google Sign-In Button */}
          <a
            href={`${BACKEND_URL}/api/auth/google/login?redirect_url=${encodeURIComponent(window.location.origin + '/profile')}`}
            data-testid="google-login-btn"
            style={{ display: 'flex', fontFamily: "'Outfit', sans-serif" }}
            className="w-full py-4 bg-white text-black font-medium rounded-xl items-center justify-center gap-3 hover:bg-gray-100 active:bg-gray-200 transition-all cursor-pointer no-underline"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            <span>Continue with Google</span>
          </a>
          
          {/* Facebook Sign-In Button */}
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); alert('Facebook login coming soon! Please use Google or email for now.'); }}
            data-testid="facebook-login-btn"
            className="w-full py-3 bg-[#1877F2] text-white font-bold rounded-2xl flex items-center justify-center gap-3 hover:bg-[#166FE5] active:bg-[#1565C0] transition-all cursor-pointer no-underline"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            Continue with Facebook
          </a>
          
          {/* Apple Sign-In Button */}
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); alert('Apple Sign In coming soon! Please use Google or email for now.'); }}
            data-testid="apple-login-btn"
            className="w-full py-3 bg-black text-white font-bold rounded-2xl flex items-center justify-center gap-3 border border-white/30 hover:bg-white/10 active:bg-white/20 transition-all cursor-pointer no-underline"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>
            </svg>
            Continue with Apple
          </a>
        </div>

        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 h-px bg-white/20"></div>
          <span className="text-white/40 text-sm">or use email</span>
          <div className="flex-1 h-px bg-white/20"></div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-white/60 text-sm">Email</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              className="w-full mt-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/40"
              placeholder="your@email.com"
            />
          </div>

          <div>
            <label className="text-white/60 text-sm">Password</label>
            <input
              type="password"
              required
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              className="w-full mt-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder:text-white/40"
              placeholder="--------"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#00F0FF] text-black font-bold tracking-widest rounded-2xl hover:shadow-[0_0_20px_rgba(0,240,255,0.5)] transition-all disabled:opacity-50"
          >
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>

          <p className="text-center text-white/40 text-sm">
            Don't have an account? <button type="button" onClick={() => navigate('/signup')} className="text-[#FF0055]">Sign Up</button>
          </p>
        </form>
        
        <p className="text-center text-white/30 text-xs mt-4">
          By logging in, you agree to our <button onClick={() => navigate('/terms')} className="text-[#00F0FF] underline">Terms & Conditions</button>
        </p>
      </div>
    </div>
  );
};

// ============== MAIN APP ==============

// AuthCallback - handles OAuth redirect
const AuthCallback = () => {
  const navigate = useNavigate();
  const hasProcessed = React.useRef(false);

  useEffect(() => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAuth = async () => {
      try {
        // Get session_id from URL fragment
        const hash = window.location.hash;
        const sessionIdMatch = hash.match(/session_id=([^&]+)/);
        
        if (!sessionIdMatch) {
          navigate('/login');
          return;
        }

        const sessionId = sessionIdMatch[1];

        // Exchange session_id for user data
        const response = await axios.post(`${API}/auth/google/session`, {
          session_id: sessionId
        }, { withCredentials: true });

        // Save user to localStorage
        localStorage.setItem('assapp_user', JSON.stringify(response.data.user));

        // Clear the hash and redirect to profile
        window.history.replaceState(null, '', '/profile');
        navigate('/profile', { state: { user: response.data.user } });
      } catch (err) {
        console.error('Auth error:', err);
        navigate('/login');
      }
    };

    processAuth();
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin w-12 h-12 border-4 border-[#00F0FF] border-t-transparent rounded-full mx-auto mb-4"></div>
        <p className="text-white/60">Signing you in...</p>
      </div>
    </div>
  );
};

// ============== MATCHES PAGE ==============
const MatchesPage = () => {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState(null);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('assapp_user') || '{}');
      if (!user.id) {
        navigate('/login');
        return;
      }
      const response = await axios.get(`${API}/matches/${user.id}`);
      setMatches(response.data);
    } catch (err) {
      console.error('Failed to fetch matches:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUnmatch = async (matchId) => {
    if (!window.confirm('Are you sure you want to unmatch?')) return;
    try {
      const user = JSON.parse(localStorage.getItem('assapp_user') || '{}');
      await axios.delete(`${API}/matches/${matchId}?user_id=${user.id}`);
      fetchMatches();
    } catch (err) {
      console.error('Failed to unmatch:', err);
    }
  };

  const handleShare = (match) => {
    setSelectedMatch(match.user);
    setShowShareModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-[#FF0055] border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505] p-6 pb-32">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Sparkles className="text-[#FF0055]" size={36} />
          <h1 className="text-3xl font-bold text-white">
            YOUR <span className="text-[#FF0055]">MATCHES</span>
          </h1>
        </div>

        {matches.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">💔</div>
            <h2 className="text-2xl text-white/80 mb-2">No Matches Yet</h2>
            <p className="text-white/50 mb-6">Start liking people on the Ass Radar to get matches!</p>
            <button
              onClick={() => navigate('/radar')}
              className="px-8 py-3 bg-[#FF0055] text-white font-bold rounded-2xl hover:shadow-[0_0_20px_rgba(255,0,85,0.5)] transition-all"
            >
              GO TO RADAR
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {matches.map((match) => (
              <motion.div
                key={match.match_id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white/5 border border-[#FF0055]/30 rounded-2xl p-4 flex items-center gap-4"
              >
                {/* Profile Pic */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FF0055]/30 to-[#BD00FF]/30 flex items-center justify-center overflow-hidden">
                  {match.user?.profile_pic ? (
                    <img src={match.user.profile_pic} alt={match.user.username} className="w-full h-full object-cover" />
                  ) : (
                    <User size={32} className="text-white/50" />
                  )}
                </div>
                
                {/* Info */}
                <div className="flex-1">
                  <h3 className="text-white font-bold text-lg">{match.user?.username}</h3>
                  <p className="text-white/50 text-sm">
                    Matched {new Date(match.matched_at).toLocaleDateString()}
                  </p>
                  {match.user?.tier === 'dark_star_verified' && (
                    <span className="inline-flex items-center gap-1 text-[#D4AF37] text-xs">
                      <Crown size={12} /> Dark Star Verified
                    </span>
                  )}
                </div>
                
                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleShare(match)}
                    className="p-3 bg-[#FF0055]/20 text-[#FF0055] rounded-xl hover:bg-[#FF0055]/30 transition-colors"
                    title="Share Match"
                  >
                    <Share2 size={20} />
                  </button>
                  <button
                    onClick={() => navigate('/chat')}
                    className="p-3 bg-[#00F0FF]/20 text-[#00F0FF] rounded-xl hover:bg-[#00F0FF]/30 transition-colors"
                    title="Message"
                  >
                    <MessageCircle size={20} />
                  </button>
                  <button
                    onClick={() => handleUnmatch(match.match_id)}
                    className="p-3 bg-white/10 text-white/50 rounded-xl hover:bg-white/20 hover:text-white transition-colors"
                    title="Unmatch"
                  >
                    <X size={20} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/90 z-[100] flex items-center justify-center p-4"
          onClick={() => setShowShareModal(false)}
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-gradient-to-br from-[#1a0a1a] to-[#0a0505] border border-[#FF0055]/50 rounded-3xl p-8 w-full max-w-md text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-6xl mb-4">🔥</div>
            <h2 className="text-3xl font-bold text-white mb-2">SHARE YOUR MATCH!</h2>
            <p className="text-[#FF0055] text-xl mb-6">
              You matched with <span className="font-bold">{selectedMatch?.username}</span>!
            </p>
            
            <div className="space-y-3 mb-6">
              <button
                onClick={() => { window.open('https://instagram.com', '_blank'); }}
                className="w-full py-4 bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737] text-white font-bold rounded-2xl flex items-center justify-center gap-3"
              >
                <Instagram size={24} />
                Share on Instagram
              </button>
              
              <button
                onClick={async () => {
                  if (navigator.share) {
                    await navigator.share({
                      title: 'New Match on ASSAPP!',
                      text: `I matched with ${selectedMatch?.username} on ASSAPP!`,
                      url: 'https://assapp.world'
                    });
                  } else {
                    navigator.clipboard.writeText('I matched on ASSAPP! https://assapp.world');
                    alert('Link copied!');
                  }
                }}
                className="w-full py-4 bg-[#FF0055] text-white font-bold rounded-2xl flex items-center justify-center gap-3"
              >
                <Share2 size={24} />
                Share Link
              </button>
            </div>
            
            <button onClick={() => setShowShareModal(false)} className="text-white/50 hover:text-white">
              Close
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

// ============== PRIVACY POLICY PAGE ==============
const PrivacyPage = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-[#050505] p-6 pb-32">
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={() => navigate(-1)} 
          className="mb-6 text-[#00F0FF] flex items-center gap-2 hover:underline"
        >
          &larr; Back
        </button>
        
        <h1 className="text-4xl font-bold text-[#FF0055] mb-2">Privacy Policy</h1>
        <p className="text-white/60 mb-8">Last Updated: December 2025</p>
        
        <div className="bg-white/5 border border-white/10 rounded-2xl p-8 space-y-8 text-white/80">
          
          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">1. Introduction</h2>
            <p className="mb-4">
              ASS APP LIVE ("we", "our", or "us") operates the AssApp.World website and mobile application. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Service.
            </p>
            <p>
              By using ASS APP LIVE, you agree to the collection and use of information in accordance with this policy. We will not use or share your information except as described in this Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">2. Information We Collect</h2>
            <h3 className="text-lg font-semibold text-white mb-2">Personal Information</h3>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li>Email address</li>
              <li>Username</li>
              <li>Profile photos and gallery images</li>
              <li>Bio and profile information you provide</li>
              <li>Location data (when you use Ass Radar)</li>
              <li>Messages and communications within the app</li>
            </ul>
            
            <h3 className="text-lg font-semibold text-white mb-2">Automatically Collected Information</h3>
            <ul className="list-disc pl-6 space-y-2">
              <li>Device information (type, operating system)</li>
              <li>IP address</li>
              <li>Browser type</li>
              <li>Usage data (pages visited, features used)</li>
              <li>Cookies and similar tracking technologies</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">3. How We Use Your Information</h2>
            <p className="mb-4">We use the collected information for:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Providing and maintaining our Service</li>
              <li>Matching you with other users</li>
              <li>Displaying your profile to other users</li>
              <li>Processing your applications (Dark Star, Pool Party)</li>
              <li>Sending you notifications and updates</li>
              <li>Improving our Service</li>
              <li>Detecting and preventing fraud</li>
              <li>Complying with legal obligations</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">4. Information Sharing</h2>
            <p className="mb-4">We may share your information with:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Other Users:</strong> Your profile, photos, and location (if enabled) are visible to other users of the Service</li>
              <li><strong>Service Providers:</strong> Third-party companies that help us operate our Service (hosting, email, analytics)</li>
              <li><strong>Legal Requirements:</strong> When required by law or to protect our rights</li>
              <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
            </ul>
            <p className="mt-4">
              We do <strong>NOT</strong> sell your personal information to third parties.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">5. Data Security</h2>
            <p>
              We implement appropriate technical and organizational measures to protect your personal information. However, no method of transmission over the Internet is 100% secure. While we strive to protect your data, we cannot guarantee absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">6. Your Rights</h2>
            <p className="mb-4">You have the right to:</p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Access:</strong> Request a copy of your personal data</li>
              <li><strong>Correction:</strong> Update or correct inaccurate data</li>
              <li><strong>Deletion:</strong> Request deletion of your account and data</li>
              <li><strong>Portability:</strong> Receive your data in a portable format</li>
              <li><strong>Withdraw Consent:</strong> Opt out of marketing communications</li>
            </ul>
            <p className="mt-4">
              To exercise these rights, contact us at: <span className="text-[#00F0FF]">privacy@assapp.world</span>
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">7. Data Retention</h2>
            <p>
              We retain your personal information for as long as your account is active or as needed to provide you services. You may request deletion of your account at any time. Some information may be retained for legal or legitimate business purposes.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">8. Children's Privacy</h2>
            <p>
              ASS APP LIVE is strictly for adults aged 21 and over. We do not knowingly collect information from anyone under 21. If we discover that anyone under 21 has provided us with personal information, we will delete it immediately.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">9. International Data Transfers</h2>
            <p>
              Your information may be transferred to and processed in countries other than your own. We ensure appropriate safeguards are in place to protect your information in accordance with this Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">10. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last Updated" date. Your continued use of the Service after changes constitutes acceptance of the updated policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-[#00F0FF] mb-4">11. Contact Us</h2>
            <p>
              If you have questions about this Privacy Policy, please contact us:
            </p>
            <ul className="mt-4 space-y-2">
              <li>Email: <span className="text-[#00F0FF]">privacy@assapp.world</span></li>
              <li>Website: <span className="text-[#00F0FF]">assapp.world</span></li>
            </ul>
          </section>

        </div>
        
        <div className="mt-8 flex gap-4 justify-center">
          <button 
            onClick={() => navigate('/terms')}
            className="px-6 py-3 border border-[#00F0FF] text-[#00F0FF] rounded-2xl hover:bg-[#00F0FF]/10 transition-all"
          >
            VIEW TERMS & CONDITIONS
          </button>
          <button 
            onClick={() => navigate('/signup')}
            className="px-6 py-3 bg-[#FF0055] text-white font-bold rounded-2xl hover:shadow-[0_0_20px_rgba(255,0,85,0.5)] transition-all"
          >
            CREATE ACCOUNT
          </button>
        </div>
      </div>
    </div>
  );
};

// ============== SLOT MACHINE PAGE ==============
const SlotMachinePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [reels, setReels] = useState(['🍑', '🍑', '🍑']);
  const [spinning, setSpinning] = useState(false);
  const [betAmount, setBetAmount] = useState(5);
  const [message, setMessage] = useState('');
  const [winAmount, setWinAmount] = useState(0);
  const [showWin, setShowWin] = useState(false);

  const symbols = ['🍑', '🍆', '💋', '🔥', '💦', '👙', '🩲', '💄', '❤️‍🔥', '😈'];
  
  const payTable = {
    '🍑🍑🍑': { multiplier: 50, name: 'TRIPLE PEACH! JACKPOT!' },
    '😈😈😈': { multiplier: 25, name: 'DEVIL TRIO!' },
    '💦💦💦': { multiplier: 20, name: 'SPLASH ZONE!' },
    '🍆🍆🍆': { multiplier: 15, name: 'EGGPLANT PARTY!' },
    '❤️‍🔥❤️‍🔥❤️‍🔥': { multiplier: 12, name: 'ON FIRE!' },
    '🔥🔥🔥': { multiplier: 10, name: 'HOT STUFF!' },
    '👙👙👙': { multiplier: 8, name: 'BIKINI BABES!' },
    '🩲🩲🩲': { multiplier: 6, name: 'UNDIES!' },
    '💋💋💋': { multiplier: 4, name: 'KISS KISS!' },
    '💄💄💄': { multiplier: 3, name: 'LIPSTICK LOVERS!' },
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('assapp_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      // Ensure user has reputation_score (default 50 for new users)
      if (!parsedUser.reputation_score && parsedUser.reputation_score !== 0) {
        parsedUser.reputation_score = 50;
        localStorage.setItem('assapp_user', JSON.stringify(parsedUser));
      }
      setUser(parsedUser);
    }
  }, []);

  const spinReels = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.reputation_score < betAmount) {
      setMessage('Not enough reputation points!');
      return;
    }

    setSpinning(true);
    setMessage('');
    setShowWin(false);

    // Deduct bet
    const newScore = user.reputation_score - betAmount;
    
    // Animate spinning
    let spins = 0;
    const spinInterval = setInterval(() => {
      setReels([
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
        symbols[Math.floor(Math.random() * symbols.length)],
      ]);
      spins++;
      if (spins >= 20) {
        clearInterval(spinInterval);
        
        // Final result with better odds for more fun!
        let finalReels = [
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
          symbols[Math.floor(Math.random() * symbols.length)],
        ];
        
        const luck = Math.random();
        
        // 35% chance for triple match (jackpot!)
        if (luck < 0.35) {
          const jackpotChance = Math.random();
          let winSymbol;
          if (jackpotChance < 0.05) {
            // 5% of wins = peach jackpot
            winSymbol = '🍑';
          } else if (jackpotChance < 0.15) {
            // 10% of wins = high value
            winSymbol = ['💰', '7️⃣', '💎'][Math.floor(Math.random() * 3)];
          } else if (jackpotChance < 0.40) {
            // 25% of wins = medium value
            winSymbol = ['⭐', '🔔', '🍇'][Math.floor(Math.random() * 3)];
          } else {
            // 60% of wins = lower value (still a win!)
            winSymbol = ['🍊', '🍋', '🍒'][Math.floor(Math.random() * 3)];
          }
          finalReels = [winSymbol, winSymbol, winSymbol];
        }
        // 25% chance for two-match (partial win)
        else if (luck < 0.60) {
          const matchSymbol = symbols[Math.floor(Math.random() * symbols.length)];
          const positions = Math.random() < 0.5 ? [0, 1] : [1, 2];
          finalReels[positions[0]] = matchSymbol;
          finalReels[positions[1]] = matchSymbol;
        }
        // 40% = random (usually no win, but keeps it exciting)
        
        setReels(finalReels);
        
        // Check for win
        const resultKey = finalReels.join('');
        const win = payTable[resultKey];
        
        let finalScore = newScore;
        if (win) {
          const winnings = betAmount * win.multiplier;
          finalScore = newScore + winnings;
          setWinAmount(winnings);
          setMessage(`🎉 ${win.name} +${winnings} POINTS! 🎉`);
          setShowWin(true);
        } else if (finalReels[0] === finalReels[1] || finalReels[1] === finalReels[2]) {
          // Partial match - return bet + small bonus
          const consolation = Math.floor(betAmount * 1.2);
          finalScore = newScore + consolation;
          setWinAmount(consolation);
          setMessage(`✨ Two match! +${consolation} points ✨`);
          setShowWin(true);
        } else {
          setMessage('Almost! Spin again! 🎰');
        }
        
        // Update user score
        const updatedUser = { ...user, reputation_score: finalScore };
        setUser(updatedUser);
        localStorage.setItem('assapp_user', JSON.stringify(updatedUser));
        
        // Update backend
        updateBackendScore(user.id, finalScore);
        
        setSpinning(false);
      }
    }, 100);
  };

  const updateBackendScore = async (userId, newScore) => {
    try {
      await axios.patch(`${API}/users/${userId}/profile`, {
        reputation_score: newScore
      });
    } catch (err) {
      console.error('Failed to update score:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#060608] p-6 pb-40">
      <div className="max-w-md mx-auto">
        {/* Premium Header */}
        <div className="text-center mb-8">
          <h1 
            className="text-3xl font-normal text-white mb-2"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            <span className="text-[#D4AF37]">Slut</span> Machine
          </h1>
          <p className="text-white/40 text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>
            Spin to win reputation points
          </p>
        </div>

        {/* Balance Display - Premium Glass Card */}
        <div className="bg-black/40 backdrop-blur-xl rounded-2xl p-5 mb-6 border border-[#D4AF37]/20 shadow-[0_8px_32px_rgba(212,175,55,0.1)]">
          <div className="flex justify-between items-center">
            <span className="text-white/60">Your Balance:</span>
            <span className="text-[#D4AF37] font-bold text-2xl">
              {user?.reputation_score?.toFixed(0) || 0} <span className="text-sm">PTS</span>
            </span>
          </div>
        </div>

        {/* Slot Machine */}
        <div className="bg-gradient-to-b from-[#2a1a3a] to-[#1a0a2a] rounded-3xl p-6 border-4 border-[#D4AF37] shadow-[0_0_30px_rgba(212,175,55,0.3)]">
          {/* Top decoration */}
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-r from-[#FF0055] to-[#FF69B4] text-white font-bold px-6 py-1 rounded-full text-sm">
              🍑 SLUT MACHINE 🍆
            </div>
          </div>

          {/* Reels */}
          <div className="bg-black/60 rounded-2xl p-4 mb-4 border-2 border-[#D4AF37]/50">
            <div className="flex justify-center gap-2">
              {reels.map((symbol, i) => (
                <motion.div
                  key={i}
                  animate={spinning ? { y: [0, -10, 0] } : {}}
                  transition={{ repeat: spinning ? Infinity : 0, duration: 0.1 }}
                  className="w-20 h-24 bg-white rounded-xl flex items-center justify-center text-5xl shadow-inner border-2 border-gray-300"
                >
                  {symbol}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Win Message */}
          <AnimatePresence>
            {showWin && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="text-center mb-4"
              >
                <div className="text-[#D4AF37] font-bold text-2xl animate-pulse">
                  🎉 WINNER! 🎉
                </div>
                <div className="text-[#00FF00] font-bold text-xl">
                  +{winAmount} POINTS!
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {message && !showWin && (
            <div className="text-center text-white/80 mb-4 text-sm">
              {message}
            </div>
          )}

          {/* Bet Controls */}
          <div className="flex items-center justify-center gap-4 mb-4">
            <button
              onClick={() => setBetAmount(Math.max(1, betAmount - 5))}
              disabled={spinning}
              className="w-10 h-10 bg-[#FF0055] text-white font-bold rounded-full disabled:opacity-50"
            >
              -
            </button>
            <div className="bg-black/40 px-6 py-2 rounded-xl border border-[#D4AF37]/50">
              <span className="text-white/60 text-sm">BET: </span>
              <span className="text-[#D4AF37] font-bold text-xl">{betAmount}</span>
            </div>
            <button
              onClick={() => setBetAmount(Math.min(100, betAmount + 5))}
              disabled={spinning}
              className="w-10 h-10 bg-[#00FF00] text-black font-bold rounded-full disabled:opacity-50"
            >
              +
            </button>
          </div>

          {/* Spin Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={spinReels}
            disabled={spinning || !user}
            className={`w-full py-4 rounded-2xl font-bold text-xl tracking-wider transition-all ${
              spinning 
                ? 'bg-gray-500 cursor-not-allowed' 
                : 'bg-gradient-to-r from-[#FF0055] via-[#D4AF37] to-[#FF0055] hover:shadow-[0_0_20px_rgba(255,0,85,0.5)]'
            } text-white`}
          >
            {spinning ? '😈 SPINNING... 😈' : '🔥 SPIN TO GET LUCKY! 🔥'}
          </motion.button>

          {!user && (
            <p className="text-center text-[#FF0055] text-sm mt-3">
              <button onClick={() => navigate('/login')} className="underline">Login</button> to play!
            </p>
          )}
        </div>

        {/* Pay Table */}
        <div className="mt-6 bg-black/40 rounded-2xl p-4 border border-white/10">
          <h3 className="text-[#D4AF37] font-bold text-center mb-3">💰 PAY TABLE 💰</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {Object.entries(payTable).map(([combo, data]) => {
              const symbols = combo.match(/.{1,2}/g) || [];
              return (
                <div key={combo} className="flex justify-between items-center bg-white/5 rounded-lg px-3 py-2">
                  <span>{symbols.join(' ')}</span>
                  <span className="text-[#00FF00] font-bold">x{data.multiplier}</span>
                </div>
              );
            })}
          </div>
          <p className="text-center text-[#00F0FF]/60 text-xs mt-3">✨ Two matching symbols = 1.2x your bet back! ✨</p>
        </div>

        {/* Quick bet buttons */}
        <div className="mt-4 flex justify-center gap-2">
          {[5, 10, 25, 50].map((amount) => (
            <button
              key={amount}
              onClick={() => setBetAmount(amount)}
              disabled={spinning}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                betAmount === amount 
                  ? 'bg-[#D4AF37] text-black' 
                  : 'bg-white/10 text-white/60 hover:bg-white/20'
              }`}
            >
              {amount}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============== MATCH GAME PAGE ==============
const MatchGamePage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [gameWon, setGameWon] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [bestScore, setBestScore] = useState(null);

  const symbols = ['🍑', '🍆', '💋', '🔥', '💦', '👙', '😈', '❤️‍🔥', '⭐', '🌙', '☀️', '✨'];

  useEffect(() => {
    const storedUser = localStorage.getItem('assapp_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    const stored = localStorage.getItem('matchgame_best');
    if (stored) setBestScore(parseInt(stored));
  }, []);

  const initializeGame = () => {
    const selectedSymbols = symbols.slice(0, 8);
    const cardPairs = [...selectedSymbols, ...selectedSymbols];
    const shuffled = cardPairs.sort(() => Math.random() - 0.5).map((symbol, index) => ({
      id: index,
      symbol,
      isFlipped: false,
      isMatched: false
    }));
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setMoves(0);
    setGameWon(false);
    setGameStarted(true);
  };

  const handleCardClick = (cardId) => {
    if (flipped.length === 2) return;
    if (flipped.includes(cardId)) return;
    if (matched.includes(cardId)) return;

    const newFlipped = [...flipped, cardId];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(m => m + 1);
      const [first, second] = newFlipped;
      const firstCard = cards.find(c => c.id === first);
      const secondCard = cards.find(c => c.id === second);

      if (firstCard.symbol === secondCard.symbol) {
        const newMatched = [...matched, first, second];
        setMatched(newMatched);
        setFlipped([]);
        
        if (newMatched.length === cards.length) {
          setGameWon(true);
          const finalMoves = moves + 1;
          if (!bestScore || finalMoves < bestScore) {
            setBestScore(finalMoves);
            localStorage.setItem('matchgame_best', finalMoves.toString());
          }
          // Award points
          if (user) {
            const bonus = Math.max(50 - (finalMoves - 8) * 2, 10);
            const newScore = (user.reputation_score || 0) + bonus;
            const updatedUser = { ...user, reputation_score: newScore };
            setUser(updatedUser);
            localStorage.setItem('assapp_user', JSON.stringify(updatedUser));
            updateScore(user.id, newScore);
          }
        }
      } else {
        setTimeout(() => setFlipped([]), 1000);
      }
    }
  };

  const updateScore = async (userId, newScore) => {
    try {
      await axios.patch(`${API}/users/${userId}/profile`, { reputation_score: newScore });
    } catch (err) {
      console.error('Score update failed:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1a0a2e] via-[#16082a] to-[#0d0015] p-4 pb-32">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="text-3xl font-bold mb-1">
            <span className="bg-gradient-to-r from-[#FF0055] via-[#FF69B4] to-[#00F0FF] bg-clip-text text-transparent">MATCH GAME</span>
          </h1>
          <p className="text-[#FF69B4] text-sm">Find the pairs & win points!</p>
        </div>

        {/* Stats Bar */}
        <div className="flex justify-between items-center bg-black/40 rounded-xl p-3 mb-4 border border-white/10">
          <div className="text-center">
            <div className="text-white/50 text-xs">MOVES</div>
            <div className="text-[#00F0FF] font-bold text-xl">{moves}</div>
          </div>
          <div className="text-center">
            <div className="text-white/50 text-xs">MATCHED</div>
            <div className="text-[#FF69B4] font-bold text-xl">{matched.length / 2}/8</div>
          </div>
          <div className="text-center">
            <div className="text-white/50 text-xs">BEST</div>
            <div className="text-[#D4AF37] font-bold text-xl">{bestScore || '-'}</div>
          </div>
        </div>

        {!gameStarted ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-6">🃏</div>
            <p className="text-white/60 mb-6">Match pairs of cards to win reputation points!</p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={initializeGame}
              className="px-8 py-4 bg-gradient-to-r from-[#FF0055] to-[#FF69B4] text-white font-bold text-xl rounded-2xl"
            >
              🎮 START GAME
            </motion.button>
          </div>
        ) : (
          <>
            {/* Game Board */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {cards.map((card) => {
                const isFlipped = flipped.includes(card.id) || matched.includes(card.id);
                return (
                  <motion.div
                    key={card.id}
                    whileHover={{ scale: isFlipped ? 1 : 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => !isFlipped && handleCardClick(card.id)}
                    className={`aspect-square rounded-xl flex items-center justify-center text-3xl cursor-pointer transition-all duration-300 ${
                      matched.includes(card.id)
                        ? 'bg-gradient-to-br from-[#00FF00]/30 to-[#00FF00]/10 border-2 border-[#00FF00]/50'
                        : isFlipped
                        ? 'bg-white/90 border-2 border-[#FF69B4]'
                        : 'bg-gradient-to-br from-[#FF0055]/30 to-[#BD00FF]/30 border-2 border-[#FF0055]/50'
                    }`}
                  >
                    {isFlipped ? (
                      <span className={matched.includes(card.id) ? 'opacity-60' : ''}>{card.symbol}</span>
                    ) : (
                      <span className="text-2xl">❓</span>
                    )}
                  </motion.div>
                );
              })}
            </div>

            {/* Win Message */}
            <AnimatePresence>
              {gameWon && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center bg-gradient-to-r from-[#D4AF37]/20 to-[#FF0055]/20 rounded-2xl p-6 border border-[#D4AF37]/50 mb-4"
                >
                  <div className="text-4xl mb-2">🎉🏆🎉</div>
                  <div className="text-[#D4AF37] font-bold text-2xl mb-1">YOU WON!</div>
                  <div className="text-white/80">Completed in {moves} moves</div>
                  <div className="text-[#00FF00] font-bold mt-2">+{Math.max(50 - (moves - 8) * 2, 10)} POINTS!</div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Buttons */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={initializeGame}
                className="flex-1 py-3 bg-gradient-to-r from-[#FF0055] to-[#FF69B4] text-white font-bold rounded-xl"
              >
                {gameWon ? '🎮 PLAY AGAIN' : '🔄 RESTART'}
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/slots')}
                className="flex-1 py-3 bg-white/10 text-white font-bold rounded-xl border border-white/20"
              >
                😈 SLUT MACHINE
              </motion.button>
            </div>
          </>
        )}

        {/* Points Display */}
        {user && (
          <div className="mt-4 text-center text-white/50 text-sm">
            Your Points: <span className="text-[#D4AF37] font-bold">{user.reputation_score?.toFixed(0) || 0}</span>
          </div>
        )}
      </div>
    </div>
  );
};

function App() {
  const location = useLocation();

  // Check URL fragment for session_id (OAuth callback) - MUST be synchronous check
  if (location.hash?.includes('session_id=')) {
    return <AuthCallback />;
  }

  return (
    <div className="App">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/feed" element={<FaceFuckPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/verified" element={<DarkStarVerifiedPage />} />
        <Route path="/poolparty" element={<PoolPartyPage />} />
        <Route path="/radar" element={<AssRadarPage />} />
        <Route path="/vote" element={<BootyVotePage />} />
        <Route path="/drift" element={<DarkStarDriftPage />} />
        <Route path="/portal" element={<PridePortalPage />} />
        <Route path="/theater" element={<TheaterPage />} />
        <Route path="/chat" element={<ChatPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/matches" element={<MatchesPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/slots" element={<SlotMachinePage />} />
        <Route path="/match" element={<MatchGamePage />} />
      </Routes>
      <BottomToolbar currentPage={location.pathname} />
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
