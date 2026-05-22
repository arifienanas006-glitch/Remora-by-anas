/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Signal, PortfolioItem, Comment } from '../types';
import { 
  ThumbsUp, 
  MessageCircle, 
  Bookmark, 
  Check, 
  SlidersHorizontal,
  BookmarkCheck,
  TrendingUp,
  Percent,
  PlusCircle,
  X,
  Plus,
  Send,
  Sparkles,
  Award
} from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

const EMOJI_LIST = ['👍', '🔥', '🚀', '💎', '😮', '👏', '💯', '👀'];

interface SignalTabProps {
  signals: Signal[];
  portfolio: PortfolioItem[];
  onUpdateSignals: (updated: Signal[]) => void;
  onUpdatePortfolio: (updated: PortfolioItem[]) => void;
  isDarkMode: boolean;
}

export const SignalTab: React.FC<SignalTabProps> = ({
  signals,
  portfolio,
  onUpdateSignals,
  onUpdatePortfolio,
  isDarkMode,
}) => {
  // Navigation: 'hangky' | 'saya'
  const [subTab, setSubTab] = useState<'hangky' | 'saya'>('hangky');
  
  // Categorization Filters
  const [activeSignalFilter, setActiveSignalFilter] = useState<string>('Semua');
  const [activePortfolioFilter, setActivePortfolioFilter] = useState<string>('Semua');

  // Comment expand states
  const [commentingSignalId, setCommentingSignalId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  // Floating filter modal / settings form
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
  const [showAddSignalModal, setShowAddSignalModal] = useState(false);

  // Emojis reaction tracking states for signals
  const [myReactions, setMyReactions] = useState<{ [postId: string]: string[] }>(() => {
    const saved = localStorage.getItem('remora-my-reactions-signals');
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem('remora-my-reactions-signals', JSON.stringify(myReactions));
  }, [myReactions]);

  const [openPickerSigId, setOpenPickerSigId] = useState<string | null>(null);

  // New Signal Form State
  const [newSymbol, setNewSymbol] = useState('');
  const [newCompany, setNewCompany] = useState('');
  const [newType, setNewType] = useState<'Swing' | 'Day Trade' | 'Scalping'>('Swing');
  const [newEntryMin, setNewEntryMin] = useState(1000);
  const [newEntryMax, setNewEntryMax] = useState(1100);
  const [newTarget1, setNewTarget1] = useState(1150);
  const [newTarget2, setNewTarget2] = useState(1200);
  const [newTarget3, setNewTarget3] = useState(1300);
  const [newStopLoss, setNewStopLoss] = useState(900);
  const [newAnalysis, setNewAnalysis] = useState('');

  // 1. Live Price Fluctuation Simulation (Runs every 4 seconds)
  // Ensures floating profits dynamically change and look alive!
  useEffect(() => {
    const timer = setInterval(() => {
      // Fluctuate Signal prices
      const fluctuatedSignals = signals.map(sig => {
        // Change price up to +/- 1.5%
        const pctChange = (Math.random() * 3 - 1.5) / 100;
        const newPrice = Math.round(sig.currentPrice * (1 + pctChange));
        
        // Dynamic target evaluation
        const updatedTargets = sig.targets.map(target => ({
          ...target,
          hit: newPrice >= target.price
        }));

        let newStatus = sig.status;
        if (newPrice > sig.entryRange[1] * 1.05 && newStatus === 'WATCH') {
          newStatus = 'HOLD';
        }

        return {
          ...sig,
          currentPrice: newPrice,
          targets: updatedTargets,
          status: newStatus
        };
      });
      onUpdateSignals(fluctuatedSignals);

      // Fluctuate Portfolio item prices (Only active ones)
      const fluctuatedPortfolio = portfolio.map(item => {
        if (item.status === 'CLOSED') return item;
        const sigMatch = fluctuatedSignals.find(s => s.symbol === item.symbol);
        
        let newPrice = item.currentPrice;
        if (sigMatch) {
          newPrice = sigMatch.currentPrice;
        } else {
          const pctChange = (Math.random() * 2 - 1) / 100;
          newPrice = Math.round(item.currentPrice * (1 + pctChange));
        }

        const floatingPct = parseFloat(((newPrice - item.entryPrice) / item.entryPrice * 100).toFixed(2));
        const updatedTargets = item.targets.map(target => ({
          ...target,
          hit: newPrice >= target.price
        }));

        // Adjust arbitrary progress bar based on targets
        const totalTargets = item.targets.length;
        const hitTargets = updatedTargets.filter(t => t.hit).length;
        const progress = Math.max(15, Math.min(100, Math.round((hitTargets / totalTargets) * 100)));

        return {
          ...item,
          currentPrice: newPrice,
          floatingPct,
          targets: updatedTargets,
          progress
        };
      });
      onUpdatePortfolio(fluctuatedPortfolio);

    }, 5000);

    return () => clearInterval(timer);
  }, [signals, portfolio, onUpdateSignals, onUpdatePortfolio]);

  // Handle Likes for Signals
  const handleSignalLike = async (signalId: string) => {
    const sig = signals.find(s => s.id === signalId);
    if (!sig) return;
    const liked = !sig.likedByUser;
    const nextLikes = liked ? sig.likes + 1 : sig.likes - 1;

    try {
      await updateDoc(doc(db, 'signals', signalId), {
        likes: nextLikes,
        likedByUser: liked
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `signals/${signalId}`);
    }
  };

  // Handle Bookmarking
  const handleBookmarkToggle = async (signalId: string) => {
    const sig = signals.find(s => s.id === signalId);
    if (!sig) return;

    try {
      await updateDoc(doc(db, 'signals', signalId), {
        isBookmarked: !sig.isBookmarked
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `signals/${signalId}`);
    }
  };

  // Close position in-applet portfolio tracker
  const handleClosePosition = async (portId: string) => {
    const itemToClose = portfolio.find(p => p.id === portId);
    if (!itemToClose) return;

    if (confirm(`Apakah Anda yakin ingin menjual posisi ${itemToClose.symbol} di harga pasar saat ini Rp ${itemToClose.currentPrice.toLocaleString('id-ID')}?`)) {
      try {
        await updateDoc(doc(db, 'portfolio', portId), {
          status: 'CLOSED',
          exitPrice: itemToClose.currentPrice,
          exitDate: 'Hari ini',
          floatingPct: parseFloat(((itemToClose.currentPrice - itemToClose.entryPrice) / itemToClose.entryPrice * 100).toFixed(2))
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `portfolio/${portId}`);
      }
    }
  };

  // Expand Comments Panel for Signals
  const toggleCommenting = (sigId: string) => {
    if (commentingSignalId === sigId) {
      setCommentingSignalId(null);
    } else {
      setCommentingSignalId(sigId);
      setNewCommentText('');
    }
  };

  // Submit Comments for Signals
  const handleAddSignalComment = async (sigId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const sig = signals.find(s => s.id === sigId);
    if (!sig) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      author: 'Anda (Trader)',
      content: newCommentText.trim(),
      time: 'Baru saja'
    };

    try {
      await updateDoc(doc(db, 'signals', sigId), {
        comments: [...sig.comments, newComment],
        commentCount: sig.commentCount + 1
      });
      setNewCommentText('');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `signals/${sigId}`);
    }
  };

  // Toggle Discord-style reactions for trading signals
  const handleToggleEmojiReaction = async (sigId: string, emoji: string) => {
    const sig = signals.find(s => s.id === sigId);
    if (!sig) return;

    const currentReactions = sig.reactions || {};
    const postUserReactions = myReactions[sigId] || [];
    const hasReacted = postUserReactions.includes(emoji);

    let nextReactions = { ...currentReactions };
    let nextUserReactions = [...postUserReactions];

    if (hasReacted) {
      nextReactions[emoji] = Math.max(0, (nextReactions[emoji] || 1) - 1);
      if (nextReactions[emoji] === 0) {
        delete nextReactions[emoji];
      }
      nextUserReactions = nextUserReactions.filter(em => em !== emoji);
    } else {
      nextReactions[emoji] = (nextReactions[emoji] || 0) + 1;
      nextUserReactions.push(emoji);
    }

    try {
      await updateDoc(doc(db, 'signals', sigId), { reactions: nextReactions });
      setMyReactions(prev => ({
        ...prev,
        [sigId]: nextUserReactions
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `signals/${sigId}`);
    }
  };

  // Submit Custom User Signal
  const handleCreateSignal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSymbol || !newCompany) {
      alert('Tolong isi kode saham dan nama perusahaan!');
      return;
    }

    const currentSeedPrice = Math.round((newEntryMin + newEntryMax) / 2);

    const newSignalItem: Signal = {
      id: `custom-sig-${Date.now()}`,
      symbol: newSymbol.toUpperCase(),
      companyName: newCompany,
      type: newType,
      status: 'WATCH',
      author: {
        name: 'Sinyal Mandiri',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
        isVerified: false
      },
      time: 'Baru saja',
      entryRange: [Number(newEntryMin), Number(newEntryMax)],
      currentPrice: currentSeedPrice,
      targets: [
        { price: Number(newTarget1), hit: false },
        { price: Number(newTarget2), hit: false },
        { price: Number(newTarget3), hit: false },
      ],
      stopLoss: Number(newStopLoss),
      analysis: newAnalysis || 'Analisa personal trader.',
      likes: 0,
      commentCount: 0,
      comments: []
    };

    onUpdateSignals([newSignalItem, ...signals]);

    // Also automatically add a template tracker item in portfolio so users can watch their custom trade!
    const newPortfolioItem: PortfolioItem = {
      id: `custom-port-${Date.now()}`,
      symbol: newSymbol.toUpperCase(),
      companyName: newCompany,
      type: newType,
      status: 'AKTIF',
      entryPrice: currentSeedPrice,
      currentPrice: currentSeedPrice,
      floatingPct: 0.00,
      entryDate: 'Hari ini 09:20',
      targets: [
        { price: Number(newTarget1), hit: false },
        { price: Number(newTarget2), hit: false },
        { price: Number(newTarget3), hit: false },
      ],
      progress: 15
    };

    onUpdatePortfolio([newPortfolioItem, ...portfolio]);
    
    // Reset Form
    setNewSymbol('');
    setNewCompany('');
    setNewAnalysis('');
    setShowAddSignalModal(false);
    alert(`Sukses menambahkan ticker $${newSymbol.toUpperCase()} ke daftar Signal Hangky dan Portofolio Saya!`);
  };

  // Portfolio aggregates calculator
  const activePositions = portfolio.filter(p => p.status !== 'CLOSED').length;
  const realizedWins = portfolio.filter(p => p.status === 'CLOSED' && p.floatingPct > 0).length;
  const totalClosed = portfolio.filter(p => p.status === 'CLOSED').length;
  const winRate = totalClosed > 0 ? parseFloat(((realizedWins / totalClosed) * 100).toFixed(1)) : 66.7;

  // Average floating profit computations for active shares
  const activeItems = portfolio.filter(p => p.status !== 'CLOSED');
  const avgFloating = activeItems.length > 0 
    ? parseFloat((activeItems.reduce((acc, curr) => acc + curr.floatingPct, 0) / activeItems.length).toFixed(2))
    : 4.21;

  // Filter lists based on widgets clicks
  const filteredSignals = activeSignalFilter === 'Semua'
    ? signals
    : signals.filter(sig => sig.type === activeSignalFilter);

  const filteredPortfolio = activePortfolioFilter === 'Semua'
    ? portfolio
    : activePortfolioFilter === 'Aktif'
      ? portfolio.filter(p => p.status !== 'CLOSED')
      : portfolio.filter(p => p.status === 'CLOSED');

  return (
    <div className="flex flex-col gap-4 pb-12">
      {/* Upper sub-tab switcher */}
      <div className={`p-1 rounded-xl flex gap-1 ${isDarkMode ? 'bg-[#0b0e14]' : 'bg-slate-100'}`}>
        <button
          onClick={() => setSubTab('hangky')}
          className={`flex-1 text-center py-2.5 rounded-lg text-xs font-bold transition-all duration-300 ${
            subTab === 'hangky'
              ? isDarkMode 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10' 
                : 'bg-white text-blue-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Signal Hangky
        </button>
        <button
          onClick={() => setSubTab('saya')}
          className={`flex-1 text-center py-2.5 rounded-lg text-xs font-bold transition-all duration-300 ${
            subTab === 'saya'
              ? isDarkMode 
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10' 
                : 'bg-white text-blue-600 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          Signal Saya (Portofolio)
        </button>
      </div>

      {subTab === 'hangky' ? (
        // ================= TAG 1: SIGNAL LIST FROM MENTOR =================
        <div className="flex flex-col gap-4">
          {/* Internal Filters row */}
          <div className="flex justify-between items-center gap-2">
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
              {['Semua', 'Swing', 'Day Trade', 'Scalping'].map(tabName => (
                <button
                  key={tabName}
                  onClick={() => setActiveSignalFilter(tabName)}
                  className={`px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors font-medium border ${
                    activeSignalFilter === tabName
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : isDarkMode
                        ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {tabName}
                </button>
              ))}
            </div>

            {/* Config & Add trigger button icon */}
            <div className="flex gap-1">
              <button
                onClick={() => setShowAddSignalModal(true)}
                className={`p-1.5 rounded-lg border flex items-center justify-center transition-colors ${
                  isDarkMode 
                    ? 'border-slate-800 text-blue-400 hover:text-blue-300 hover:bg-slate-900' 
                    : 'border-slate-200 text-blue-600 hover:bg-slate-50'
                }`}
                title="Masukkan Signal Kustom"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={() => setShowFilterDrawer(true)}
                className={`p-1.5 rounded-lg border flex items-center justify-center transition-colors ${
                  isDarkMode 
                    ? 'border-slate-800 text-slate-400 hover:text-white' 
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Sinyal list cards */}
          <div className="flex flex-col gap-4">
            {filteredSignals.map(sig => {
              const isHold = sig.status === 'HOLD';
              const isWatch = sig.status === 'WATCH';
              const isTp = sig.status === 'TAKE PROFIT';

              return (
                <div
                  key={sig.id}
                  className={`p-4 rounded-xl border transition-all duration-300 flex flex-col gap-3 ${
                    isDarkMode 
                      ? 'bg-[#0f1420] border-slate-800' 
                      : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
                  }`}
                >
                  {/* Row 1: Stock symbol & action badges */}
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                          {sig.symbol}
                        </h4>
                        
                        {/* Dynamic Status badges matching design specs */}
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          isHold 
                            ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' 
                            : isWatch
                              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                              : 'bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${
                            isHold ? 'bg-emerald-500' : isWatch ? 'bg-indigo-400' : 'bg-fuchsia-400'
                          }`}></span>
                          {sig.status}
                        </span>

                        <span className={`text-[10px] px-2 py-0.5 rounded ${
                          isDarkMode ? 'bg-slate-900 text-slate-400' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {sig.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">{sig.companyName}</p>
                    </div>

                    {/* Bookmark check trigger */}
                    <button 
                      onClick={() => handleBookmarkToggle(sig.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        sig.isBookmarked 
                          ? 'text-yellow-500 bg-yellow-500/10' 
                          : 'text-slate-500 hover:text-slate-350 bg-transparent'
                      }`}
                    >
                      {sig.isBookmarked ? (
                        <BookmarkCheck className="w-4 h-4 fill-yellow-500" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* Row 2: Author profile */}
                  <div className="flex items-center gap-2 pb-2 border-b border-slate-850 dark:border-slate-800/40">
                    <img
                      src={sig.author.avatar}
                      alt={sig.author.name}
                      className="w-5 h-5 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex items-center gap-1">
                      <span className={`text-[11px] font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                        Rekomendasi {sig.author.name}
                      </span>
                      {sig.author.isVerified && (
                        <Award className="w-3.5 h-3.5 text-blue-400 fill-blue-500/20" />
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 ml-auto">{sig.time}</span>
                  </div>

                  {/* Row 3: Trading Metrics parameters */}
                  <div className="grid grid-cols-2 gap-4 py-2">
                    <div className="flex flex-col">
                      <span className="text-[11px] text-slate-500">Entry Range</span>
                      <span className="text-sm font-semibold font-mono text-emerald-500">
                        Rp {sig.entryRange[0].toLocaleString('id-ID')} – {sig.entryRange[1].toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] text-slate-500">Harga Sekarang</span>
                      <span className={`text-sm font-semibold font-mono flex items-center gap-1 ${
                        sig.currentPrice >= sig.entryRange[1] ? 'text-emerald-500 animate-pulse' : 'text-slate-400'
                      }`}>
                        Rp {sig.currentPrice.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>

                  {/* Row 4: Sells Targets list bullet checkpoints */}
                  <div className="bg-slate-900/30 dark:bg-slate-950/40 p-3 rounded-lg border border-slate-850 dark:border-slate-900/30">
                    <div className="grid grid-cols-4 gap-2 text-center text-xs">
                      {sig.targets.map((tgt, i) => (
                        <div key={i} className="flex flex-col items-center">
                          <span className="text-[9px] text-slate-500 font-medium mb-1">Target {i + 1}</span>
                          <span className={`font-mono font-medium flex items-center gap-0.5 ${
                            tgt.hit ? 'text-emerald-500 font-bold' : 'text-slate-400'
                          }`}>
                            {tgt.hit && <Check className="w-3 h-3 text-emerald-500 stroke-[3]" />}
                            {tgt.price}
                          </span>
                        </div>
                      ))}
                      
                      <div className="flex flex-col items-center">
                        <span className="text-[9px] text-slate-500 font-medium mb-1">Stop Loss</span>
                        <span className="font-mono text-red-500 font-bold">
                          {sig.stopLoss}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Row 5: Mentor Analysis review */}
                  <div>
                    <h5 className="text-[10px] text-slate-400 font-semibold mb-1">Analisa {sig.author.name}</h5>
                    <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-slate-350' : 'text-slate-700'}`}>
                      {sig.analysis}
                    </p>
                  </div>

                  {/* Discord-Style Multi-Emoji Reactions for Signals */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-2.5 select-none text-left">
                    {Object.entries(sig.reactions || {}).map(([emoji, count]) => {
                      const numCount = Number(count);
                      if (numCount <= 0) return null;
                      const reactedForEmoji = (myReactions[sig.id] || []).includes(emoji);
                      return (
                        <button
                          key={emoji}
                          onClick={() => handleToggleEmojiReaction(sig.id, emoji)}
                          className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold transition-all border ${
                            reactedForEmoji
                              ? 'bg-blue-600/10 border-blue-500/50 text-blue-500 hover:bg-blue-600/20 active:scale-95'
                              : isDarkMode
                                ? 'bg-slate-900 border-slate-800/85 text-slate-400 hover:text-white'
                                : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          <span className="text-sm">{emoji}</span>
                          <span className="text-[10px] font-mono">{numCount}</span>
                        </button>
                      );
                    })}

                    <div className="relative pointer-events-auto">
                      <button
                        onClick={() => setOpenPickerSigId(openPickerSigId === sig.id ? null : sig.id)}
                        className={`p-1 px-2.5 rounded-full text-[11px] font-bold transition-all border flex items-center gap-1 leading-none ${
                          isDarkMode
                            ? 'bg-slate-900/40 border-slate-800/60 text-slate-400 hover:text-white hover:border-slate-750'
                            : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                        }`}
                      >
                        <span>😊</span>
                        <span>+ React</span>
                      </button>

                      {openPickerSigId === sig.id && (
                        <div className={`absolute bottom-full left-0 mb-2 z-50 p-1.5 rounded-xl shadow-2xl border flex items-center gap-1 backdrop-blur-md ${
                          isDarkMode ? 'bg-slate-950/95 border-slate-800 text-white' : 'bg-white/95 border-slate-250 text-slate-800'
                        }`}>
                          {EMOJI_LIST.map((em) => {
                            const reactedForEmoji = (myReactions[sig.id] || []).includes(em);
                            return (
                              <button
                                key={em}
                                onClick={() => {
                                  handleToggleEmojiReaction(sig.id, em);
                                  setOpenPickerSigId(null);
                                }}
                                className={`text-base hover:scale-130 active:scale-90 transition-transform p-1 rounded-lg ${
                                  reactedForEmoji 
                                    ? 'bg-blue-500/10 scale-110' 
                                    : 'hover:bg-slate-550/15'
                                }`}
                                title={em}
                              >
                                {em}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Row 6: Actions comments/reaction bar in-place */}
                  <div className="flex items-center gap-4 pt-1 text-slate-400 text-xs">
                    <button
                      onClick={() => handleSignalLike(sig.id)}
                      className={`flex items-center gap-1.5 hover:text-blue-500 transition-colors ${
                        sig.likedByUser ? 'text-blue-500 font-bold' : ''
                      }`}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${sig.likedByUser ? 'fill-blue-500' : ''}`} />
                      <span>{sig.likes} Ulasan</span>
                    </button>

                    <button
                      onClick={() => toggleCommenting(sig.id)}
                      className={`flex items-center gap-1.5 hover:text-blue-500 transition-colors ${
                        commentingSignalId === sig.id ? 'text-blue-500 font-bold' : ''
                      }`}
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>{sig.commentCount} Diskusi</span>
                    </button>
                  </div>

                  {/* Diskusis Comments Drawer Panel */}
                  {commentingSignalId === sig.id && (
                    <div className="mt-2 pt-2 border-t border-slate-800/40 flex flex-col gap-2 bg-slate-900/10 p-2 rounded">
                      {sig.comments.length > 0 && (
                        <div className="flex flex-col gap-2 max-h-32 overflow-y-auto">
                          {sig.comments.map(sc => (
                            <div key={sc.id} className="text-xs">
                              <span className="font-bold text-blue-400 mr-1">{sc.author}:</span>
                              <span className="text-slate-300">{sc.content}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <form onSubmit={(e) => handleAddSignalComment(sig.id, e)} className="flex items-center gap-1.5 mt-1">
                        <input
                          type="text"
                          placeholder="Kirim opini Anda..."
                          value={newCommentText}
                          onChange={(e) => setNewCommentText(e.target.value)}
                          className={`flex-1 px-2.5 py-1.5 text-xs rounded border outline-none ${
                            isDarkMode
                              ? 'bg-slate-950 border-slate-850 text-white focus:border-blue-500'
                              : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500'
                          }`}
                        />
                        <button type="submit" className="p-1.5 bg-blue-600 text-white rounded">
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        </div>
      ) : (
        // ================= TAG 2: SIGNAL SAYA (PORTFOLIO TRACKER) =================
        <div className="flex flex-col gap-4">
          
          {/* Ringkasan Portofolio Saya Header Card widgets */}
          <div className={`p-4 rounded-xl border flex flex-col gap-3 ${
            isDarkMode 
              ? 'bg-gradient-to-r from-slate-900 to-slate-950 border-slate-800' 
              : 'bg-slate-50 border-slate-200'
          }`}>
            <div className="flex justify-between items-center">
              <h4 className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Ringkasan Portofolio Saya
              </h4>
              <span className="text-[10px] text-emerald-500 flex items-center gap-0.5 bg-emerald-500/10 px-1.5 py-0.5 rounded font-mono">
                <Sparkles className="w-3 h-3" /> Live
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2 text-left">
              <div className="flex flex-col">
                <span className="text-[9px] text-slate-500 font-medium">Total Sinyal</span>
                <span className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                  {portfolio.length}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-slate-500 font-medium">Posisi Aktif</span>
                <span className="text-sm font-bold text-blue-400">
                  {activePositions}
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-slate-500 font-medium">Win Rate</span>
                <span className="text-sm font-bold text-emerald-400 font-mono">
                  {winRate}%
                </span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-slate-500 font-medium">Floating P&L</span>
                <span className={`text-sm font-bold font-mono ${avgFloating >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {avgFloating >= 0 ? '+' : ''}{avgFloating}%
                </span>
              </div>
            </div>
          </div>

          {/* Sub-Filters inside portfolio */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
            {['Semua', 'Aktif', 'Closed'].map(tabName => (
              <button
                key={tabName}
                onClick={() => setActivePortfolioFilter(tabName)}
                className={`px-3 py-1 bg-transparent rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activePortfolioFilter === tabName
                    ? 'text-blue-500 font-bold bg-blue-500/10 border border-blue-500/20'
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {tabName}
              </button>
            ))}
          </div>

          {/* Portfolio positions list */}
          <div className="flex flex-col gap-4">
            {filteredPortfolio.map(item => {
              const isClosed = item.status === 'CLOSED';
              const isGain = item.floatingPct >= 0;

              return (
                <div
                  key={item.id}
                  className={`p-4 rounded-xl border flex flex-col gap-3 transition-colors ${
                    isDarkMode 
                      ? 'bg-[#0f1420] border-slate-800' 
                      : 'bg-white border-slate-200'
                  }`}
                >
                  {/* Top line: Symbol, Gain/Loss Pill */}
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[15px] font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                          {item.symbol}
                        </span>
                        
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded font-mono ${
                          isClosed 
                            ? 'bg-slate-800 text-slate-400' 
                            : 'bg-emerald-500/10 text-emerald-400'
                        }`}>
                          {item.status}
                        </span>

                        <span className="text-[9px] text-slate-500">
                          {item.type}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500">{item.companyName}</p>
                    </div>

                    {/* Gain ratio */}
                    <div className="text-right">
                      <span className={`text-base font-bold font-mono ${
                        isGain ? 'text-emerald-500' : 'text-red-500'
                      }`}>
                        {isGain ? '+' : ''}{item.floatingPct}%
                      </span>
                      <p className="text-[8px] uppercase tracking-wider text-slate-500">
                        {isClosed ? 'REALIZED' : 'FLOATING'}
                      </p>
                    </div>
                  </div>

                  {/* Row 2: Values grids */}
                  <div className="grid grid-cols-3 gap-2 py-1 text-xs">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500">Entry Price</span>
                      <span className={`font-mono font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>
                        Rp {item.entryPrice.toLocaleString('id-ID')}
                      </span>
                    </div>

                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500">
                        {isClosed ? 'Exit Price' : 'Harga Sekarang'}
                      </span>
                      <span className="font-semibold font-mono text-slate-300">
                        Rp {(isClosed ? item.exitPrice! : item.currentPrice).toLocaleString('id-ID')}
                      </span>
                    </div>

                    <div className="flex flex-col">
                      <span className="text-[10px] text-slate-500">Tanggal Entry</span>
                      <span className={`font-semibold truncate ${isDarkMode ? 'text-slate-400' : 'text-slate-700'}`}>
                        {item.entryDate}
                      </span>
                    </div>
                  </div>

                  {/* Target checks bullets */}
                  <div className="bg-slate-950/20 p-2.5 rounded-lg border border-slate-900/40">
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span className="text-[9px] uppercase tracking-wider">Target Realisasi</span>
                      {isClosed && (
                        <span className="text-[9px] bg-slate-800 px-1 py-0.2 rounded text-slate-400">
                          Selesai: {item.exitDate}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex gap-4 mt-1.5">
                      {item.targets.map((tgt, idx) => (
                        <div key={idx} className="flex items-center gap-1 text-[11px]">
                          <span className={`w-3 h-3 rounded-full flex items-center justify-center font-bold text-[9px] border ${
                            tgt.hit 
                              ? 'bg-emerald-500 text-white border-emerald-500' 
                              : 'border-slate-700 text-slate-500'
                          }`}>
                            {tgt.hit ? '✓' : idx + 1}
                          </span>
                          <span className={tgt.hit ? 'text-emerald-500 font-medium' : 'text-slate-500'}>
                            {tgt.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Row 3: Trading Progress Slide list bar */}
                  {!isClosed ? (
                    <div className="flex items-center gap-3 mt-1">
                      <div className="flex-1">
                        <div className="flex justify-between text-[10px] mb-1">
                          <span className="text-slate-500 font-medium">Batas Maksimal</span>
                          <span className="text-emerald-500 font-bold font-mono">{item.progress}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-emerald-500 rounded-full transition-all duration-1000"
                            style={{ width: `${item.progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Manual Trigger to closes active positions */}
                      <button
                        onClick={() => handleClosePosition(item.id)}
                        className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold rounded-lg transition-colors shadow-lg shadow-red-600/15"
                      >
                        Tutup Posisi
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-1 text-[10px] text-slate-500 font-semibold uppercase tracking-wider bg-slate-900/30 rounded border border-dashed border-slate-850">
                      🔒 Posisi Sudah Ditutup di Rp {item.exitPrice?.toLocaleString('id-ID')}
                    </div>
                  )}

                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FILTER DRAWER INFO DRAWER SIDE PANEL */}
      {showFilterDrawer && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex justify-end">
          <div className={`w-full max-w-xs h-full p-6 flex flex-col justify-between shadow-2xl ${
            isDarkMode ? 'bg-[#0f1422] text-white' : 'bg-white text-slate-800'
          }`}>
            <div>
              <div className="flex justify-between items-center mb-6">
                <h4 className="font-bold text-base flex items-center gap-1.5">
                  <SlidersHorizontal className="w-4 h-4 text-blue-500" />
                  Filter Terperinci
                </h4>
                <button onClick={() => setShowFilterDrawer(false)} className="p-1 hover:bg-slate-800/10 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-col gap-6 text-xs">
                <div>
                  <label className="block text-[11px] uppercase text-slate-500 font-bold mb-2">Model Target</label>
                  <div className="grid grid-cols-2 gap-2">
                    {['Ritel', 'Institusi', 'Bandar', 'Rekomendasi'].map(i => (
                      <button key={i} className="py-2 border border-slate-800 rounded bg-slate-950/20 hover:bg-blue-600/10 text-center">
                        {i}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase text-slate-500 font-bold mb-2">Profil Risiko</label>
                  <div className="flex flex-col gap-2">
                    {['Sangat Rendah (Dividen)', 'Moderat (Swing)', 'Agresif (Scalping/Waran)'].map(r => (
                      <label key={r} className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" defaultChecked={r.includes('Swing')} className="rounded accent-blue-600" />
                        <span>{r}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowFilterDrawer(false)}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-lg shadow-lg hover:shadow-blue-500/20"
            >
              Terapkan Filter
            </button>
          </div>
        </div>
      )}

      {/* ADD SIGNAL MODAL DIALOG */}
      {showAddSignalModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className={`w-full max-w-md max-h-[85vh] overflow-y-auto p-6 rounded-2xl border flex flex-col gap-4 shadow-2xl ${
            isDarkMode ? 'bg-[#0f1422] border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-800'
          }`}>
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/20">
              <h3 className="font-bold text-base flex items-center gap-2 text-blue-400">
                <PlusCircle className="w-5 h-5 text-blue-500" />
                Tambah Sinyal & Rencana Trading
              </h3>
              <button onClick={() => setShowAddSignalModal(false)} className="p-1.5 hover:bg-slate-500/10 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSignal} className="flex flex-col gap-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-500 font-semibold mb-1 text-[10px] uppercase">Kode Saham (e.g. BBRI)</label>
                  <input
                    type="text"
                    required
                    maxLength={5}
                    value={newSymbol}
                    placeholder="BBRI"
                    onChange={e => setNewSymbol(e.target.value)}
                    className="w-full p-2.5 rounded bg-slate-950/40 border border-slate-800 text-white outline-none focus:border-blue-500 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-semibold mb-1 text-[10px] uppercase font-sans">Nama Perusahaan</label>
                  <input
                    type="text"
                    required
                    value={newCompany}
                    placeholder="Bank Rakyat Indonesia"
                    onChange={e => setNewCompany(e.target.value)}
                    className="w-full p-2.5 rounded bg-slate-950/40 border border-slate-800 text-white outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1 text-[10px] uppercase">Gaya Trading</label>
                <div className="flex gap-2">
                  {(['Swing', 'Day Trade', 'Scalping'] as const).map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setNewType(t)}
                      className={`flex-1 py-1.5 rounded font-bold border transition-colors ${
                        newType === t 
                          ? 'bg-blue-600 border-blue-600 text-white' 
                          : 'bg-slate-950/20 border-slate-800 text-slate-400'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pb-2 border-b border-slate-800/10">
                <div>
                  <label className="block text-slate-500 font-semibold mb-1 text-[10px] uppercase font-sans">Entry Range (Min)</label>
                  <input
                    type="number"
                    required
                    value={newEntryMin}
                    onChange={e => setNewEntryMin(Number(e.target.value))}
                    className="w-full p-2 rounded bg-slate-950/40 border border-slate-800 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-semibold mb-1 text-[10px] uppercase font-sans">Entry Range (Max)</label>
                  <input
                    type="number"
                    required
                    value={newEntryMax}
                    onChange={e => setNewEntryMax(Number(e.target.value))}
                    className="w-full p-2 rounded bg-slate-950/40 border border-slate-800 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-slate-500 font-semibold mb-1 text-[10px] uppercase font-sans">Target 1</label>
                  <input
                    type="number"
                    value={newTarget1}
                    onChange={e => setNewTarget1(Number(e.target.value))}
                    className="w-full p-2 rounded bg-slate-950/40 border border-slate-800 text-white font-mono text-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-semibold mb-1 text-[10px] uppercase font-sans">Target 2</label>
                  <input
                    type="number"
                    value={newTarget2}
                    onChange={e => setNewTarget2(Number(e.target.value))}
                    className="w-full p-2 rounded bg-slate-950/40 border border-slate-800 text-white font-mono text-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 font-semibold mb-1 text-[10px] uppercase font-sans">Target 3</label>
                  <input
                    type="number"
                    value={newTarget3}
                    onChange={e => setNewTarget3(Number(e.target.value))}
                    className="w-full p-2 rounded bg-slate-950/40 border border-slate-800 text-white font-mono text-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <div>
                  <label className="block text-slate-500 font-semibold mb-1 text-[10px] uppercase font-sans text-red-500">Stop Loss</label>
                  <input
                    type="number"
                    required
                    value={newStopLoss}
                    onChange={e => setNewStopLoss(Number(e.target.value))}
                    className="w-full p-2 rounded bg-slate-950/40 border border-slate-800 text-white font-mono text-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1 text-[10px] uppercase">Analisa & Catatan Teknikal</label>
                <textarea
                  rows={2}
                  maxLength={130}
                  value={newAnalysis}
                  placeholder="Breakout di atas resistance konsolidasi..."
                  onChange={e => setNewAnalysis(e.target.value)}
                  className="w-full p-2.5 rounded bg-slate-950/40 border border-slate-800 text-white outline-none focus:border-blue-500 font-sans"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg transition-transform"
              >
                Terapkan & Simpan Sinyal
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
