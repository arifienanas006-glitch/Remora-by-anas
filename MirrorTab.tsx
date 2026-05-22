/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Post, Comment } from '../types';
import { StockChart } from './StockChart';
import { useTheme } from './ThemeContext';
import { 
  ThumbsUp, 
  MessageCircle, 
  Share2, 
  FileText, 
  Download, 
  Play, 
  ArrowDownToLine, 
  Send,
  Sparkles,
  Flame,
  ArrowUp
} from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

const EMOJI_LIST = ['👍', '🔥', '🚀', '💎', '😮', '👏', '💯', '👀'];

interface MirrorTabProps {
  posts: Post[];
  onUpdatePosts: (updatedPosts: Post[]) => void;
  onNavigateToVideo: (videoId: string) => void;
  isDarkMode: boolean;
}

export const MirrorTab: React.FC<MirrorTabProps> = ({
  posts,
  onUpdatePosts,
  onNavigateToVideo,
  isDarkMode,
}) => {
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [commentingPostId, setCommentingPostId] = useState<string | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  // Emojis reaction tracking states
  const [myReactions, setMyReactions] = useState<{ [postId: string]: string[] }>(() => {
    const saved = localStorage.getItem('remora-my-reactions-posts');
    return saved ? JSON.parse(saved) : {};
  });

  React.useEffect(() => {
    localStorage.setItem('remora-my-reactions-posts', JSON.stringify(myReactions));
  }, [myReactions]);

  const [openPickerPostId, setOpenPickerPostId] = useState<string | null>(null);

  // Available unique tags from initial data
  const tagsList = ['market-update', 'multi-bagger', 'swing-entry'];

  // Handle Likes / Upvote toggling directly in Firestore
  const handleLike = async (postId: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;
    const liked = !post.likedByUser;
    const nextLikes = liked ? post.likes + 1 : post.likes - 1;

    try {
      await updateDoc(doc(db, 'posts', postId), {
        likes: nextLikes,
        likedByUser: liked
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `posts/${postId}`);
    }
  };

  // Toggle comments expand panel
  const toggleCommentInput = (postId: string) => {
    if (commentingPostId === postId) {
      setCommentingPostId(null);
    } else {
      setCommentingPostId(postId);
      setNewCommentText('');
    }
  };

  // Submit/Add a comment directly in Firestore
  const handleAddComment = async (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const newComment: Comment = {
      id: `comment-${Date.now()}`,
      author: 'Anda (Trader)',
      content: newCommentText.trim(),
      time: 'Baru saja'
    };

    try {
      await updateDoc(doc(db, 'posts', postId), {
        comments: [...post.comments, newComment],
        commentCount: post.commentCount + 1
      });
      setNewCommentText('');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `posts/${postId}`);
    }
  };

  // Toggle Discord-style reactions in Firestore
  const handleToggleEmojiReaction = async (postId: string, emoji: string) => {
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const currentReactions = post.reactions || {};
    const postUserReactions = myReactions[postId] || [];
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
      await updateDoc(doc(db, 'posts', postId), { reactions: nextReactions });
      setMyReactions(prev => ({
        ...prev,
        [postId]: nextUserReactions
      }));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `posts/${postId}`);
    }
  };

  // Simulate downloading a watchlist PDF
  const handleDownloadFile = (postId: string, fileName: string) => {
    setDownloadingId(postId);
    setDownloadSuccess(null);
    
    setTimeout(() => {
      setDownloadingId(null);
      setDownloadSuccess(fileName);
      setTimeout(() => setDownloadSuccess(null), 4000);
    }, 1500);
  };

  const filteredPosts = activeTag 
    ? posts.filter(post => post.tags.includes(activeTag))
    : posts;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full items-start pb-12">
      {/* LEFT COLUMN: Discord channels listing (25% column span on desktop, hidden on mobile) */}
      <div className={`hidden md:flex md:col-span-4 lg:col-span-3 flex-col rounded-2xl border p-4 sticky top-6 text-left transition-all duration-200 ${
        isDarkMode ? 'bg-[#0a0f1d] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
      }`}>
        <div className="flex items-center gap-2 pb-3 mb-4 border-b dark:border-slate-800/80 border-slate-150">
          <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-white text-[11px] font-bold">
            R
          </div>
          <span className={`text-xs font-black tracking-wider uppercase ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            Remora Server
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 ml-auto animate-pulse" title="Connected to Discord Hub"></span>
        </div>

        {/* Discord Channels Category Lists */}
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-1.5 block">
              📢 Informasi Utama
            </span>
            <button
              onClick={() => setActiveTag(null)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                activeTag === null
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/15'
                  : isDarkMode
                    ? 'text-slate-400 hover:bg-slate-900 hover:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span className="font-mono text-sm leading-none opacity-80">#</span>
              <span>semua-pembahasan</span>
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500 mb-1.5 block">
              📊 Discord Mirror Feed
            </span>
            {tagsList.map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all text-left ${
                  activeTag === tag
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-600/15'
                    : isDarkMode
                      ? 'text-slate-400 hover:bg-slate-900 hover:text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="font-mono text-sm leading-none opacity-80">#</span>
                <span>{tag}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Mirrored Feed area (Taking remaining columns) */}
      <div className="col-span-1 md:col-span-8 lg:col-span-9 flex flex-col gap-4">
        {/* Mobile quick channel bar (visible on mobile only) */}
        <div className="flex md:hidden flex-col gap-1 text-left">
          <span className="text-[10px] font-extrabold text-slate-500 tracking-wider uppercase mb-1">
            Pilih Channel Mirror:
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            <button
              onClick={() => setActiveTag(null)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                activeTag === null
                  ? 'bg-blue-600 text-white shadow-sm'
                  : isDarkMode 
                    ? 'bg-slate-900 border border-slate-800 text-slate-400' 
                    : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              # semua-pembahasan
            </button>
            {tagsList.map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                  activeTag === tag
                    ? 'bg-blue-600 text-white shadow-sm'
                    : isDarkMode 
                      ? 'bg-slate-900 border border-slate-800 text-slate-400' 
                      : 'bg-white border border-slate-200 text-slate-650'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Channel Header Banner */}
        <div className={`p-4 rounded-xl border flex items-center justify-between transition-colors ${
          isDarkMode ? 'bg-slate-900/40 border-slate-800 text-white' : 'bg-white border-slate-150 shadow-xs'
        }`}>
          <div className="flex items-center gap-2 text-left">
            <span className="text-xl font-mono text-blue-500 font-extrabold">#</span>
            <div>
              <h2 className={`text-xs font-extrabold uppercase tracking-wide ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {activeTag ? activeTag : 'semua-pembahasan'}
              </h2>
              <p className="text-[9px] text-slate-500 leading-snug mt-0.5">
                {activeTag === 'market-update' ? 'Analisis sentimen IHSG, bursa global, & berita saham terpenting harian' : 
                 activeTag === 'multi-bagger' ? 'Ide investasi swing saham berpotensi keuntungan > 50% jangka menengah' :
                 activeTag === 'swing-entry' ? 'Pembahasan setup sinyal beli kilat & pola breakout presisi' :
                 'Seluruh rangkuman sinyal & pembahasan dari server Discord VIP Remora Mirror'}
              </p>
            </div>
          </div>
        </div>

        {/* Feed List Container */}
        <div className="flex flex-col gap-4">
        {filteredPosts.map(post => {
          const isRemoraBot = post.author.name === 'Remora Bot';
          const isWhaleTracker = post.author.name === 'Whale Tracker';
          
          return (
            <div
              key={post.id}
              className={`p-4 rounded-xl border transition-all duration-300 ${
                isDarkMode 
                  ? 'bg-[#0f1420] border-slate-800/80 hover:border-slate-700 text-slate-300' 
                  : 'bg-white border-slate-200/90 shadow-sm hover:shadow-md text-slate-700'
              }`}
            >
              {/* Header: Author Info */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex gap-3">
                  <img
                    src={post.author.avatar}
                    alt={post.author.name}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500/10"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className={`text-[14px] font-bold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        {post.author.name}
                      </span>
                      {post.author.isBot && (
                        <span className="text-[9px] bg-blue-600 text-white font-semibold px-1 py-0.2 rounded uppercase tracking-wider scale-95">
                          APP
                        </span>
                      )}
                      {!post.author.isBot && (
                        <span className="text-[9px] bg-emerald-500/20 text-emerald-500 font-semibold px-1 py-0.2 rounded uppercase scale-95">
                          PRO
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500">{post.time}</p>
                  </div>
                </div>
                
                {/* Visual Flair Badge */}
                {isRemoraBot && (
                  <span className="text-[10px] text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    Auto Sinyal
                  </span>
                )}
              </div>

              {/* Post Body Text */}
              <div className="mb-4">
                <p className="text-[13px] leading-relaxed whitespace-pre-wrap select-text">
                  {post.content}
                </p>
              </div>

              {/* Rich Visual Embedded elements (Charts, Videos, Documents) */}
              
              {/* 1. STOCK CHART ATTACHMENT */}
              {post.chartData && (
                <div className="mb-4 rounded-xl overflow-hidden shadow-inner">
                  <StockChart
                    symbol={post.chartData.symbol}
                    data={post.chartData.dataPoints}
                    currentPrice={post.chartData.currentPrice}
                    isDarkMode={isDarkMode}
                  />
                </div>
              )}

              {/* 2. VIDEO UPDATE PREVIEW */}
              {post.videoData && (
                <div 
                  onClick={() => onNavigateToVideo(post.videoData!.videoId)}
                  className={`group relative mb-4 rounded-xl border overflow-hidden cursor-pointer ${
                    isDarkMode 
                      ? 'bg-slate-950/80 border-slate-850' 
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="aspect-video w-full relative">
                    {/* Simulated visual video wallpaper */}
                    <img
                      src="https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=400&q=80"
                      alt={post.videoData.title}
                      className="w-full h-full object-cover brightness-40 group-hover:scale-105 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 flex flex-col justify-between p-4 bg-gradient-to-t from-slate-950/90 to-transparent">
                      <span className="self-end text-xs font-semibold bg-black/80 px-2 py-0.5 rounded text-white font-mono">
                        {post.videoData.duration}
                      </span>
                      
                      {/* Play Button Overlay */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-12 h-12 rounded-full bg-blue-600 hover:bg-blue-500 flex items-center justify-center text-white shadow-lg transition-transform duration-200 group-hover:scale-110">
                          <Play className="w-5 h-5 fill-white ml-1" />
                        </div>
                      </div>

                      <div className="text-left text-white">
                        <span className="text-[10px] text-blue-400 font-mono tracking-wider uppercase font-bold">
                          Market Update
                        </span>
                        <h4 className="text-sm font-bold truncate">{post.videoData.title}</h4>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* 3. FILE PDF DOWNLOAD ATTACHMENT */}
              {post.fileData && (
                <div className={`mb-4 p-4 rounded-xl border flex items-center justify-between ${
                  isDarkMode ? 'bg-[#090d16] border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className={`text-xs font-bold ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                        {post.fileData.fileName}
                      </h4>
                      <p className="text-[10px] text-slate-500">{post.fileData.fileSize}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownloadFile(post.id, post.fileData!.fileName)}
                    disabled={downloadingId === post.id}
                    className={`p-2.5 rounded-lg border flex items-center gap-1.5 transition-all text-xs font-semibold ${
                      downloadingId === post.id
                        ? 'opacity-50 cursor-not-allowed bg-transparent text-slate-400'
                        : isDarkMode
                          ? 'border-slate-800 text-slate-400 hover:text-white hover:bg-slate-900 bg-slate-900/50'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-100 bg-white'
                    }`}
                  >
                    {downloadingId === post.id ? (
                      <span className="flex items-center gap-1.5 font-mono text-[10px]">
                        Mengunduh...
                      </span>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Unduh PDF</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {/* Downloader Toast alert */}
              {downloadSuccess === post.fileData?.fileName && (
                <div className="mb-3 p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs rounded-lg text-center animate-pulse">
                  ✓ File <b>{post.fileData.fileName}</b> berhasil disimulasikan sebagai terunduh!
                </div>
              )}

              {/* Discord-Style Multi-Emoji Reactions */}
              <div className="flex flex-wrap items-center gap-1.5 mb-4 mt-2 select-none">
                {Object.entries(post.reactions || {}).map(([emoji, count]) => {
                  const numCount = Number(count);
                  if (numCount <= 0) return null;
                  const reactedForEmoji = (myReactions[post.id] || []).includes(emoji);
                  return (
                    <button
                      key={emoji}
                      onClick={() => handleToggleEmojiReaction(post.id, emoji)}
                      className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold transition-all border ${
                        reactedForEmoji
                          ? 'bg-blue-600/10 border-blue-500/50 text-blue-500 hover:bg-blue-600/20 active:scale-95'
                          : isDarkMode
                            ? 'bg-slate-900 border-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
                            : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
                      }`}
                    >
                      <span className="text-sm">{emoji}</span>
                      <span className="text-[10px] font-mono">{numCount}</span>
                    </button>
                  );
                })}

                {/* React trigger popover picker */}
                <div className="relative pointer-events-auto">
                  <button
                    onClick={() => setOpenPickerPostId(openPickerPostId === post.id ? null : post.id)}
                    className={`p-1 px-2.5 rounded-full text-[11px] font-bold transition-all border flex items-center gap-1 leading-none ${
                      isDarkMode
                        ? 'bg-slate-900/40 border-slate-800/60 text-slate-400 hover:text-white hover:border-slate-700'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <span>😊</span>
                    <span>+ React</span>
                  </button>

                  {openPickerPostId === post.id && (
                    <div className={`absolute bottom-full left-0 mb-2 z-50 p-1.5 rounded-xl shadow-2xl border flex items-center gap-1 backdrop-blur-md ${
                      isDarkMode ? 'bg-slate-950/95 border-slate-800 text-white' : 'bg-white/95 border-slate-250 text-slate-800'
                    }`}>
                      {EMOJI_LIST.map((em) => {
                        const reactedForEmoji = (myReactions[post.id] || []).includes(em);
                        return (
                          <button
                            key={em}
                            onClick={() => {
                              handleToggleEmojiReaction(post.id, em);
                              setOpenPickerPostId(null);
                            }}
                            className={`text-base hover:scale-130 active:scale-90 transition-transform p-1 rounded-lg ${
                              reactedForEmoji 
                                ? 'bg-blue-500/10 scale-110' 
                                : 'hover:bg-slate-500/15'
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

              {/* Footer Actions: Reaction Bar */}
              <div className="flex items-center justify-between border-t border-slate-800/10 dark:border-slate-800/40 pt-3 text-slate-500 text-xs">
                {/* 1. Likes / Thumbs up */}
                <button
                  onClick={() => handleLike(post.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-500/10 transition-colors ${
                    post.likedByUser ? 'text-blue-500 font-bold' : ''
                  }`}
                >
                  {isWhaleTracker ? (
                    <Flame className={`w-4 h-4 ${post.likedByUser ? 'fill-orange-500 text-orange-500' : ''}`} />
                  ) : (
                    <ThumbsUp className={`w-4 h-4 ${post.likedByUser ? 'fill-blue-500' : ''}`} />
                  )}
                  <span>{post.likes}</span>
                </button>

                {/* 2. Comments Count */}
                <button
                  onClick={() => toggleCommentInput(post.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-500/10 transition-colors ${
                    commentingPostId === post.id ? 'text-blue-500 font-bold' : ''
                  }`}
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{post.commentCount}</span>
                </button>

                {/* 3. Share button */}
                <button
                  onClick={() => {
                    alert(`Tautan pembahasan ${post.author.name} disalin ke papan klip!`);
                  }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-slate-500/10 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span className="hidden sm:inline">Bagikan</span>
                </button>
              </div>

              {/* Expanded Comments Panel */}
              {commentingPostId === post.id && (
                <div className={`mt-4 pt-3 border-t ${
                  isDarkMode ? 'border-slate-800' : 'border-slate-100'
                } flex flex-col gap-3`}>
                  
                  {/* Comments list display */}
                  {post.comments.length > 0 && (
                    <div className="flex flex-col gap-2.5 max-h-48 overflow-y-auto pr-1">
                      {post.comments.map(c => (
                        <div 
                          key={c.id} 
                          className={`p-2.5 rounded-lg text-xs leading-relaxed ${
                            isDarkMode ? 'bg-slate-900/60' : 'bg-slate-50'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <span className={`font-bold ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>{c.author}</span>
                            <span className="text-[9px] text-slate-500">{c.time}</span>
                          </div>
                          <p className={isDarkMode ? 'text-slate-350' : 'text-slate-650'}>{c.content}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add feedback box */}
                  <form onSubmit={(e) => handleAddComment(post.id, e)} className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Tulis ulasan Anda..."
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      className={`flex-1 px-3 py-2 text-xs rounded-lg border outline-none ${
                        isDarkMode
                          ? 'bg-[#090e18] border-slate-800 text-white focus:border-blue-500'
                          : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500'
                      }`}
                    />
                    <button
                      type="submit"
                      className="p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors flex items-center justify-center shadow-md shadow-blue-600/10"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer CTA Banner */}
      <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
        <p className="text-xs text-slate-500 font-medium">✨ Anda sudah membaca semua kabar terbaru! ✨</p>
        <button
          onClick={() => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-5 py-2.5 rounded-full flex items-center gap-2 shadow-lg shadow-blue-500/20 active:scale-95 transition-all"
        >
          <ArrowUp className="w-4 h-4" />
          <span>Kembali ke Atas</span>
        </button>
      </div>
    </div>
  </div>
  );
};
