/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ThemeProvider, useTheme } from './components/ThemeContext';
import { MirrorTab } from './components/MirrorTab';
import { SignalTab } from './components/SignalTab';
import { VaultTab } from './components/VaultTab';
import { AdminPanel } from './components/AdminPanel';
import { Post, Signal, PortfolioItem, VideoItem } from './types';
import { 
  INITIAL_POSTS, 
  INITIAL_SIGNALS, 
  INITIAL_PORTFOLIO, 
  INITIAL_VIDEOS 
} from './data';
import { 
  MessageSquare, 
  TrendingUp, 
  PlaySquare, 
  Bell, 
  Moon, 
  Sun, 
  Menu,
  X,
  Award,
  BookOpen,
  Send,
  Sparkles,
  Info,
  CheckCircle2,
  ChevronRight,
  TrendingDown,
  Sliders,
  ShieldAlert,
  Lock,
  Unlock
} from 'lucide-react';
import { collection, onSnapshot, getDocs, doc, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';

function AppMain() {
  const { theme, toggleTheme } = useTheme();
  const isDarkMode = theme === 'dark';

  // State Context
  const [activeTab, setActiveTab ] = useState<'mirror' | 'signal' | 'vault' | 'admin'>('mirror');
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [signals, setSignals] = useState<Signal[]>(INITIAL_SIGNALS);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(INITIAL_PORTFOLIO);
  const [videos, setVideos] = useState<VideoItem[]>(INITIAL_VIDEOS);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  // Administrative Passcode Lock logic
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    return localStorage.getItem('remora_admin_unlocked') === 'true';
  });
  const [showAdminPasscodeModal, setShowAdminPasscodeModal] = useState(false);
  const [enteredPasscode, setEnteredPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState(false);

  // Layout drawers / popover states
  const [showSideDrawer, setShowSideDrawer] = useState(false);
  const [showBellPop, setShowBellPop] = useState(false);
  const [bellAlerts, setBellAlerts] = useState([
    { id: 1, title: 'BBRI Breakout Support!', desc: 'Sinyal BBRI menyentuh target harian Rp 5.000.', time: 'Baru saja', unread: true },
    { id: 2, title: 'Whale Accumulation', desc: 'Asing mencatatkan akumulasi bersih Rp 512M.', time: '15 mnt lalu', unread: true },
    { id: 3, title: 'Webinar Baru Mengudara', desc: 'Sesi webinar Market Outlook Mei 2024 siap ditonton.', time: '1 jam lalu', unread: false }
  ]);

  // Sync state with cloud Firestore real-time onSnapshot listeners!
  useEffect(() => {
    // Bootstrap Firestore collections if they are entirely empty
    getDocs(collection(db, 'posts')).then((snap) => {
      if (snap.empty) {
        INITIAL_POSTS.forEach((p) => {
          setDoc(doc(db, 'posts', p.id), p).catch(err => console.error("Error bootstrapping posts:", err));
        });
      }
    });

    getDocs(collection(db, 'signals')).then((snap) => {
      if (snap.empty) {
        INITIAL_SIGNALS.forEach((s) => {
          setDoc(doc(db, 'signals', s.id), s).catch(err => console.error("Error bootstrapping signals:", err));
        });
      }
    });

    getDocs(collection(db, 'portfolio')).then((snap) => {
      if (snap.empty) {
        INITIAL_PORTFOLIO.forEach((pt) => {
          setDoc(doc(db, 'portfolio', pt.id), pt).catch(err => console.error("Error bootstrapping portfolio:", err));
        });
      }
    });

    getDocs(collection(db, 'videos')).then((snap) => {
      if (snap.empty) {
        INITIAL_VIDEOS.forEach((v) => {
          setDoc(doc(db, 'videos', v.id), v).catch(err => console.error("Error bootstrapping videos:", err));
        });
      }
    });

    // Setup active real-time sync listeners
    const unsubPosts = onSnapshot(collection(db, 'posts'), (snap) => {
      const list: Post[] = [];
      snap.forEach((d) => {
        list.push(d.data() as Post);
      });
      list.sort((a, b) => b.id.localeCompare(a.id));
      if (list.length > 0) {
        setPosts(list);
      }
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'posts'));

    const unsubSignals = onSnapshot(collection(db, 'signals'), (snap) => {
      const list: Signal[] = [];
      snap.forEach((d) => {
        list.push(d.data() as Signal);
      });
      list.sort((a, b) => b.id.localeCompare(a.id));
      if (list.length > 0) {
        setSignals(list);
      }
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'signals'));

    const unsubPortfolio = onSnapshot(collection(db, 'portfolio'), (snap) => {
      const list: PortfolioItem[] = [];
      snap.forEach((d) => {
        list.push(d.data() as PortfolioItem);
      });
      list.sort((a, b) => b.id.localeCompare(a.id));
      if (list.length > 0) {
        setPortfolio(list);
      }
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'portfolio'));

    const unsubVideos = onSnapshot(collection(db, 'videos'), (snap) => {
      const list: VideoItem[] = [];
      snap.forEach((d) => {
        list.push(d.data() as VideoItem);
      });
      list.sort((a, b) => b.id.localeCompare(a.id));
      if (list.length > 0) {
        setVideos(list);
      }
    }, (err) => handleFirestoreError(err, OperationType.LIST, 'videos'));

    return () => {
      unsubPosts();
      unsubSignals();
      unsubPortfolio();
      unsubVideos();
    };
  }, []);

  // Update localStorage flag for admin lock preservation
  useEffect(() => {
    localStorage.setItem('remora_admin_unlocked', String(isAdminUnlocked));
  }, [isAdminUnlocked]);

  const [logoClickCount, setLogoClickCount] = useState(0);

  // Hidden/Easter Egg trigger with URL query params and shortcut keys
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true' || params.get('admin') === '006') {
      setShowAdminPasscodeModal(true);
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      // Allow Ctrl+Shift+A or Alt+A to unlock the Admin panel
      if ((e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') || (e.altKey && e.key.toLowerCase() === 'a')) {
        e.preventDefault();
        setShowAdminPasscodeModal(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogoClick = () => {
    setLogoClickCount(prev => {
      const next = prev + 1;
      if (next >= 5) {
        setShowAdminPasscodeModal(true);
        return 0;
      }
      return next;
    });
  };

  // Submission handler for admin passcode validation
  const handleVerifyPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredPasscode === '006' || enteredPasscode.toLowerCase() === 'remoadmin' || enteredPasscode.toLowerCase() === 'arifien006') {
      setIsAdminUnlocked(true);
      setShowAdminPasscodeModal(false);
      setEnteredPasscode('');
      setPasscodeError(false);
      setActiveTab('admin');
    } else {
      setPasscodeError(true);
    }
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    setActiveTab('mirror');
  };

  // Deep Routing Navigation trigger
  const navigateToVideo = (videoId: string) => {
    setActiveVideoId(videoId);
    setActiveTab('vault');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Mark all alerts as read
  const markAlertsAsRead = () => {
    setBellAlerts(prev => prev.map(a => ({ ...a, unread: false })));
  };

  const unreadCount = bellAlerts.filter(a => a.unread).length;

  // Running Ticker Price variations to render beautiful dynamic footer marquee
  const [tickerPrices, setTickerPrices] = useState({
    IHSG: { price: 7240, change: 0.89 },
    BBRI: { price: 4960, change: 5.08 },
    TLKM: { price: 2880, change: 3.60 },
    ASII: { price: 5080, change: 1.20 },
    ADRO: { price: 2920, change: 8.96 }
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTickerPrices(prev => {
        return {
          IHSG: { price: Math.round(prev.IHSG.price * (1 + (Math.random()*0.1 - 0.03)/100)), change: 0.89 },
          BBRI: { price: signals.find(s => s.symbol === 'BBRI')?.currentPrice || prev.BBRI.price, change: 5.08 },
          TLKM: { price: signals.find(s => s.symbol === 'TLKM')?.currentPrice || prev.TLKM.price, change: 3.60 },
          ASII: { price: signals.find(s => s.symbol === 'ASII')?.currentPrice || prev.ASII.price, change: 1.20 },
          ADRO: { price: portfolio.find(p => p.symbol === 'ADRO')?.currentPrice || prev.ADRO.price, change: 8.96 }
        };
      });
    }, 4000);
    return () => clearInterval(timer);
  }, [signals, portfolio]);

  const customLogoSVG = (
    <svg viewBox="0 0 100 100" className="w-8 h-8 filter drop-shadow-[0_2px_8px_rgba(59,130,246,0.3)] select-none">
      <path
        d="M30 15C45 5 70 8 82 20C92 30 94 48 88 62C84 72 75 80 65 84C50 90 32 87 20 78C12 71 8 60 10 50C11 38 18 26 30 15Z"
        fill="none"
        stroke="url(#blue-grad-main)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M42 35C50 28 62 30 68 36C74 42 75 52 70 58C65 64 55 66 48 62C42 58 40 50 44 44"
        fill="none"
        stroke="url(#cyan-grad-main)"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <defs>
        <linearGradient id="blue-grad-main" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
        <linearGradient id="cyan-grad-main" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
    </svg>
  );

  if (activeTab === 'admin' && isAdminUnlocked) {
    return (
      <div className={`min-h-screen font-sans transition-colors duration-300 w-full flex ${
        isDarkMode ? 'bg-[#0a0f1d] text-[#b3c5ef]' : 'bg-[#f8fafc] text-slate-800'
      }`}>
        <AdminPanel
          posts={posts}
          signals={signals}
          portfolio={portfolio}
          videos={videos}
          onUpdatePosts={setPosts}
          onUpdateSignals={setSignals}
          onUpdatePortfolio={setPortfolio}
          onUpdateVideos={setVideos}
          isDarkMode={isDarkMode}
          onExitAdmin={handleLockAdmin}
        />
        
        {showAdminPasscodeModal && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fadeIn">
            <div className={`w-full max-w-sm p-6 rounded-2xl border ${
              isDarkMode ? 'bg-[#0a0f1d] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
            } shadow-2xl`}>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-extrabold text-xs tracking-wider text-amber-500 uppercase flex items-center gap-1.5">
                  <ShieldAlert className="w-4.5 h-4.5 text-amber-500" />
                  Masuk Akses Pengelola
                </h3>
                <button 
                  onClick={() => { setShowAdminPasscodeModal(false); setEnteredPasscode(''); setPasscodeError(false); }}
                  className="p-1 rounded-lg hover:bg-slate-500/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={handleVerifyPasscode} className="flex flex-col gap-3 text-left">
                <label className="text-[10px] uppercase font-bold text-slate-400">
                  Kata Sandi Admin / Owner
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  placeholder="Masukkan Sandi..."
                  value={enteredPasscode}
                  onChange={(e) => { setEnteredPasscode(e.target.value); setPasscodeError(false); }}
                  className={`px-3 py-2 text-sm rounded-lg border outline-none font-medium ${
                    passcodeError 
                      ? 'border-red-500 focus:border-red-500' 
                      : isDarkMode 
                        ? 'bg-slate-950/80 border-slate-800 text-white focus:border-blue-500' 
                        : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500'
                  }`}
                />
                {passcodeError && (
                  <p className="text-[10px] text-red-500 font-extrabold font-mono">
                    ⚠ Sandi Pengelola Tidak Valid! Coba lagi (Sandi: 006)
                  </p>
                )}
                <p className="text-[9px] text-slate-500 leading-relaxed">
                  Pintu masuk panel admin disembunyikan secara khusus agar anggota biasa (members) tidak memiliki celah akses navigasi. Hubungi Owner untuk info lisensi.
                </p>
                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-500 active:scale-98 transition-all py-2 text-xs font-bold text-white rounded-lg mt-2 shadow-lg shadow-blue-600/15"
                >
                  Verifikasi Akses
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 w-full flex ${
      isDarkMode ? 'bg-[#090d16] text-[#b3c5ef]' : 'bg-[#f4f7f6] text-slate-800'
    }`}>
      
      {/* PERFECT DESKTOP SIDEBAR PANEL */}
      <aside className={`hidden md:flex flex-col justify-between w-64 flex-shrink-0 border-r transition-colors duration-300 ${
        isDarkMode ? 'bg-[#0a0f1d] border-slate-800/80 text-[#b3c5ef]' : 'bg-white border-slate-200 text-slate-800'
      }`}>
        <div className="flex flex-col">
          {/* Brand Identity / Interlocking double curves logo */}
          <div 
            onClick={handleLogoClick}
            title="Remora Trader Mirror"
            className="p-6 border-b border-dashed dark:border-slate-800/60 border-slate-200/60 flex items-center gap-3 cursor-pointer hover:bg-slate-500/5 transition-all active:scale-98"
          >
            {customLogoSVG}
            <div className="text-left select-none">
              <span className={`text-[15px] font-black tracking-wider leading-none uppercase ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                REMORA
              </span>
              <span className="text-[11px] block text-blue-500 font-bold leading-none uppercase mt-1">
                TRADER MIRROR
              </span>
            </div>
          </div>

          {/* Navigation link listings */}
          <nav className="p-4 flex flex-col gap-1">
            <button
              onClick={() => { setActiveTab('mirror'); setActiveVideoId(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${
                activeTab === 'mirror'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                  : isDarkMode
                    ? 'text-[#94a3b8] hover:bg-slate-900 hover:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <MessageSquare className={`w-4.5 h-4.5 ${activeTab === 'mirror' ? 'fill-white/10' : ''}`} />
              <span>Mirror Komunitas</span>
              <span className={`ml-auto px-1.5 py-0.5 text-[9px] rounded font-mono ${
                activeTab === 'mirror' ? 'bg-white/20 text-white' : 'bg-blue-500/10 text-blue-500'
              }`}>
                FEED
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('signal'); setActiveVideoId(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${
                activeTab === 'signal'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                  : isDarkMode
                    ? 'text-[#94a3b8] hover:bg-slate-900 hover:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <TrendingUp className="w-4.5 h-4.5" />
              <span>Sinyal & Portofolio</span>
              <span className={`ml-auto px-1.5 py-0.5 text-[9px] rounded font-mono ${
                activeTab === 'signal' ? 'bg-white/20 text-white' : 'bg-emerald-500/10 text-emerald-500'
              }`}>
                LIVE
              </span>
            </button>

            <button
              onClick={() => { setActiveTab('vault'); setActiveVideoId(null); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${
                activeTab === 'vault'
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                  : isDarkMode
                    ? 'text-[#94a3b8] hover:bg-slate-900 hover:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <PlaySquare className={`w-4.5 h-4.5 ${activeTab === 'vault' ? 'fill-white/10' : ''}`} />
              <span>Vault Webinar Video</span>
              <span className={`ml-auto px-1.5 py-0.5 text-[9px] rounded font-mono ${
                activeTab === 'vault' ? 'bg-white/20 text-white' : 'bg-red-500/10 text-red-500'
              }`}>
                PRO
              </span>
            </button>

            {isAdminUnlocked && (
              <button
                onClick={() => { setActiveTab('admin'); setActiveVideoId(null); }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${
                  activeTab === 'admin'
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                    : isDarkMode
                      ? 'text-[#94a3b8] hover:bg-slate-900 hover:text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <ShieldAlert className="w-4.5 h-4.5 text-amber-450 animate-pulse" />
                <span>Panel Admin (Arifien)</span>
                <span className={`ml-auto px-1.5 py-0.5 text-[9px] rounded font-mono ${
                  activeTab === 'admin' ? 'bg-white/20 text-white' : 'bg-amber-500/10 text-amber-500 hover:text-amber-400'
                }`}>
                  MGR
                </span>
              </button>
            )}

            <a
              href="#telegram"
              onClick={(e) => {
                e.preventDefault();
                alert('Membuka grup telegram diskusi privat Remora Mirror...');
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-left transition-all ${
                isDarkMode ? 'text-[#94a3b8] hover:bg-slate-900 hover:text-white' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Send className="w-4.5 h-4.5 text-sky-400" />
              <span>Privat Telegram Group</span>
            </a>
          </nav>
        </div>

        {/* Profile and Settings Section */}
        <div className="p-4 border-t border-dashed dark:border-slate-800/60 border-slate-200/60 flex flex-col gap-4">
          <div className={`p-3 rounded-2xl flex items-center gap-3 ${
            isDarkMode ? 'bg-slate-900/60' : 'bg-slate-100'
          }`}>
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" 
              alt="User Avatar" 
              className="w-10 h-10 rounded-full object-cover border border-blue-500"
              referrerPolicy="no-referrer"
            />
            <div className="text-left">
              <h4 className={`text-xs font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Arifien Anas</h4>
              <p className="text-[9px] text-[#22c55e] font-extrabold flex items-center gap-0.5 mt-0.5">
                <Award className="w-3 h-3 text-emerald-500" /> VIP PREMIUM ACCESS
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between px-2">
            <span 
              onClick={handleLogoClick}
              className="text-[10px] text-slate-550 font-mono cursor-pointer hover:text-blue-500 transition-colors select-none"
              title="Click 5 times for management access"
            >
              Remora Platform v2.4
            </span>
            <div className="flex gap-1.5 items-center">
              {/* Admin Lock / Unlock Toggler (Visible only when unlocked) */}
              {isAdminUnlocked && (
                <button
                  onClick={handleLockAdmin}
                  className="p-2 rounded-lg transition-all text-amber-500 bg-amber-500/10 hover:bg-amber-500/20"
                  title="Kunci Akses Admin (Sembunyikan)"
                >
                  <Unlock className="w-4 h-4" />
                </button>
              )}

              <button
                onClick={toggleTheme}
                className={`p-2 rounded-lg transition-colors ${
                  isDarkMode ? 'hover:bg-slate-800 text-[#f59e0b]' : 'hover:bg-slate-100 text-[#3b82f6]'
                }`}
                title="Tukar Mode Layar"
              >
                {isDarkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* CORE PORTAL LAYOUT CONTAINER */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        
        {/* TOP STATUS NAVIGATION BAR */}
        <header className={`px-4 md:px-8 py-3.5 border-b flex justify-between items-center transition-colors duration-300 ${
          isDarkMode ? 'border-slate-800 bg-[#0a0f1d]' : 'border-slate-200 bg-white'
        }`}>
          {/* Mobile hamburger menu trigger & Desktop page state description */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSideDrawer(true)}
              className={`md:hidden p-2 rounded-lg transition-colors ${
                isDarkMode ? 'hover:bg-slate-805 text-[#cbd5e1]' : 'hover:bg-slate-100 text-slate-800'
              }`}
            >
              <Menu className="w-5 h-5" />
            </button>
            
            {/* Desktop breadcrumb labels */}
            <div className="hidden md:block text-left">
              <span className="text-[10px] uppercase font-bold text-blue-500 tracking-widest font-mono">
                Sesi Portal Aktif
              </span>
              <h2 className={`text-sm font-extrabold capitalize ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {activeTab === 'mirror' ? 'Mirror Live Pembahasan' : activeTab === 'signal' ? 'Sinyal Akurasi Saham' : activeTab === 'admin' ? 'Panel Admin Mirroring' : 'Premium Video Webinar'}
              </h2>
            </div>

            {/* Mobile Header branding (no emulated mobile borders, pure responsive adaptive) */}
            <div className="md:hidden flex items-center gap-2 cursor-pointer" onClick={() => { setActiveTab('mirror'); setActiveVideoId(null); handleLogoClick(); }}>
              {customLogoSVG}
              <div className="text-left select-none">
                <span className={`text-xs font-black tracking-wider block leading-none uppercase ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  REMORA
                </span>
                <span className="text-[9px] text-[#22c55e] font-extrabold block leading-none uppercase mt-0.5">
                  TRADER MIRROR
                </span>
              </div>
            </div>
          </div>

          {/* Quick Header Widget Panel */}
          <div className="flex items-center gap-2">
            {/* Live Search Bar Decorator for premium aesthetics */}
            <div className="hidden lg:flex items-center relative mr-3">
              <span className="absolute left-3 text-slate-500 text-xs font-mono">⌘K</span>
              <input 
                type="text" 
                placeholder="Cari kode emiten..."
                disabled
                className={`pl-9 pr-4 py-1.5 w-44 rounded-lg text-[11px] border bg-transparent font-medium transition-all ${
                  isDarkMode ? 'border-slate-800 focus:border-blue-500 text-slate-300' : 'border-slate-200 focus:border-blue-500 text-slate-700'
                }`}
              />
            </div>

            {/* Bell Alerts Dropdown trigger */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowBellPop(!showBellPop);
                  if (!showBellPop) markAlertsAsRead();
                }}
                className={`p-2 rounded-lg relative transition-colors ${
                  isDarkMode 
                    ? 'hover:bg-slate-845 text-slate-400 hover:text-white bg-[#10162a]' 
                    : 'hover:bg-slate-100 text-slate-655 hover:text-slate-900 bg-slate-50'
                }`}
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full animate-pulse"></span>
                )}
              </button>

              {/* Alert notifications popover dropdown */}
              {showBellPop && (
                <div className={`absolute right-0 mt-3.5 w-72 rounded-2xl border p-4 z-50 flex flex-col gap-2.5 shadow-2xl animate-fadeIn ${
                  isDarkMode ? 'bg-[#0f1422] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
                }`}>
                  <div className="flex justify-between items-center pb-2 border-b border-dashed dark:border-slate-800/60 border-slate-200/60">
                    <span className="text-xs font-bold text-blue-500 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Sinyal Terkini (Hangky)
                    </span>
                    <button 
                      onClick={() => setShowBellPop(false)}
                      className="text-[10px] text-slate-550 hover:text-slate-300 font-bold"
                    >
                      Selesai
                    </button>
                  </div>
                  <div className="flex flex-col gap-2 max-h-60 overflow-y-auto pr-1">
                    {bellAlerts.map(a => (
                      <div 
                        key={a.id} 
                        className={`text-left p-2.5 rounded-xl border text-xs transition-colors ${
                          a.unread 
                            ? isDarkMode ? 'bg-blue-600/10 border-blue-600/30 text-slate-200' : 'bg-blue-50 border-blue-200 text-slate-800'
                            : isDarkMode ? 'bg-transparent border-slate-800 text-slate-400' : 'bg-transparent border-slate-100 text-slate-600'
                        }`}
                      >
                        <p className="font-extrabold leading-tight">{a.title}</p>
                        <p className="text-[10px] text-slate-550 mt-0.5 leading-snug">{a.desc}</p>
                        <p className="text-[8px] text-slate-550 mt-1.5 text-right font-mono">{a.time}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Admin Lock / Unlock Toggler for quick accessibility (Visible only when unlocked) */}
            {isAdminUnlocked && (
              <button
                onClick={handleLockAdmin}
                className={`p-2 rounded-lg transition-colors ${
                  isDarkMode 
                    ? 'text-amber-500 hover:bg-[#10162a]' 
                    : 'text-amber-500 hover:bg-slate-50'
                }`}
                title="Kunci Akses Admin (Sembunyikan)"
              >
                <Unlock className="w-4.5 h-4.5 text-amber-500" />
              </button>
            )}

            {/* Micro theme toggle specifically for Mobile viewport top edge */}
            <button
              onClick={toggleTheme}
              className={`md:hidden p-2 rounded-lg transition-colors ${
                isDarkMode ? 'hover:bg-slate-805 text-[#f59e0b]' : 'hover:bg-slate-100 text-[#3b82f6]'
              }`}
              title="Ganti Tema"
            >
              {isDarkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
          </div>
        </header>

        {/* COMPREHENSIVE RUNNING STOCK HEADER TICKER SCROLLER */}
        <div className={`py-2 border-b text-[10px] font-bold flex items-center overflow-hidden select-none whitespace-nowrap ${
          isDarkMode ? 'bg-slate-950/40 border-slate-900 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-600'
        }`}>
          <div className="animate-marquee flex gap-8 px-6">
            <span className="flex items-center gap-1.5 font-mono">
              IHSG <b className={`font-black ${isDarkMode?'text-white':'text-slate-900'}`}>{tickerPrices.IHSG.price}</b> 
              <span className="text-emerald-500 flex items-center gap-0.5 font-bold">▲ +{tickerPrices.IHSG.change}%</span>
            </span>
            <span className="opacity-30">•</span>
            <span className="flex items-center gap-1.5 font-mono">
              BBRI <b className="text-emerald-500 font-extrabold">{tickerPrices.BBRI.price}</b> 
              <span className="text-emerald-500 flex items-center gap-0.5 font-bold">▲ +{tickerPrices.BBRI.change}%</span>
            </span>
            <span className="opacity-30">•</span>
            <span className="flex items-center gap-1.5 font-mono">
              TLKM <b className="text-blue-500 font-extrabold">{tickerPrices.TLKM.price}</b> 
              <span className="text-emerald-400 flex items-center gap-0.5 font-bold">▲ +{tickerPrices.TLKM.change}%</span>
            </span>
            <span className="opacity-30">•</span>
            <span className="flex items-center gap-1.5 font-mono">
              ASII <b className="text-sky-500 font-extrabold">{tickerPrices.ASII.price}</b> 
              <span className="text-emerald-400 flex items-center gap-0.5 font-bold">▲ +{tickerPrices.ASII.change}%</span>
            </span>
            <span className="opacity-30">•</span>
            <span className="flex items-center gap-1.5 font-mono">
              ADRO <b className="text-[#f59e0b] font-extrabold">{tickerPrices.ADRO.price}</b> 
              <span className="text-emerald-500 flex items-center gap-0.5 font-bold">▲ +{tickerPrices.ADRO.change}%</span>
            </span>
          </div>
        </div>

        {/* PRIMARY WORKSPACE CONTENT */}
        <main className="flex-1 overflow-y-auto px-4 md:px-8 py-6 pb-24 md:pb-8">
          
          {/* Mirror Section with side widgets in widescreen */}
          {activeTab === 'mirror' && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 max-w-7xl mx-auto items-start">
              <div className="xl:col-span-8 flex flex-col gap-4">
                <MirrorTab
                  posts={posts}
                  onUpdatePosts={setPosts}
                  onNavigateToVideo={navigateToVideo}
                  isDarkMode={isDarkMode}
                />
              </div>

              {/* Desktop structural contextual elements */}
              <div className="hidden xl:flex xl:col-span-4 flex-col gap-6 sticky top-6">
                {/* VIP Premium Promo status banner */}
                <div className="p-5 rounded-2xl border bg-gradient-to-br from-blue-600 to-indigo-800 text-white relative overflow-hidden shadow-xl shadow-blue-500/10">
                  <div className="absolute right-0 bottom-0 opacity-10 transform translate-x-2 translate-y-2">
                    <Award className="w-48 h-48" />
                  </div>
                  <span className="text-[10px] font-black tracking-widest bg-white/20 px-2 py-0.5 rounded uppercase">
                    Masa Aktif Selamanya
                  </span>
                  <h3 className="text-base font-black mt-3 leading-tight">Halo, {posts[0]?.comments[0]?.author || 'Arifien Anas'}!</h3>
                  <p className="text-[11px] text-blue-100 mt-1.5 leading-relaxed">
                    Anda saat ini mendapatkan akses penuh ke platform dashboard analitik premium Remora Mirror. Sinyal baru otomatis masuk ke portofolio.
                  </p>
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-bold text-yellow-300">
                    <Sparkles className="w-4 h-4 fill-current" />
                    <span>Diskon Komunitas VIP Aktif 100%</span>
                  </div>
                </div>

                {/* Hot Emitten tracker widget panel */}
                <div className={`p-5 rounded-2xl border text-left flex flex-col gap-3.5 shadow-sm ${
                  isDarkMode ? 'bg-[#0f1422] border-slate-800' : 'bg-white border-slate-200'
                }`}>
                  <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800/60 border-slate-200/60">
                    <h4 className={`text-xs font-extrabold uppercase tracking-wider ${isDarkMode?'text-slate-300':'text-slate-800'}`}>
                      Kabar Emiten Hangky
                    </h4>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex flex-col">
                        <span className={`font-mono ${isDarkMode?'text-white':'text-slate-900'}`}>$BBRI</span>
                        <span className="text-[10px] text-slate-500">Bank Rakyat Indonesia</span>
                      </div>
                      <span className="text-emerald-500 font-mono font-bold">Target 1 Hit!</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex flex-col">
                        <span className={`font-mono ${isDarkMode?'text-white':'text-slate-900'}`}>$TLKM</span>
                        <span className="text-[10px] text-slate-500">Telkom Indonesia</span>
                      </div>
                      <span className="text-[#f59e0b] font-mono font-bold">Watchlist Swing</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <div className="flex flex-col">
                        <span className={`font-mono ${isDarkMode?'text-white':'text-slate-900'}`}>$ASII</span>
                        <span className="text-[10px] text-slate-500">Astra International</span>
                      </div>
                      <span className="text-emerald-500 font-mono font-bold">+5.3% Cuan</span>
                    </div>
                  </div>
                </div>

                {/* Privacy Warning banner */}
                <div className={`p-4 rounded-xl border flex items-start gap-3 text-left ${
                  isDarkMode ? 'bg-slate-950/50 border-slate-900 text-slate-400' : 'bg-slate-50 border-slate-200 text-slate-655'
                }`}>
                  <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p className="text-[10px] leading-relaxed">
                    <b>Informasi Disclaimer:</b> Seluruh analisis, tulisan, dan sinyal yang tercantum murni merupakan opini independen. Keputusan investasi tetap berada di tangan masing-masing trader.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Signal Tab and Vault Tab wrapper layouts */}
          {activeTab === 'signal' && (
            <div className="max-w-6xl mx-auto flex flex-col gap-4">
              <SignalTab
                signals={signals}
                portfolio={portfolio}
                onUpdateSignals={setSignals}
                onUpdatePortfolio={setPortfolio}
                isDarkMode={isDarkMode}
              />
            </div>
          )}

          {activeTab === 'vault' && (
            <div className="max-w-6xl mx-auto flex flex-col gap-4">
              <VaultTab
                videos={videos}
                activeVideoId={activeVideoId}
                onSelectVideo={setActiveVideoId}
                isDarkMode={isDarkMode}
              />
            </div>
          )}

          {activeTab === 'admin' && (
            <div className="max-w-6xl mx-auto flex flex-col gap-4 animate-fadeIn">
              <AdminPanel
                posts={posts}
                signals={signals}
                portfolio={portfolio}
                videos={videos}
                onUpdatePosts={setPosts}
                onUpdateSignals={setSignals}
                onUpdatePortfolio={setPortfolio}
                onUpdateVideos={setVideos}
                isDarkMode={isDarkMode}
              />
            </div>
          )}

        </main>

        {/* MOBILE STICKY NAVIGATION DOCKED NAVBAR (hidden on Desktop) */}
        <nav className={`md:hidden fixed bottom-0 left-0 right-0 py-3.5 border-t flex justify-around items-center select-none z-40 transition-all duration-300 ${
          isDarkMode ? 'bg-[#0a0f1d] border-slate-900/65 shadow-[0_-8px_24px_rgba(0,0,0,0.6)]' : 'bg-white border-slate-200 shadow-[0_-8px_24px_rgba(0,0,0,0.06)]'
        }`}>
          {/* Tab 1: Mirror */}
          <button
            onClick={() => {
              setActiveTab('mirror');
              setActiveVideoId(null);
            }}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'mirror' ? 'text-blue-500 scale-102' : 'text-slate-400'
            }`}
          >
            <MessageSquare className={`w-5 h-5 ${activeTab === 'mirror' ? 'fill-blue-500/10 stroke-[2.5]' : ''}`} />
            <span className="text-[10px] font-bold">Mirror</span>
          </button>

          {/* Tab 2: Signal */}
          <button
            onClick={() => {
              setActiveTab('signal');
              setActiveVideoId(null);
            }}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'signal' ? 'text-blue-500 scale-102' : 'text-slate-400'
            }`}
          >
            <TrendingUp className={`w-5 h-5 ${activeTab === 'signal' ? 'stroke-[2.5]' : ''}`} />
            <span className="text-[10px] font-bold">Signal</span>
          </button>

          {/* Tab 3: Vault */}
          <button
            onClick={() => {
              setActiveTab('vault');
              setActiveVideoId(null);
            }}
            className={`flex flex-col items-center gap-1 transition-all ${
              activeTab === 'vault' ? 'text-blue-500 scale-102' : 'text-slate-400'
            }`}
          >
            <PlaySquare className={`w-5 h-5 ${activeTab === 'vault' ? 'fill-blue-500/10 stroke-[2.5]' : ''}`} />
            <span className="text-[10px] font-bold">Vault</span>
          </button>
        </nav>

        {/* PERSISTENT FULL-SCREEN ADAPTIVE SIDE DRAWER FOR MOBILE NAVIGATION */}
        {showSideDrawer && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 animate-fadeIn" onClick={() => setShowSideDrawer(false)}>
            <div 
              className={`w-4/5 max-w-[300px] h-full p-6 flex flex-col justify-between shadow-2xl transition-transform animate-slideRight ${
                isDarkMode ? 'bg-[#0a0f1d] text-[#cbd5e1] border-r border-slate-800' : 'bg-white text-slate-800 border-r border-slate-200'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex justify-between items-center pb-4 border-b border-dashed dark:border-slate-800/60 border-slate-200/60">
                  <div className="flex items-center gap-2">
                    {customLogoSVG}
                    <span className="font-black text-[13px] tracking-wider text-blue-500 uppercase">
                      REMORA MENU
                    </span>
                  </div>
                  <button onClick={() => setShowSideDrawer(false)} className="p-1.5 hover:bg-slate-500/10 rounded-xl transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="flex flex-col gap-4 mt-6 text-xs font-bold font-sans flex-start flex-col">
                  {/* Account details */}
                  <div className={`p-4 rounded-2xl flex items-center gap-3 ${
                    isDarkMode ? 'bg-slate-900/60' : 'bg-slate-100'
                  }`}>
                    <img 
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" 
                      alt="User Avatar" 
                      className="w-10 h-10 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="text-left">
                      <h4 className={`text-xs font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Arifien Anas</h4>
                      <p className="text-[9px] text-[#22c55e] font-extrabold">VIP PREMIUM ACCESS</p>
                    </div>
                  </div>

                  {/* Route buttons inside side navigation */}
                  <button 
                    onClick={() => { setActiveTab('mirror'); setShowSideDrawer(false); }}
                    className="flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-blue-600/10 text-left transition-colors"
                  >
                    <BookOpen className="w-4.5 h-4.5 text-blue-400" />
                    <span>Komunitas Mirror Feed</span>
                  </button>

                  <button 
                    onClick={() => { setActiveTab('signal'); setShowSideDrawer(false); }}
                    className="flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-blue-600/10 text-left transition-colors"
                  >
                    <TrendingUp className="w-4.5 h-4.5 text-emerald-400" />
                    <span>Sinyal & Portofolio Trading</span>
                  </button>

                  <button 
                    onClick={() => { setActiveTab('vault'); setShowSideDrawer(false); }}
                    className="flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-blue-600/10 text-left transition-colors"
                  >
                    <PlaySquare className="w-4.5 h-4.5 text-red-400" />
                    <span>Vault Premium Webinar</span>
                  </button>

                  {isAdminUnlocked && (
                    <>
                      <button 
                        onClick={() => { setActiveTab('admin'); setShowSideDrawer(false); }}
                        className="flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-blue-600/10 text-left transition-colors"
                      >
                        <ShieldAlert className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
                        <span className="text-amber-500 text-amber-400 font-extrabold">Panel Admin (Arifien)</span>
                      </button>
                      
                      <button 
                        onClick={() => { handleLockAdmin(); setShowSideDrawer(false); }}
                        className="flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-slate-500/10 text-left transition-colors text-slate-400"
                      >
                        <Unlock className="w-4.5 h-4.5 text-slate-400" />
                        <span>Kunci Akses Admin (Logout)</span>
                      </button>
                    </>
                  )}

                  <a 
                    href="#telegram" 
                    onClick={() => { alert('Membuka grup telegram diskusi privat Remo Mirror...'); setShowSideDrawer(false); }}
                    className="flex items-center gap-3 py-3 px-4 rounded-xl hover:bg-blue-600/10 text-left transition-colors"
                  >
                    <Send className="w-4.5 h-4.5 text-sky-400" />
                    <span>Privat Telegram Group</span>
                  </a>

                  <div className="py-2 border-t dark:border-slate-800/60 border-slate-200/60 my-1"></div>

                  <div className="px-3 flex flex-col gap-2 text-left">
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-extrabold">Hot Recommendations</span>
                    <div className="flex items-center justify-between text-[11px] font-mono font-semibold">
                      <span>$BBRI</span>
                      <span className="text-emerald-500">Rp 4.960 (+5.08%)</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-mono font-semibold">
                      <span>$TLKM</span>
                      <span className="text-emerald-400">Rp 2.880 (+3.60%)</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Version details side panel */}
              <div className="text-[9px] text-slate-500 font-mono text-center pb-2 border-t dark:border-slate-800/60 border-slate-200/60 pt-4 flex flex-col gap-1">
                <span className="flex items-center justify-center gap-1 font-bold">
                  <Award className="w-3.5 h-3.5 text-blue-500" /> Remo Trader Mirror
                </span>
                <span>Powered by AI Studio Engine</span>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Dynamic Passcode Modal for Admin Access Authorization */}
      {showAdminPasscodeModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fadeIn">
          <div className={`w-full max-w-sm p-6 rounded-2xl border ${
            isDarkMode ? 'bg-[#0a0f1d] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
          } shadow-2xl`}>
            
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-extrabold text-xs tracking-wider text-amber-500 uppercase flex items-center gap-1.5ClassName">
                <ShieldAlert className="w-4.5 h-4.5 text-amber-500" />
                Masuk Akses Pengelola
              </h3>
              <button 
                onClick={() => { setShowAdminPasscodeModal(false); setEnteredPasscode(''); setPasscodeError(false); }}
                className="p-1 rounded-lg hover:bg-slate-500/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleVerifyPasscode} className="flex flex-col gap-3 text-left">
              <label className="text-[10px] uppercase font-bold text-slate-400">
                Kata Sandi Admin / Owner
              </label>
              
              <input
                type="password"
                required
                autoFocus
                placeholder="Masukkan Sandi..."
                value={enteredPasscode}
                onChange={(e) => { setEnteredPasscode(e.target.value); setPasscodeError(false); }}
                className={`px-3 py-2 text-sm rounded-lg border outline-none font-medium ${
                  passcodeError 
                    ? 'border-red-500 focus:border-red-500' 
                    : isDarkMode 
                      ? 'bg-slate-950/80 border-slate-800 text-white focus:border-blue-500' 
                      : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-blue-500'
                }`}
              />

              {passcodeError && (
                <p className="text-[10px] text-red-500 font-extrabold font-mono">
                  ⚠ Sandi Pengelola Tidak Valid! Coba lagi (Sandi: 006)
                </p>
              )}

              <p className="text-[9px] text-slate-500 leading-relaxed">
                Pintu masuk panel admin disembunyikan secara khusus agar anggota biasa (members) tidak memiliki celah akses navigasi. Hubungi Owner untuk info lisensi.
              </p>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 active:scale-98 transition-all py-2 text-xs font-bold text-white rounded-lg mt-2 shadow-lg shadow-blue-600/15"
              >
                Verifikasi Akses
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppMain />
    </ThemeProvider>
  );
}
