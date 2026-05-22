/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Post, Comment, Signal, PortfolioItem, VideoItem } from '../types';
import { 
  Plus, 
  Trash2, 
  Sparkles, 
  Check, 
  MessageSquare, 
  TrendingUp, 
  Play,
  PlaySquare, 
  Briefcase, 
  FileText, 
  FileCode,
  AlertTriangle,
  User,
  ShieldAlert,
  Edit,
  Clock,
  BadgeAlert,
  Layers,
  Tags,
  Users,
  Key,
  Activity,
  BarChart2,
  CreditCard,
  Wallet,
  Settings,
  Link2,
  Terminal,
  ChevronRight,
  LogOut,
  Calendar,
  Eye,
  Bold,
  Italic,
  List,
  Quote,
  Paperclip,
  Send,
  X
} from 'lucide-react';
import { doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface AdminPanelProps {
  posts: Post[];
  signals: Signal[];
  portfolio: PortfolioItem[];
  videos: VideoItem[];
  onUpdatePosts: (updated: Post[]) => void;
  onUpdateSignals: (updated: Signal[]) => void;
  onUpdatePortfolio: (updated: PortfolioItem[]) => void;
  onUpdateVideos: (updated: VideoItem[]) => void;
  isDarkMode: boolean;
  onExitAdmin?: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  posts,
  signals,
  portfolio,
  videos,
  onUpdatePosts,
  onUpdateSignals,
  onUpdatePortfolio,
  onUpdateVideos,
  isDarkMode,
  onExitAdmin,
}) => {
  // Navigation tabs from the Discord control screenshot
  const [activeAdminSubTab, setActiveAdminSubTab] = useState<string>('posts');

  // Success state notifications
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  // --- 1. POST (MIRROR DISCORD) FORM STATE ---
  const [postChannel, setPostChannel] = useState('market-update');
  const [postAuthorName, setPostAuthorName] = useState('Hangky');
  const [postDate, setPostDate] = useState('16 Mei 2024');
  const [postTime, setPostTime] = useState('09:25');
  const [postContent, setPostContent] = useState(
    'BBRI breakout trendline\nTarget: 5200 - 5400\nSL: 4600\nTetap jaga money management dan disiplin.\nSalam profit! 🔥'
  );
  
  // Tab within the Mirror form
  const [editorTypeTab, setEditorTypeTab] = useState<'text' | 'image' | 'video' | 'file'>('image');
  
  // Rich Upload states (Defaulting to custom high-visual candlestick mock chart image as shown in screenshot!)
  const [uploadedImagePreview, setUploadedImagePreview] = useState<string | null>(
    'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80'
  );
  const [attachSymbol, setAttachSymbol] = useState('BBRI');
  const [attachPrice, setAttachPrice] = useState('4960');
  const [attachFileName, setAttachFileName] = useState('Analisis_Peluang_Saham_Mei.pdf');
  const [attachVideoId, setAttachVideoId] = useState('');

  // Publication preferences states
  const [publishStatus, setPublishStatus] = useState<'draft' | 'publish'>('publish');
  const [pinOnTop, setPinOnTop] = useState(false);
  const [sendPushNotification, setSendPushNotification] = useState(true);

  // Verification helper for form submission
  const handleAddPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postContent.trim()) {
      alert('Isi pesan ulasan terlebih dahulu!');
      return;
    }

    let avatarUrl = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80';
    let isBot = false;
    let authRole = 'TRADING_HEAD';

    if (postAuthorName.toLowerCase().includes('bot')) {
      avatarUrl = 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=150&q=80';
      isBot = true;
      authRole = 'SYSTEM_BOT';
    } else if (postAuthorName.toLowerCase().includes('whale') || postAuthorName.toLowerCase().includes('tracker')) {
      avatarUrl = 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=150&q=80';
      isBot = true;
      authRole = 'WHALE_BOT';
    }

    const newPost: Post = {
      id: `post-${Date.now()}`,
      author: {
        name: postAuthorName,
        avatar: avatarUrl,
        isBot: isBot,
        role: authRole
      },
      time: `${postDate}, ${postTime}`,
      content: postContent,
      tags: [postChannel],
      likes: Math.floor(Math.random() * 8) + 2,
      commentCount: 0,
      comments: []
    };

    // Attachment processing
    if (editorTypeTab === 'image' && uploadedImagePreview) {
      newPost.chartData = {
        symbol: attachSymbol.toUpperCase() || 'IDX_STOCK',
        timeframe: '1D',
        exchange: 'IDX',
        currentPrice: Number(attachPrice) || 5000,
        dataPoints: [
          { x: 'Senin', open: Number(attachPrice) - 150, close: Number(attachPrice) - 50, high: Number(attachPrice), low: Number(attachPrice) - 180, volume: 14000 },
          { x: 'Selasa', open: Number(attachPrice) - 50, close: Number(attachPrice) + 80, high: Number(attachPrice) + 120, low: Number(attachPrice) - 100, volume: 22000 },
          { x: 'Rabu', open: Number(attachPrice) + 80, close: Number(attachPrice) + 120, high: Number(attachPrice) + 200, low: Number(attachPrice) - 20, volume: 18000 },
        ],
        trendLines: []
      };
    } else if (editorTypeTab === 'file' && attachFileName) {
      newPost.fileData = {
        fileName: attachFileName,
        fileSize: '2.4 MB',
        fileType: 'PDF'
      };
    } else if (editorTypeTab === 'video' && attachVideoId) {
      const selectedVid = videos.find(v => v.id === attachVideoId);
      newPost.videoData = {
        videoId: attachVideoId,
        title: selectedVid ? selectedVid.title : 'Analisis Market Video',
        duration: selectedVid ? selectedVid.duration : '15:40'
      };
    }

    setDoc(doc(db, 'posts', newPost.id), newPost)
      .then(() => {
        setPostContent('');
        setUploadedImagePreview(null);
        showNotification('Sukses mempublikasikan pesan mirror baru!');
      })
      .catch((err) => handleFirestoreError(err, OperationType.CREATE, `posts/${newPost.id}`));
  };

  const handleDeletePost = (id: string) => {
    if (confirm('Hapus pesan mirror ini dari feed aplikasi?')) {
      deleteDoc(doc(db, 'posts', id))
        .then(() => showNotification('Pesan mirror dihapus!'))
        .catch((err) => handleFirestoreError(err, OperationType.DELETE, `posts/${id}`));
    }
  };


  // --- 2. SIGNALS FORM MANAGEMENTS ---
  const [sigSymbol, setSigSymbol] = useState('');
  const [sigCompany, setSigCompany] = useState('');
  const [sigType, setSigType] = useState<'Swing' | 'Day Trade' | 'Scalping'>('Swing');
  const [sigStatus, setSigStatus] = useState<'HOLD' | 'WATCH' | 'BUY' | 'TAKE PROFIT' | 'SELL'>('BUY');
  const [sigEntryMin, setSigEntryMin] = useState('4500');
  const [sigEntryMax, setSigEntryMax] = useState('4600');
  const [sigCurrentPrice, setSigCurrentPrice] = useState('4650');
  const [sigTarget1, setSigTarget1] = useState('4800');
  const [sigTarget2, setSigTarget2] = useState('5000');
  const [sigStopLoss, setSigStopLoss] = useState('4300');
  const [sigAnalysis, setSigAnalysis] = useState('');

  const handleAddSignal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sigSymbol || !sigCompany) {
      alert('Kode saham dan nama emiten wajib diisi!');
      return;
    }

    const newSignal: Signal = {
      id: `sig-${Date.now()}`,
      symbol: sigSymbol.toUpperCase(),
      companyName: sigCompany,
      type: sigType,
      status: sigStatus,
      author: {
        name: 'Hangky',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
        isVerified: true
      },
      time: 'Baru saja',
      entryRange: [Number(sigEntryMin), Number(sigEntryMax)],
      targets: [
        { price: Number(sigTarget1), hit: false },
        { price: Number(sigTarget2), hit: false }
      ],
      stopLoss: Number(sigStopLoss),
      currentPrice: Number(sigCurrentPrice),
      analysis: sigAnalysis,
      likes: 0,
      commentCount: 0,
      comments: []
    };

    setDoc(doc(db, 'signals', newSignal.id), newSignal)
      .then(() => {
        setSigSymbol('');
        setSigCompany('');
        setSigAnalysis('');
        showNotification('Sinyal saham baru berhasil diterbitkan harian!');
      })
      .catch((err) => handleFirestoreError(err, OperationType.CREATE, `signals/${newSignal.id}`));
  };

  const handleDeleteSignal = (id: string) => {
    if (confirm('Hapus sinyal saham ini dari daftar live?')) {
      deleteDoc(doc(db, 'signals', id))
        .then(() => showNotification('Sinyal berhasil dihapus!'))
        .catch((err) => handleFirestoreError(err, OperationType.DELETE, `signals/${id}`));
    }
  };


  // --- 3. PORTFOLIO FORM MANAGEMENTS ---
  const [portSymbol, setPortSymbol] = useState('');
  const [portCompany, setPortCompany] = useState('');
  const [portAlloc, setPortAlloc] = useState('15');
  const [portAvg, setPortAvg] = useState('4300');
  const [portTarget, setPortTarget] = useState('5200');
  const [portCurrent, setPortCurrent] = useState('4600');
  const [portStatus, setPortStatus] = useState<'INVEST' | 'SWING' | 'WAITING' | 'TAKE PROFIT'>('SWING');

  const handleAddPortfolio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!portSymbol || !portCompany) {
      alert('Kode Saham dan Nama Emiten wajib diisi!');
      return;
    }

    const newPort: PortfolioItem = {
      id: `port-${Date.now()}`,
      symbol: portSymbol.toUpperCase(),
      companyName: portCompany,
      type: 'Swing',
      status: portStatus === 'TAKE PROFIT' ? 'TAKE PROFIT' : 'AKTIF',
      entryPrice: Number(portAvg),
      currentPrice: Number(portCurrent),
      floatingPct: Number(((Number(portCurrent) - Number(portAvg)) / Number(portAvg)) * 100),
      entryDate: '15 Mei 2024',
      targets: [
        { price: Number(portTarget), hit: false }
      ],
      progress: Number(portAlloc)
    };

    setDoc(doc(db, 'portfolio', newPort.id), newPort)
      .then(() => {
        setPortSymbol('');
        setPortCompany('');
        showNotification('Portofolio model pengelola dikemas ulang!');
      })
      .catch((err) => handleFirestoreError(err, OperationType.CREATE, `portfolio/${newPort.id}`));
  };

  const handleDeletePortfolio = (id: string) => {
    if (confirm('Hapus emiten ini dari model portofolio?')) {
      deleteDoc(doc(db, 'portfolio', id))
        .then(() => showNotification('Item portofolio dihapus!'))
        .catch((err) => handleFirestoreError(err, OperationType.DELETE, `portfolio/${id}`));
    }
  };


  // --- 4. WEBINAR VIDEOS FORM MANAGEMENTS ---
  const [vidTitle, setVidTitle] = useState('');
  const [vidDesc, setVidDesc] = useState('');
  const [vidDuration, setVidDuration] = useState('1:24:10');
  const [vidCategory, setVidCategory] = useState<'Webinar' | 'Market Update' | 'Q&A' | 'Lainnya'>('Webinar');
  const [vidSource, setVidSource] = useState('https://www.w3schools.com/html/mov_bbb.mp4');

  const handleAddVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vidTitle || !vidDesc) {
      alert('Judul dan Deskripsi Video webinar wajib diisi!');
      return;
    }

    const newVid: VideoItem = {
      id: `vid-${Date.now()}`,
      title: vidTitle,
      duration: vidDuration,
      category: vidCategory,
      author: 'Hengky',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      isVerified: true,
      publishedDate: '15 Mei 2024',
      views: '128 tayangan',
      description: vidDesc,
      thumbnailUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=400&q=80',
      source: vidSource
    };

    setDoc(doc(db, 'videos', newVid.id), newVid)
      .then(() => {
        setVidTitle('');
        setVidDesc('');
        showNotification('Video Webinar Premium ditambahkan ke Vault!');
      })
      .catch((err) => handleFirestoreError(err, OperationType.CREATE, `videos/${newVid.id}`));
  };

  const handleDeleteVideo = (id: string) => {
    if (confirm('Hapus video webinar ini dari Vault?')) {
      deleteDoc(doc(db, 'videos', id))
        .then(() => showNotification('Video Webinar dihapus!'))
        .catch((err) => handleFirestoreError(err, OperationType.DELETE, `videos/${id}`));
    }
  };

  return (
    <div className="flex w-full min-h-screen relative overflow-hidden font-sans">
      
      {/* Toast Alert Notifications */}
      {successMsg && (
        <div className="fixed top-4 right-4 z-50 bg-emerald-600 border border-emerald-500 text-white p-3.5 rounded-xl shadow-2xl flex items-center gap-2 animate-fadeIn text-xs font-bold">
          <Check className="w-4 h-4 text-white font-black" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* ================= LEFT SIDEBAR PANEL (DISCORD MANAGEMENT CONTROLLER LAYOUT) ================= */}
      <aside className={`w-64 flex-shrink-0 flex flex-col justify-between border-r text-left p-5 transition-colors duration-200 select-none ${
        isDarkMode ? 'bg-[#0c101d] border-slate-800 text-[#b3c5ef]' : 'bg-white border-slate-200 text-slate-800'
      }`}>
        <div className="flex flex-col gap-5">
          {/* Header Banner */}
          <div className="flex items-center gap-2.5 pb-4 border-b dark:border-slate-850 border-slate-150-none">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-lg shadow-blue-500/10">
              RM
            </div>
            <div className="text-left select-none">
              <span className={`text-[12px] font-black tracking-wider uppercase block leading-none ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                REMORA CONTROL
              </span>
              <span className="text-[9px] text-emerald-500 font-extrabold flex items-center gap-1 mt-1 leading-none">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                SUPER ADMIN
              </span>
            </div>
          </div>

          {/* Subtabs sections listing */}
          <div className="flex flex-col gap-4 overflow-y-auto max-h-[80vh] scrollbar-none pr-1">
            
            {/* Group 1: OVERVIEW */}
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1.5 block px-3">
                DASHBOARD
              </span>
              <button
                onClick={() => setActiveAdminSubTab('dashboard')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'dashboard'
                    ? 'bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900 hover:text-slate-205' : 'text-slate-650 hover:bg-slate-50'
                }`}
              >
                <BarChart2 className="w-4 h-4" />
                <span>Dashboard Utama</span>
              </button>
            </div>

            {/* Group 2: DISCORD MESSAGES KONTEN */}
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1.5 block px-3 mt-1">
                KONTEN SERVICES
              </span>
              
              <button
                onClick={() => setActiveAdminSubTab('posts')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'posts'
                    ? 'bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900 hover:text-slate-205' : 'text-slate-650 hover:bg-slate-50'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Mirror Discord</span>
              </button>

              <button
                onClick={() => setActiveAdminSubTab('signals')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'signals'
                    ? 'bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900 hover:text-slate-205' : 'text-slate-650 hover:bg-slate-50'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Signal Hangky</span>
              </button>

              <button
                onClick={() => setActiveAdminSubTab('portfolio')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'portfolio'
                    ? 'bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900 hover:text-slate-205' : 'text-slate-650 hover:bg-slate-50'
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>Kelola Portofolio</span>
              </button>

              <button
                onClick={() => setActiveAdminSubTab('videos')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'videos'
                    ? 'bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900 hover:text-slate-205' : 'text-slate-650 hover:bg-slate-50'
                }`}
              >
                <PlaySquare className="w-4 h-4" />
                <span>Vault Video</span>
              </button>

              <button
                onClick={() => setActiveAdminSubTab('categories')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'categories'
                    ? 'bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900 hover:text-slate-250' : 'text-slate-655 hover:bg-slate-50'
                }`}
              >
                <Layers className="w-4 h-4 opacity-75" />
                <span>Kategori</span>
              </button>

              <button
                onClick={() => setActiveAdminSubTab('tags')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'tags'
                    ? 'bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900 hover:text-[#cbd5e1]' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Tags className="w-4 h-4 opacity-75" />
                <span>Tag</span>
              </button>
            </div>

            {/* Group 3: CLIENT MEMBERS LIST */}
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1.5 block px-3 mt-1">
                MEMBERS PERSISTENCE
              </span>
              <button
                onClick={() => setActiveAdminSubTab('members')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'members'
                    ? 'bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900 hover:text-[#cbd5e1]' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Members</span>
              </button>
              
              <button
                onClick={() => setActiveAdminSubTab('permissions')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'permissions'
                    ? 'bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Key className="w-4 h-4" />
                <span>Roles & Permission</span>
              </button>

              <button
                onClick={() => setActiveAdminSubTab('activities')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'activities'
                    ? 'bg-blue-600 text-white font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Activity className="w-4 h-4" />
                <span>Aktivitas Member</span>
              </button>
            </div>

            {/* Group 4: ANALYTICS BILLINGS */}
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1.5 block px-3 mt-1">
                ANALYTICS & FINANCIAL
              </span>
              <button
                onClick={() => setActiveAdminSubTab('analytics')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'analytics'
                    ? 'bg-blue-600 text-white font-net font-extrabold shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900' : 'text-[#555] hover:bg-slate-50 z-20'
                }`}
              >
                <BarChart2 className="w-4 h-4" />
                <span>Analysis</span>
              </button>
              <button
                onClick={() => setActiveAdminSubTab('subscription')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'subscription'
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Subscription</span>
              </button>
              <button
                onClick={() => setActiveAdminSubTab('revenue')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'revenue'
                    ? 'bg-blue-600 text-white shadow-md'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900' : 'bg-transparent text-slate-600'
                }`}
              >
                <Wallet className="w-4 h-4" />
                <span>Revenue</span>
              </button>
            </div>

            {/* Group 5: SYSTEM */}
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-1.5 block px-3 mt-1">
                SYSTEM MODULES
              </span>
              <button
                onClick={() => setActiveAdminSubTab('settings')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'settings'
                    ? 'bg-blue-600 text-white shadow-md'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900' : 'text-slate-600'
                }`}
              >
                <Settings className="w-4 h-4" />
                <span>Pengaturan</span>
              </button>
              <button
                onClick={() => setActiveAdminSubTab('integration')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'integration'
                    ? 'bg-blue-600 text-white shadow-md'
                    : isDarkMode ? 'text-slate-400 hover:bg-slate-900' : 'text-slate-600'
                }`}
              >
                <Link2 className="w-4 h-4" />
                <span>Integrasi Webhook</span>
              </button>
              <button
                onClick={() => setActiveAdminSubTab('logs')}
                className={`flex items-center gap-3 px-3 py-2 text-xs font-mono font-bold rounded-xl transition-all ${
                  activeAdminSubTab === 'logs'
                    ? 'bg-blue-600 text-white shadow-md'
                    : isDarkMode ? 'text-slate-405 hover:bg-slate-900' : 'text-slate-600'
                }`}
              >
                <Terminal className="w-4 h-4" />
                <span>System Logs</span>
              </button>
            </div>

          </div>
        </div>

        {/* Sidebar Footer element: EXIT / SEMBUNYIKAN */}
        <div className="flex flex-col gap-3.5 border-t dark:border-slate-850 border-slate-150 pt-4">
          <button
            onClick={onExitAdmin}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-left transition-all ${
              isDarkMode 
                ? 'bg-slate-900/40 text-[#f43f5e] hover:bg-rose-950/20' 
                : 'bg-rose-50 text-rose-650 hover:bg-rose-100 shadow-xs'
            }`}
          >
            <LogOut className="w-4.5 h-4.5 text-rose-500" />
            <span>Sembunyikan Admin</span>
          </button>
          
          <div className="flex items-center gap-2 px-1">
            <img 
              src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80" 
              alt="Admin Profile" 
              className="w-8 h-8 rounded-full border border-blue-500 object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="text-left leading-none">
              <span className={`text-[11px] font-extrabold block ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Admin Hangky</span>
              <span className="text-[9px] text-slate-500 font-medium">Owner & Moderator</span>
            </div>
          </div>
        </div>
      </aside>

      {/* ================= MAIN COLUMN DETAILS AREA ================= */}
      <main className={`flex-1 flex flex-col min-h-screen overflow-y-auto transition-colors ${
        isDarkMode ? 'bg-[#0a0f1d] text-[#cbd5e1]' : 'bg-[#f8fafc] text-slate-700'
      }`}>
        
        {/* Detail Top Header */}
        <header className={`px-8 py-4 border-b flex justify-between items-center ${
          isDarkMode ? 'border-slate-800 bg-[#070b14]' : 'border-slate-200 bg-white shadow-xs'
        }`}>
          <div className="text-left">
            <h1 className={`text-base font-black uppercase tracking-wide flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-850'}`}>
              {activeAdminSubTab === 'posts' && 'Mirror Discord (Manual)'}
              {activeAdminSubTab === 'signals' && 'Pengelola Sinyal Trading'}
              {activeAdminSubTab === 'portfolio' && 'Kelola Portofolio Model'}
              {activeAdminSubTab === 'videos' && 'Kelola Video Webinar'}
              {activeAdminSubTab === 'dashboard' && 'Dashboard Overview Ringkasan'}
              {activeAdminSubTab === 'members' && 'VIP Members Databases'}
              {activeAdminSubTab === 'permissions' && 'Akses Kontrol Jabatan'}
              {activeAdminSubTab === 'activities' && 'Sesi Log Penggunaan Anggota'}
              {!( ['posts', 'signals', 'portfolio', 'videos', 'dashboard', 'members', 'permissions', 'activities'].includes(activeAdminSubTab) ) && 'Sistem Pengaturan'}
            </h1>
            <p className="text-[10px] text-slate-500 mt-0.5 leading-none">
              Daftar aksi penulisan, modifikasi sandi, dan posting data real-time ke aplikasi.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] bg-blue-500/10 text-blue-500 border border-blue-500/20 font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wider">
              VERSI 2.4 - ONLINE
            </span>
          </div>
        </header>

        {/* Content body layout builder */}
        <div className="p-8 flex flex-col gap-6">

          {/* ================= 1. MIRROR DISCORD (MANUAL) EDITING FORM (MATCHING THE SCREENSHOT) ================= */}
          {activeAdminSubTab === 'posts' && (
            <div className="flex flex-col gap-6 animate-fadeIn">
              
              {/* Header Box Description */}
              <div className={`p-4 rounded-xl border flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-left ${
                isDarkMode ? 'bg-indigo-950/15 border-indigo-900/45 text-slate-350' : 'bg-blue-50 border-blue-200 text-slate-700'
              }`}>
                <div>
                  <h3 className="font-extrabold text-xs">Buat Mirror Baru</h3>
                  <p className="text-[10px] mt-0.5 leading-relaxed opacity-95">
                    Ambil pesan ulasan, postingan, atau chart saham paling update dari Discord untuk didistribusikan ke member aplikasi Remora.
                  </p>
                </div>
                <div className="text-[10px] font-mono tracking-wider font-extrabold text-indigo-505 dark:text-blue-400">
                  PLATFORM CONNECTED
                </div>
              </div>

              {/* Subtabs for mirroring item categories */}
              <div className="flex gap-1.5 border-b dark:border-slate-850 border-slate-200 pb-2 overflow-x-auto scrollbar-none">
                {[
                  { key: 'text', label: 'Pesan Teks' },
                  { key: 'image', label: 'Gambar / Chart' },
                  { key: 'video', label: 'Webinar Link' },
                  { key: 'file', label: 'File / PDF' }
                ].map(tab => (
                  <button
                    key={tab.key}
                    onClick={() => setEditorTypeTab(tab.key as any)}
                    className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap ${
                      editorTypeTab === tab.key
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                        : isDarkMode ? 'bg-slate-900 text-slate-400 hover:text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Grid 3-Columns: Left, Middle (Editor), Right (Attachment), plus LIVE PREVIEW */}
              <form onSubmit={handleAddPost} className="grid grid-cols-1 xl:grid-cols-12 gap-6 text-xs text-left">
                
                {/* COLUMN 1: Inputs Parameters (4/12 width) */}
                <div className="xl:col-span-4 flex flex-col gap-4">
                  
                  {/* Channel Dropdown */}
                  <div>
                    <label className="block text-slate-500 font-extrabold mb-1.5 uppercase font-sans tracking-wide text-[9px]">Pilih Channel Discord</label>
                    <select
                      value={postChannel}
                      onChange={e => setPostChannel(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-semibold ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white text-slate-900'
                      }`}
                    >
                      <option value="market-update"># market-update</option>
                      <option value="swing-entry"># swing-entry</option>
                      <option value="multi-bagger"># multi-bagger</option>
                    </select>
                  </div>

                  {/* Sender Name */}
                  <div>
                    <label className="block text-slate-500 font-extrabold mb-1.5 uppercase font-sans tracking-wide text-[9px]">Nama Pengirim</label>
                    <input
                      type="text"
                      required
                      value={postAuthorName}
                      onChange={e => setPostAuthorName(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-bold ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                      placeholder="e.g. Hangky"
                    />
                  </div>

                  {/* Scheduled timings */}
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-slate-500 font-extrabold mb-1.5 uppercase font-sans tracking-wide text-[9px]">Waktu Tanggal</label>
                      <input
                        type="text"
                        required
                        value={postDate}
                        onChange={e => setPostDate(e.target.value)}
                        className={`w-full p-2.5 rounded-lg border outline-none font-medium ${
                          isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                        }`}
                        placeholder="e.g. 16 Mei 2024"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-500 font-extrabold mb-1.5 uppercase font-sans tracking-wide text-[9px]">Pukul Jam</label>
                      <input
                        type="text"
                        required
                        value={postTime}
                        onChange={e => setPostTime(e.target.value)}
                        className={`w-full p-2.5 rounded-lg border outline-none font-medium font-mono ${
                          isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                        }`}
                        placeholder="e.g. 09:25"
                      />
                    </div>
                  </div>

                </div>

                {/* COLUMN 2: Actual Textarea Editor (5/12 width) */}
                <div className="xl:col-span-5 flex flex-col gap-4">
                  <div className="flex flex-col h-full">
                    <label className="block text-slate-500 font-extrabold mb-1.5 uppercase font-sans tracking-wide text-[9px]">
                      Isi Pesan Pembahasan / Review (Markdown)
                    </label>

                    <div className={`border rounded-xl flex flex-col h-full overflow-hidden ${
                      isDarkMode ? 'border-slate-800 bg-[#070b14]' : 'bg-white border-slate-200'
                    }`}>
                      {/* Rich toolbar mock */}
                      <div className="flex items-center gap-1.5 p-2 bg-slate-500/5 border-b dark:border-slate-850 border-slate-205">
                        <button type="button" className="p-1.5 hover:bg-slate-300/10 rounded" title="Tebal"><Bold className="w-3.5 h-3.5" /></button>
                        <button type="button" className="p-1.5 hover:bg-slate-300/10 rounded" title="Miring"><Italic className="w-3.5 h-3.5" /></button>
                        <button type="button" className="p-1.5 hover:bg-slate-300/10 rounded" title="Daftar Bulat"><List className="w-3.5 h-3.5" /></button>
                        <div className="h-4 w-[1px] bg-slate-700/60 mx-1"></div>
                        <button type="button" className="p-1.5 hover:bg-slate-300/10 rounded" title="Kutipan Khusus"><Quote className="w-3.5 h-3.5" /></button>
                      </div>

                      <textarea
                        rows={7}
                        required
                        value={postContent}
                        onChange={e => setPostContent(e.target.value)}
                        placeholder="Silahkan ketik ulasan atau copy pesan dari channel Discord asli..."
                        className={`w-full p-3.5 outline-none resize-none flex-1 text-xs leading-relaxed font-mono ${
                          isDarkMode ? 'bg-[#090d16] text-[#b3c5ef]' : 'bg-white text-slate-800'
                        }`}
                      />
                      
                      <div className="p-2 border-t dark:border-slate-850 border-slate-205 flex justify-between items-center text-[10px] text-slate-500 font-bold bg-slate-550/5">
                        <span>💡 Format Markdown didukung penuh</span>
                        <span>{postContent.length} karakter</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* COLUMN 3: Lampiran Preview & Media (3/12 width) */}
                <div className="xl:col-span-3 flex flex-col gap-4">
                  <label className="block text-slate-500 font-extrabold mb-1.5 uppercase font-sans tracking-wide text-[9px]">
                    Lampiran (Opsional)
                  </label>

                  {editorTypeTab === 'image' && (
                    <div className="flex flex-col gap-3">
                      {uploadedImagePreview ? (
                        <div className={`relative rounded-xl overflow-hidden border p-1 ${
                          isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                        }`}>
                          <img
                            src={uploadedImagePreview}
                            alt="Attachment Upload Preview"
                            className="w-full h-24 object-cover rounded-lg"
                            referrerPolicy="no-referrer"
                          />
                          <button
                            type="button"
                            onClick={() => setUploadedImagePreview(null)}
                            className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-500 transition-colors shadow-lg"
                            title="Batalkan Gambar"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div 
                          onClick={() => setUploadedImagePreview('https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80')}
                          className="border border-dashed dark:border-slate-800 border-slate-300 p-6 rounded-xl text-center cursor-pointer hover:bg-slate-500/5 transition-all flex flex-col items-center justify-center gap-2 h-24"
                        >
                          <Paperclip className="w-4 h-4 text-slate-500" />
                          <span className="text-[10px] text-slate-500 font-bold">+ Unggah Gambar Grafik</span>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-slate-550 text-[10px] uppercase font-bold mb-1 font-sans">Kode Saham</label>
                          <input
                            type="text"
                            placeholder="e.g. BBRI"
                            value={attachSymbol}
                            onChange={e => setAttachSymbol(e.target.value)}
                            className={`w-full p-2 rounded-lg border outline-none uppercase font-bold ${
                              isDarkMode ? 'bg-[#090d16] border-slate-800 text-white font-mono' : 'bg-white'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="block text-slate-550 text-[10px] uppercase font-bold mb-1 font-sans">Harga (Rp)</label>
                          <input
                            type="number"
                            placeholder="Rp 4960"
                            value={attachPrice}
                            onChange={e => setAttachPrice(e.target.value)}
                            className={`w-full p-2 rounded-lg border outline-none font-mono ${
                              isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                            }`}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {editorTypeTab === 'file' && (
                    <div className="flex flex-col gap-2">
                      <label className="block text-slate-500 text-[10px] uppercase font-bold font-sans">Nama File PDF</label>
                      <input
                        type="text"
                        placeholder="e.g. Rencana_Saham_Mei_2024.pdf"
                        value={attachFileName}
                        onChange={e => setAttachFileName(e.target.value)}
                        className={`w-full p-2.5 rounded-lg border outline-none font-semibold ${
                          isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                        }`}
                      />
                    </div>
                  )}

                  {editorTypeTab === 'video' && (
                    <div className="flex flex-col gap-2">
                      <label className="block text-slate-505 text-[10px] uppercase font-bold font-sans">Pilih Video Sesi Webinar</label>
                      <select
                        value={attachVideoId}
                        onChange={e => setAttachVideoId(e.target.value)}
                        className={`w-full p-2.5 rounded-lg border outline-none text-xs font-semibold ${
                          isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                        }`}
                      >
                        <option value="">-- Pilih Rekaman Video --</option>
                        {videos.map(v => (
                          <option key={v.id} value={v.id}>{v.title}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {editorTypeTab === 'text' && (
                    <div className="p-4 border dark:border-slate-800 border-slate-200 rounded-xl text-center flex items-center justify-center text-slate-500 h-24">
                      Tanpa lampiran media (Murni tulisan teks)
                    </div>
                  )}
                  
                </div>

                {/* BOTTOM PREFERENCE SETTINGS BAR & ACTION BUTTONS */}
                <div className={`xl:col-span-12 p-4 rounded-xl border flex flex-col md:flex-row justify-between items-center gap-4 text-xs mt-2 ${
                  isDarkMode ? 'bg-slate-900/60 border-slate-800/80' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div className="flex flex-wrap items-center gap-6 text-left w-full md:w-auto">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[#748297]">Status:</span>
                      <button
                        type="button"
                        onClick={() => setPublishStatus('draft')}
                        className={`px-3 py-1 rounded font-bold ${
                          publishStatus === 'draft'
                            ? 'bg-amber-500/20 text-amber-500 border border-amber-500/30'
                            : 'text-slate-450'
                        }`}
                      >
                        Draft
                      </button>
                      <button
                        type="button"
                        onClick={() => setPublishStatus('publish')}
                        className={`px-3 py-1 rounded font-bold ${
                          publishStatus === 'publish'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : 'text-slate-450'
                        }`}
                      >
                        Publish
                      </button>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-slate-400 hover:text-white">
                      <input
                        type="checkbox"
                        checked={pinOnTop}
                        onChange={e => setPinOnTop(e.target.checked)}
                        className="rounded border-slate-800 bg-[#090d16]"
                      />
                      <span>Sematkan di atas</span>
                    </label>

                    <label className="flex items-center gap-2 cursor-pointer font-bold select-none text-slate-400 hover:text-white">
                      <input
                        type="checkbox"
                        checked={sendPushNotification}
                        onChange={e => setSendPushNotification(e.target.checked)}
                        className="rounded border-slate-800 bg-[#090d16]"
                      />
                      <span>Kirim Notifikasi Mobile/App</span>
                    </label>
                  </div>

                  <div className="flex gap-2 w-full md:w-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setPublishStatus('draft');
                        showNotification('Draft mirror disimpan lokal!');
                      }}
                      className="flex-1 md:flex-initial px-5 py-2.5 rounded-xl border dark:border-slate-850 hover:bg-slate-300/10 text-xs font-bold transition-all text-center"
                    >
                      Simpan Draft
                    </button>

                    <button
                      type="submit"
                      className="flex-1 md:flex-initial px-6 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl animate-pulse text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/15"
                    >
                      <Send className="w-3.5 h-3.5 fill-white" />
                      <span>Publish Mirror</span>
                    </button>
                  </div>
                </div>

                {/* 1.5. DETAILED HIGH-FIDELITY DISCORD PORTAL LIVE PREVIEW */}
                <div className="xl:col-span-12 mt-4 text-left">
                  <span className="block text-slate-500 font-extrabold mb-1.5 uppercase font-sans tracking-wide text-[9px]">
                    Interactive Live Preview (Akan Tampil di Feed Member)
                  </span>
                  
                  <div className={`p-5 rounded-2xl border transition-all duration-300 max-w-2xl ${
                    isDarkMode ? 'bg-[#0f1420] border-slate-800 text-slate-300' : 'bg-white border-slate-200 shadow-lg text-slate-700'
                  }`}>
                    {/* Header: Author info */}
                    <div className="flex items-start justify-between mb-3.5">
                      <div className="flex gap-3">
                        <img
                          src={
                            postAuthorName.toLowerCase().includes('bot') 
                              ? 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=150&q=80'
                              : postAuthorName.toLowerCase().includes('whale')
                                ? 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=150&q=80'
                                : 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
                          }
                          alt="Author Avatar"
                          className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/5"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[13px] font-extrabold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                              {postAuthorName}
                            </span>
                            {postAuthorName.toLowerCase().includes('bot') && (
                              <span className="text-[8px] bg-blue-600 text-white font-black px-1 rounded uppercase">APP</span>
                            )}
                            {!postAuthorName.toLowerCase().includes('bot') && (
                              <span className="text-[8px] bg-emerald-500/20 text-emerald-500 font-black px-1 rounded uppercase">PRO</span>
                            )}
                          </div>
                          <p className="text-[9px] text-[#718096] font-medium mt-0.5">{postDate}, {postTime} • Channel #{postChannel}</p>
                        </div>
                      </div>
                      
                      {pinOnTop && (
                        <span className="text-[9px] bg-blue-500/20 text-blue-400 font-black px-2 py-0.5 rounded-full flex items-center gap-1 uppercase">
                          📌 Sematan
                        </span>
                      )}
                    </div>

                    {/* Post Content */}
                    <p className="text-xs leading-relaxed whitespace-pre-wrap font-mono mb-4 text-left font-semibold">
                      {postContent}
                    </p>

                    {/* Attached image preview inside simulation */}
                    {editorTypeTab === 'image' && uploadedImagePreview && (
                      <div className="border border-slate-800/80 rounded-xl overflow-hidden mb-1 shadow-inner h-40 bg-slate-950 flex items-center justify-center relative select-none">
                        <img 
                          src={uploadedImagePreview} 
                          alt="Stock preview" 
                          className="w-full h-full object-cover opacity-80"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent flex items-end p-3.5 text-left">
                          <div>
                            <span className="text-[9px] font-black uppercase tracking-widest text-[#00b4d8] font-mono leading-none">IDX Stock Candlestick</span>
                            <h4 className="text-sm font-black text-white font-mono leading-none tracking-wide mt-1">${attachSymbol} @ Rp {attachPrice}</h4>
                          </div>
                        </div>
                      </div>
                    )}

                    {editorTypeTab === 'file' && attachFileName && (
                      <div className="p-3.5 border dark:border-slate-800 border-slate-200 rounded-xl flex items-center justify-between bg-slate-500/5 select-none h-14">
                        <div className="flex items-center gap-2 text-left">
                          <FileText className="w-5 h-5 text-[#ff4d4d]" />
                          <div>
                            <p className="text-[11px] font-bold text-white leading-none">{attachFileName}</p>
                            <span className="text-[8px] text-slate-500">Document File • PDF • 2.4 MB</span>
                          </div>
                        </div>
                        <Check className="w-4 h-4 text-emerald-500" />
                      </div>
                    )}

                    {editorTypeTab === 'video' && attachVideoId && (
                      <div className="border rounded-xl overflow-hidden border-slate-850 h-32 relative bg-slate-950 select-none flex items-center justify-center">
                        <Play className="w-8 h-8 text-white bg-blue-600 rounded-full p-2" />
                        <span className="absolute bottom-2 right-2 text-[8px] bg-black/80 text-white font-mono px-2 py-0.5 rounded">Duration: 15:40</span>
                      </div>
                    )}
                  </div>
                </div>

              </form>

              {/* POSTS LIST SECTION BELOW */}
              <div className="border-t dark:border-slate-850 border-slate-200 pt-6 text-left">
                <h4 className={`text-xs font-black uppercase tracking-wider mb-4 ${isDarkMode ? 'text-slate-400' : 'text-slate-800'}`}>
                  Daftar Mirror Terpublikasi ({posts.length})
                </h4>
                <div className="flex flex-col gap-2.5 max-h-96 overflow-y-auto pr-1">
                  {posts.map(p => (
                    <div 
                      key={p.id} 
                      className={`p-4 rounded-xl border flex items-center justify-between gap-4 text-xs ${
                        isDarkMode ? 'bg-slate-900/40 border-slate-850' : 'bg-slate-50 border-slate-150 shadow-xs'
                      }`}
                    >
                      <div className="flex-1 text-left">
                        <div className="flex items-center gap-2 font-bold mb-1">
                          <span className={isDarkMode ? 'text-white font-extrabold' : 'text-slate-900 font-extrabold'}>
                            {p.author.name}
                          </span>
                          <span className="text-[9px] bg-blue-500/15 text-blue-400 font-mono font-extrabold px-1.5 py-0.2 rounded uppercase">
                            #{p.tags?.[0] || 'general'}
                          </span>
                          <span className="text-[9px] text-slate-500 font-medium font-mono">• {p.time}</span>
                        </div>
                        <p className={`line-clamp-2 leading-relaxed ${isDarkMode ? 'text-slate-350' : 'text-slate-600'}`}>{p.content}</p>
                      </div>
                      
                      <button
                        onClick={() => handleDeletePost(p.id)}
                        className="p-2.5 text-rose-500 hover:bg-rose-500/10 rounded-xl transition-all"
                        title="Hapus Pesan Mirror"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ================= 2. DASHBOARD TAB VIEW OVERVIEW ================= */}
          {activeAdminSubTab === 'dashboard' && (
            <div className="flex flex-col gap-6 animate-fadeIn">
              
              {/* Premium Summary Widgets Block */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {[
                  { label: 'Total VIP Members', val: '1,280' },
                  { label: 'Sinyal Aktif', val: `${signals.length} Sinyal` },
                  { label: 'Webinar Videos', val: `${videos.length} Webinars` },
                  { label: 'Omset Bulanan', val: 'Rp256.400.000' }
                ].map((item, idx) => (
                  <div key={idx} className={`p-5 rounded-2xl border text-left ${
                    isDarkMode ? 'bg-[#0f1422] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}>
                    <span className="text-[10px] text-slate-500 uppercase font-black tracking-wider block">{item.label}</span>
                    <h3 className={`text-xl font-black mt-2 leading-none ${isDarkMode ? 'text-white animate-pulse' : 'text-slate-905'}`}>{item.val}</h3>
                    <span className="text-[8px] text-emerald-500 font-extrabold block mt-2 font-mono">▲ +12.4% Bulan Ini</span>
                  </div>
                ))}

              </div>

              {/* Server performance panel charts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Panel active users graph summary */}
                <div className={`lg:col-span-8 p-6 rounded-2xl border text-left ${
                  isDarkMode ? 'bg-[#0f1422] border-[#1e293b]' : 'bg-white border-slate-200 shadow-xs'
                }`}>
                  <h4 className="font-bold text-xs uppercase tracking-wide text-blue-500">Statistik Kunjungan Member</h4>
                  <p className="text-[9px] text-[#4a5568] mt-1 mb-6">Akumulasi total tayangan page ulasan mirror Discord selama 30 hari.</p>
                  
                  {/* Decorative chart layout */}
                  <div className="h-40 flex items-end justify-between gap-1.5 select-none pt-4 font-mono text-[9px]">
                    {[
                      { x: '1 Mei', h: '35%' }, { x: '5 Mei', h: '55%' }, { x: '10 Mei', h: '45%' },
                      { x: '15 Mei', h: '88%' }, { x: '20 Mei', h: '70%' }, { x: '25 Mei', h: '95%' }
                    ].map((d, i) => (
                      <div key={i} className="flex-1 flex flex-col items-center h-full justify-end">
                        <div className="w-full bg-blue-600/20 hover:bg-blue-600/30 rounded-lg transition-all relative flex justify-center items-end" style={{ height: d.h }}>
                          <div className="w-full h-1 bg-blue-500 rounded-t-lg"></div>
                          <span className="absolute -top-6 text-[8px] font-bold text-blue-400">{d.h}</span>
                        </div>
                        <span className="text-slate-500 font-bold mt-2 truncate text-center w-full">{d.x}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sub-panel hot recommendation status */}
                <div className={`lg:col-span-4 p-6 rounded-2xl border text-left flex flex-col gap-4 ${
                  isDarkMode ? 'bg-[#0f1422] border-[#1e293b]' : 'bg-white border-slate-200'
                }`}>
                  <h4 className="font-bold text-xs uppercase tracking-wide text-yellow-500">Statistik Win Rate</h4>
                  
                  <div className="flex flex-col items-center justify-center gap-2 py-4">
                    <div className="w-24 h-24 rounded-full border-8 border-indigo-650 flex items-center justify-center border-t-blue-500 animate-spin-slow">
                      <span className="text-base font-black text-white font-mono">89.5%</span>
                    </div>
                    <span className="text-[10px] text-slate-550 block font-bold mt-2">Win Rate Sinyal Bulan Ini</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* ================= 2. SIGNALS FORM VIEW MANAGEMENTS ================= */}
          {activeAdminSubTab === 'signals' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs text-left animate-fadeIn">
              
              <form onSubmit={handleAddSignal} className={`lg:col-span-5 p-6 rounded-2xl border flex flex-col gap-3.5 ${
                isDarkMode ? 'bg-[#0f1422] border-slate-800' : 'bg-white border-slate-250'
              }`}>
                <h3 className="text-xs font-black uppercase flex items-center gap-1.5 text-blue-500">
                  <TrendingUp className="w-4 h-4 animate-pulse" /> Rilis Sinyal Saham Baru
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Kode Emitten</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. BBRI"
                      value={sigSymbol}
                      onChange={e => setSigSymbol(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-bold uppercase font-mono ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1">Nama Emiten / Perusahaan</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Bank Rakyat Ind"
                      value={sigCompany}
                      onChange={e => setSigCompany(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-semibold ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 font-bold mb-1 col-span-1">Pilih Aliran Tipe</label>
                    <select
                      value={sigType}
                      onChange={e => setSigType(e.target.value as any)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-semibold ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-[#cbd5e1]' : 'bg-white'
                      }`}
                    >
                      <option value="Swing">Swing Trading</option>
                      <option value="Day Trade">Fast Day Trade</option>
                      <option value="Scalping">Scalping Gila</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-500 font-bold mb-1 col-span-1">Rekomendasi Aksi</label>
                    <select
                      value={sigStatus}
                      onChange={e => setSigStatus(e.target.value as any)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-bold ${
                        sigStatus === 'BUY' ? 'text-emerald-500' : sigStatus === 'SELL' ? 'text-red-500' : 'text-amber-500'
                      } ${isDarkMode ? 'bg-[#090d16] border-slate-800' : 'bg-white'}`}
                    >
                      <option value="BUY">BUY ENTRY</option>
                      <option value="HOLD">HOLD TARGET</option>
                      <option value="TAKE PROFIT">TAKE PROFIT</option>
                      <option value="SELL">SELL / CUT LOSS</option>
                      <option value="WATCH">PEMANTAUAN</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-550 text-[10px] uppercase font-bold mb-1">Entry Min (Rp)</label>
                    <input
                      type="number"
                      value={sigEntryMin}
                      onChange={e => setSigEntryMin(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-mono ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-550 text-[10px] uppercase font-bold mb-1">Entry Max (Rp)</label>
                    <input
                      type="number"
                      value={sigEntryMax}
                      onChange={e => setSigEntryMax(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-mono ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-550 text-[10px] uppercase font-bold mb-1">Harga Saat Ini</label>
                    <input
                      type="number"
                      value={sigCurrentPrice}
                      onChange={e => setSigCurrentPrice(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-mono ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-555 text-[10px] uppercase font-extrabold mb-1">TP 1 (Rp)</label>
                    <input
                      type="number"
                      value={sigTarget1}
                      onChange={e => setSigTarget1(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-mono ${
                        isDarkMode ? 'bg-[#090d16] text-white border-slate-800' : 'bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 text-[10px] uppercase font-extrabold mb-1">TP 2 (Rp)</label>
                    <input
                      type="number"
                      value={sigTarget2}
                      onChange={e => setSigTarget2(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-mono ${
                        isDarkMode ? 'bg-[#090d16] text-white border-slate-800' : 'bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 text-[10px] uppercase font-extrabold mb-1">Stop Loss (Rp)</label>
                    <input
                      type="number"
                      value={sigStopLoss}
                      onChange={e => setSigStopLoss(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-mono text-rose-500 font-bold ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800' : 'bg-white'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Analisis Catatan Singkat Setup</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="e.g. Breakout bendera naik (Bull Flag pattern) disertai volume akumulasi asing tinggi..."
                    value={sigAnalysis}
                    onChange={e => setSigAnalysis(e.target.value)}
                    className={`w-full p-2.5 rounded-lg border outline-none ${
                      isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full mt-3 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/10 text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4.5 h-4.5" />
                  <span>Terbitkan Sinyal Baru</span>
                </button>
              </form>

              {/* LIST OF SIGNALS */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                <h4 className={`text-xs font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-800'}`}>
                  Sinyal Sinyal Aktif Di Aplikasi ({signals.length})
                </h4>
                <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto">
                  {signals.map(s => (
                    <div 
                      key={s.id} 
                      className={`p-4 rounded-2xl border flex items-center justify-between gap-4 text-xs ${
                        isDarkMode ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="text-left flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[13px] font-black font-mono ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                            ${s.symbol}
                          </span>
                          <span className="text-[10px] text-slate-500 font-medium truncate max-w-[120px]">{s.companyName}</span>
                          <span className={`ml-auto px-2 py-0.5 rounded text-[9px] font-black ${
                            s.status === 'BUY' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-rose-500'
                          }`}>
                            {s.status}
                          </span>
                        </div>
                        <p className="text-[10px] font-semibold text-slate-500">
                          Entry: <b className="font-mono text-slate-400">{s.entryRange}</b> | TP: <b className="font-mono text-slate-400">{s.targetPrices.join(', ')}</b> | SL: <b className="font-mono text-red-500">{s.stopLoss}</b>
                        </p>
                      </div>

                      <button
                        onClick={() => handleDeleteSignal(s.id)}
                        className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Batalkan Sinyal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ================= 3. PORTFOLIO VIEW MANAGEMENTS ================= */}
          {activeAdminSubTab === 'portfolio' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs text-left animate-fadeIn">
              
              <form onSubmit={handleAddPortfolio} className={`lg:col-span-5 p-6 rounded-2xl border flex flex-col gap-3.5 ${
                isDarkMode ? 'bg-[#0f1422] border-slate-800' : 'bg-white border-slate-250'
              }`}>
                <h3 className="text-xs font-black uppercase flex items-center gap-1.5 text-blue-500">
                  <Briefcase className="w-4 h-4" /> Tambah Emiten Portofolio
                </h3>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-505 font-bold mb-1">Kode Saham</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ASII"
                      value={portSymbol}
                      onChange={e => setPortSymbol(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-bold uppercase font-mono ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-505 font-bold mb-1">Nama Perusahaan</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Astra Int"
                      value={portCompany}
                      onChange={e => setPortCompany(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-medium ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-505 font-bold mb-1">Kategori Invest</label>
                    <select
                      value={portStatus}
                      onChange={e => setPortStatus(e.target.value as any)}
                      className={`w-full p-2.5 rounded-lg border outline-none text-xs font-bold ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-slate-400' : 'bg-white'
                      }`}
                    >
                      <option value="SWING">SWING TARGET</option>
                      <option value="INVEST">INVESTASI TAHUNAN</option>
                      <option value="WAITING">WAITING LIST SETUP</option>
                      <option value="TAKE PROFIT">TOTAL CUAN OUT</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-505 font-bold mb-1">Alokasi Modal (%)</label>
                    <input
                      type="number"
                      value={portAlloc}
                      onChange={e => setPortAlloc(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-mono ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-slate-505 text-[10px] uppercase font-bold mb-1">Harga Beli Rata-Rata</label>
                    <input
                      type="number"
                      value={portAvg}
                      onChange={e => setPortAvg(e.target.value)}
                      className={`w-full p-2 rounded-lg border outline-none font-mono ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-505 text-[10px] uppercase font-bold mb-1">Harga Target Out</label>
                    <input
                      type="number"
                      value={portTarget}
                      onChange={e => setPortTarget(e.target.value)}
                      className={`w-full p-2 rounded-lg border outline-none font-mono text-emerald-500 font-bold ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-505 text-[10px] uppercase font-bold mb-1">Harga Saat Ini</label>
                    <input
                      type="number"
                      value={portCurrent}
                      onChange={e => setPortCurrent(e.target.value)}
                      className={`w-full p-2 rounded-lg border outline-none font-mono ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full mt-3 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/10 text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4.5 h-4.5" />
                  <span>Update Model Portofolio</span>
                </button>
              </form>

              {/* LIST OF PORTFOLIOS */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                <h4 className={`text-xs font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-800'}`}>
                  Daftar Porsi Portofolio Komunitas ({portfolio.length})
                </h4>
                <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto">
                  {portfolio.map(p => {
                    const diffPct = ((p.currentPrice - p.avgPrice) / p.avgPrice) * 100;
                    return (
                      <div 
                        key={p.id} 
                        className={`p-4 rounded-2xl border flex items-center justify-between gap-4 text-xs ${
                          isDarkMode ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-205'
                        }`}
                      >
                        <div className="text-left flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className={`text-[13px] font-black font-mono ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                              ${p.symbol}
                            </span>
                            <span className="text-[10px] text-slate-500 font-medium truncate max-w-[120px]">{p.companyName}</span>
                            <span className={`ml-auto px-2 py-0.5 rounded text-[9px] font-black ${
                              diffPct >= 0 ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-50/15 text-rose-500'
                            }`}>
                              {diffPct >= 0 ? `+${diffPct.toFixed(1)}%` : `${diffPct.toFixed(1)}%`}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-505 font-bold">
                            Avg Belian: <b className="font-mono text-slate-400">{p.avgPrice}</b> | Target: <b className="font-mono text-emerald-500">{p.targetPrice}</b> | Porsi Modal: <b className="text-blue-500 font-mono">{p.allocationPct}%</b>
                          </p>
                        </div>

                        <button
                          onClick={() => handleDeletePortfolio(p.id)}
                          className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Hapus Model"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* ================= 4. VIDEOS FORM VIEW MANAGEMENTS ================= */}
          {activeAdminSubTab === 'videos' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs text-left animate-fadeIn">
              
              <form onSubmit={handleAddVideo} className={`lg:col-span-5 p-6 rounded-2xl border flex flex-col gap-3.5 ${
                isDarkMode ? 'bg-[#0f1422] border-slate-800' : 'bg-white border-slate-250'
              }`}>
                <h3 className="text-xs font-black uppercase flex items-center gap-1.5 text-blue-500">
                  <PlaySquare className="w-4.5 h-4.5" /> Upload Video Vault Baru
                </h3>

                <div>
                  <label className="block text-slate-500 font-bold mb-1">Judul Sesi Webinar</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Siasat Menghadapi Inflasi IDX"
                    value={vidTitle}
                    onChange={e => setVidTitle(e.target.value)}
                    className={`w-full p-2.5 rounded-lg border outline-none font-bold ${
                      isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-505 font-bold mb-1 col-span-1">Durasi Video</label>
                    <input
                      type="text"
                      placeholder="e.g. 1:12:45"
                      value={vidDuration}
                      onChange={e => setVidDuration(e.target.value)}
                      className={`w-full p-2.5 rounded-lg border outline-none font-mono ${
                        isDarkMode ? 'bg-[#090d16] border-slate-850 text-white' : 'bg-white'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-slate-555 font-bold mb-1 col-span-1">Kategori Konten</label>
                    <select
                      value={vidCategory}
                      onChange={e => setVidCategory(e.target.value as any)}
                      className={`w-full p-2.5 rounded-lg border outline-none text-xs ${
                        isDarkMode ? 'bg-[#090d16] border-slate-800 text-slate-350' : 'bg-white'
                      }`}
                    >
                      <option value="Webinar">Webinar</option>
                      <option value="Market Update">Market Update</option>
                      <option value="Q&A">Sesi Q&A</option>
                      <option value="Lainnya">Informasi Lain</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-505 font-bold mb-1">Sumber Link (Video URL)</label>
                  <input
                    type="text"
                    value={vidSource}
                    onChange={e => setVidSource(e.target.value)}
                    className={`w-full p-2.5 rounded-lg border outline-none font-mono ${
                      isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-slate-505 font-bold mb-1">Deskripsi Ringkasan Pembahasan</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Materi utama webinar yang dibahas..."
                    value={vidDesc}
                    onChange={e => setVidDesc(e.target.value)}
                    className={`w-full p-2.5 rounded-lg border outline-none leading-relaxed ${
                      isDarkMode ? 'bg-[#090d16] border-slate-800 text-white' : 'bg-white'
                    }`}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full mt-3 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-500/10 text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4.5 h-4.5" />
                  <span>Tambahkan Rekaman Video</span>
                </button>
              </form>

              {/* LIST OF VIDEOS */}
              <div className="lg:col-span-7 flex flex-col gap-3">
                <h4 className={`text-xs font-black uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-800'}`}>
                  Daftar Webinar Video di Vault ({videos.length})
                </h4>
                <div className="flex flex-col gap-2 max-h-[500px] overflow-y-auto">
                  {videos.map(v => (
                    <div 
                      key={v.id} 
                      className={`p-4 rounded-xl border flex items-center justify-between text-xs gap-3 ${
                        isDarkMode ? 'bg-slate-900/40 border-slate-850' : 'bg-white border-slate-200'
                      }`}
                    >
                      <div className="text-left flex-1 min-w-0">
                        <p className={`font-black uppercase truncate ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{v.title}</p>
                        <span className="text-slate-500 text-[9px] font-bold block mt-1">
                          {v.category} • {v.duration} • {v.publishedDate}
                        </span>
                      </div>

                      <button
                        onClick={() => handleDeleteVideo(v.id)}
                        className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg transition-colors"
                        title="Hapus Video"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ================= 5. PLACEHOLDERS FOR REMAINING TABS FROM DISCORD SCREENSHOT ================= */}
          {activeAdminSubTab === 'categories' && (
            <div className="p-8 border dark:border-slate-800/80 rounded-2xl flex flex-col text-left gap-4 max-w-2xl animate-fadeIn">
              <h3 className="font-extrabold text-xs text-blue-500">Kelola Kategori Server</h3>
              <p className="text-[11px] text-[#718096] leading-relaxed">
                Di sini pengelola dapat menambahkan, menonaktifkan, atau mengarsipkan cluster kategori Discord Mirror.
              </p>
              <div className="border border-slate-800 rounded-lg overflow-hidden font-mono text-[10px]">
                <div className="grid grid-cols-3 p-2 border-b border-slate-800 bg-slate-500/5 font-extrabold uppercase">
                  <span>Nama Kategori</span>
                  <span>Total Channel</span>
                  <span>Status</span>
                </div>
                {[
                  { name: 'Kabar Utama', count: '1 channel', val: 'Active' },
                  { name: 'Sinyal Pembahasan', count: '2 channel', val: 'Active' },
                ].map((c, idx) => (
                  <div key={idx} className="grid grid-cols-3 p-2 border-b border-slate-850">
                    <span className="font-bold">{c.name}</span>
                    <span>{c.count}</span>
                    <span className="text-[#39ff14] font-black">{c.val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeAdminSubTab === 'tags' && (
            <div className="p-8 border dark:border-slate-800/80 rounded-2xl flex flex-col text-left gap-4 max-w-2xl animate-fadeIn">
              <h3 className="font-extrabold text-xs text-blue-500">Kelola Daftar Hashtags</h3>
              <p className="text-[11px] text-[#718096]">
                Ubah parameter filter hashtag posts manual untuk kategori Mirror di aplikasi.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {['#market-update', '#swing-entry', '#multi-bagger', '#watchlist-weekly', '#disclaimer-notes'].map((tag, idx) => (
                  <span key={idx} className="bg-slate-850 text-slate-300 font-mono text-[11px] px-3 py-1.5 rounded-full border border-slate-800 font-bold">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {activeAdminSubTab === 'members' && (
            <div className="border dark:border-slate-800 rounded-2xl p-6 text-left animate-fadeIn">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-black uppercase text-blue-500">Databases VIP Premium Members</h3>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-bold">1,280 Registered</span>
              </div>
              <div className="overflow-x-auto border border-slate-800/80 rounded-lg font-mono text-[11px]">
                <div className="grid grid-cols-4 p-2.5 border-b border-indigo-950/20 bg-slate-500/5 font-extrabold uppercase">
                  <span>Nama Anggota</span>
                  <span>Status Berlangganan</span>
                  <span>Masa Berlaku</span>
                  <span>User ID</span>
                </div>
                {[
                  { name: 'Arifien Anas', status: 'VIP LIFETIME', exp: 'Selamanya', uid: 'REMO-8919A' },
                  { name: 'Asep Solihin', status: 'VIP PLATINUM', exp: '12 Des 2026', uid: 'REMO-2018X' },
                  { name: 'Budi Gunawan', status: 'VIP GOLD', exp: '18 Mei 2024', uid: 'REMO-3945G' },
                  { name: 'Clara Sinta', status: 'VIP BASIC', exp: '02 Jun 2024', uid: 'REMO-0198Z' }
                ].map((user, idx) => (
                  <div key={idx} className="grid grid-cols-4 p-2.5 border-b border-slate-850/60 leading-none">
                    <span className="font-extrabold text-white">{user.name}</span>
                    <span className="text-[#00b4d8] font-black">{user.status}</span>
                    <span className="text-emerald-500 font-extrabold">{user.exp}</span>
                    <span className="text-slate-500">{user.uid}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeAdminSubTab === 'permissions' && (
            <div className="border dark:border-slate-800 rounded-2xl p-6 text-left max-w-xl animate-fadeIn">
              <h3 className="text-xs font-black uppercase text-blue-500 mb-2">Akses Kontrol Jabatan (Permissions)</h3>
              <p className="text-[11px] text-[#718096] mb-4">Securitize roles and privileges for super admins, moderators, and VIP users.</p>
              
              <div className="flex flex-col gap-2 font-mono text-[11px]">
                {[
                  { role: 'Super Admin', grant: 'Semua Fitur Terbuka 100%', grantColor: 'text-[#39ff14]' },
                  { role: 'Moderator', grant: 'Mirroring Konten, Edit, Sinyal', grantColor: 'text-blue-400' },
                  { role: 'VIP Member', grant: 'Hanya View Feed, Sesi Reaction', grantColor: 'text-slate-400' }
                ].map((itm, i) => (
                  <div key={i} className="flex justify-between p-3.5 border border-slate-800 rounded-xl bg-slate-550/5">
                    <span className="font-black text-white">{itm.role}</span>
                    <span className={`${itm.grantColor} font-extrabold`}>{itm.grant}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeAdminSubTab === 'activities' && (
            <div className="border dark:border-slate-800 rounded-2xl p-6 text-left animate-fadeIn font-mono text-[11px]">
              <h3 className="text-xs font-black uppercase text-blue-500 mb-4">Sesi Log Penggunaan Anggota</h3>
              <div className="flex flex-col gap-2">
                {[
                  { log: 'User "Arifien Anas" menonton Vault Webinar: Strategi Breakout', time: '09:45' },
                  { log: 'User "Asep Solihin" memberikan reaction [🚀] ke channel #swing-entry', time: '09:20' },
                  { log: 'Anggota Baru "Dodi" membeli langganan VIP lifetime', time: 'Yesterday' }
                ].map((l, idx) => (
                  <div key={idx} className="p-2 border-b border-slate-850 flex justify-between gap-10 leading-none">
                    <span className="text-slate-350">{l.log}</span>
                    <span className="text-slate-500 font-bold">{l.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeAdminSubTab === 'analytics' && (
            <div className="border dark:border-[#1e293b] rounded-2xl p-6 text-left animate-fadeIn">
              <h3 className="text-xs font-black uppercase text-blue-500 mb-2">Platform Traffic Analytics</h3>
              <p className="text-[10px] text-slate-500 mt-0.5 leading-none">Tayangan grafik performa platform Remora harian.</p>
              <div className="flex justify-center items-center h-48 border border-dashed border-[#1e293b] mt-4 rounded-xl text-slate-500 text-xs select-none">
                Interactive traffic chart analytics modules online...
              </div>
            </div>
          )}

          {activeAdminSubTab === 'subscription' && (
            <div className="border dark:border-[#1e293b] rounded-2xl p-6 text-left animate-fadeIn">
              <h3 className="text-xs font-black uppercase text-blue-500 mb-4">Tiers Langganan</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {[
                  { tier: 'Free Tier', price: 'Rp0 / bln', feat: 'Free access only' },
                  { tier: 'VIP Premium Plat', price: 'Rp350k / bln', feat: 'Full Signals, Vault Webinar video' },
                  { tier: 'Super Admin', price: 'Free - Owner', feat: 'Full access + mirror tools control' }
                ].map((t, i) => (
                  <div key={i} className="p-4 border border-slate-800 bg-slate-900/40 rounded-xl">
                    <h4 className="font-extrabold text-white leading-none">{t.tier}</h4>
                    <span className="text-[14px] text-blue-500 font-bold mt-2 block">{t.price}</span>
                    <p className="text-[10px] text-slate-400 mt-2 leading-tight">{t.feat}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeAdminSubTab === 'revenue' && (
            <div className="border dark:border-[#1e293b] rounded-2xl p-6 text-left animate-fadeIn font-mono text-[11px]">
              <h3 className="text-xs font-black uppercase text-blue-500 mb-2">Revenue Financial Summary</h3>
              <p className="text-[10px] text-slate-500 mb-4">Kalkulasi total omset perolehan deposit model langganan VIP.</p>
              <div className="flex justify-between items-center bg-slate-500/5 p-4 rounded-xl border border-slate-850">
                <span className="font-bold text-white uppercase">Pembayaran Terverifikasi (Mei)</span>
                <span className="text-[#39ff14] text-base font-black">Rp256.400.000</span>
              </div>
            </div>
          )}

          {activeAdminSubTab === 'settings' && (
            <div className="border border-[#1e293b] rounded-2xl p-6 text-left animate-fadeIn">
              <h3 className="text-xs font-bold text-slate-400 mb-4">Pengaturan Global Platform</h3>
              <div className="flex flex-col gap-3 font-semibold text-xs text-slate-350">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" defaultChecked className="rounded bg-slate-900 border-slate-800" />
                  <span>Nyalakan System Maintenance mode</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input type="checkbox" defaultChecked className="rounded bg-slate-900 border-slate-800" />
                  <span>Kirim Auto-Sinyal ke email VIP Premium on-load</span>
                </label>
              </div>
            </div>
          )}

          {activeAdminSubTab === 'integration' && (
            <div className="border dark:border-slate-800 rounded-2xl p-6 text-left max-w-xl animate-fadeIn text-xs">
              <h3 className="text-xs font-black uppercase text-blue-500 mb-2">Integrasi Webhook Bot Discord</h3>
              <p className="text-[11px] text-[#718096] mb-4">Masukkan URL Webhook Discord untuk sinkronisasi otomatis pesan ulasan langsung dari grup original Discord Anda!</p>
              
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">Discord Webhook URL</label>
                <input
                  type="text"
                  readOnly
                  value="https://discord.com/api/webhooks/1240506070/remora-trader-mirror-secure-sync"
                  className="p-2.5 rounded-lg border border-slate-850/60 bg-slate-900/40 outline-none text-[10px] text-slate-400 font-mono font-bold select-all"
                />
                <span className="text-[9px] text-emerald-400 font-black flex items-center gap-1">■ API INTEGRATION ACTIVE (Remora Hub)</span>
              </div>
            </div>
          )}

          {activeAdminSubTab === 'logs' && (
            <div className="border dark:border-[#1e293b] bg-slate-950 rounded-2xl p-6 text-left animate-fadeIn font-mono text-[11px] text-[#39ff14]">
              <h3 className="text-xs font-black uppercase text-slate-400 mb-3 font-sans">System Real-time Console Logs</h3>
              <div className="flex flex-col gap-1 text-[10px] h-40 overflow-y-auto leading-tight">
                <p className="text-slate-500">[09:25:10] Remo Control Panel boot initialize completed...</p>
                <p className="text-[#39ff14]">[09:25:12] Established secure stream listeners on Firestore database: posts, signals, model portfolios.</p>
                <p className="text-slate-400">[09:30:15] Member "Arifien Anas" fetch model watchlist, query execution returned 205ms.</p>
                <p className="text-yellow-500">[09:35:10] Sync thread backup status checking: 100% OK.</p>
              </div>
            </div>
          )}

        </div>

      </main>

    </div>
  );
};
