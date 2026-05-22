/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { VideoItem } from '../types';
import { 
  Search, 
  SlidersHorizontal, 
  Play, 
  Pause,
  ArrowLeft, 
  Calendar, 
  Eye, 
  Clock, 
  HardDrive,
  Bookmark, 
  BookmarkCheck,
  Maximize2,
  Volume2,
  Tv,
  CheckCircle,
  Share2
} from 'lucide-react';

interface VaultTabProps {
  videos: VideoItem[];
  activeVideoId: string | null;
  onSelectVideo: (videoId: string | null) => void;
  isDarkMode: boolean;
}

export const VaultTab: React.FC<VaultTabProps> = ({
  videos,
  activeVideoId,
  onSelectVideo,
  isDarkMode,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Custom video player simulated state
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSeconds, setPlaybackSeconds] = useState(0);
  const [volume, setVolume] = useState(80);

  // Load favorites from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('remora-favs');
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const selectedVideo = videos.find(v => v.id === activeVideoId);

  // Simulated playback slider ticker
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && selectedVideo) {
      interval = setInterval(() => {
        setPlaybackSeconds(prev => {
          // parse video minutes/seconds info roughly
          const maxSecs = 1 * 60 + 28 * 60 + 45; // e.g. around 5300 secs
          if (prev >= maxSecs) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, selectedVideo]);

  // Format second ticker to HH:MM:SS
  const formatPlaybackTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    
    const fillStr = (val: number) => String(val).padStart(2, '0');
    if (hrs > 0) {
      return `${hrs}:${fillStr(mins)}:${fillStr(secs)}`;
    }
    return `${fillStr(mins)}:${fillStr(secs)}`;
  };

  // Toggle favorite
  const handleToggleFavorite = (vId: string) => {
    let nextFavs: string[];
    if (favorites.includes(vId)) {
      nextFavs = favorites.filter(id => id !== vId);
    } else {
      nextFavs = [...favorites, vId];
    }
    setFavorites(nextFavs);
    localStorage.setItem('remora-favs', JSON.stringify(nextFavs));
  };

  // Filter video lists based search and pills click
  const filteredVideos = videos.filter(v => {
    const categoryMatches = activeCategory === 'Semua' || v.category === activeCategory;
    const searchMatches = searchQuery.trim() === '' || 
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.description.toLowerCase().includes(searchQuery.toLowerCase());
    return categoryMatches && searchMatches;
  });

  const relatedVideos = videos.filter(v => v.id !== activeVideoId).slice(0, 4);

  return (
    <div className="flex flex-col gap-4">
      {selectedVideo ? (
        // ================= SPECIFIC VIEW: DETAILED VIDEO VIEW PAGE =================
        <div className="flex flex-col gap-4 animate-fadeIn pb-12">
          
          {/* Header Action bar back */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                onSelectVideo(null);
                setIsPlaying(false);
                setPlaybackSeconds(0);
              }}
              className={`p-2.5 rounded-full border transition-colors ${
                isDarkMode 
                  ? 'border-slate-800 text-slate-350 hover:bg-slate-900' 
                  : 'border-slate-200 text-slate-700 hover:bg-slate-150'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <span className="text-[10px] text-blue-500 font-bold uppercase tracking-wider">
                Kembali ke Galeri
              </span>
              <h3 className={`text-xs font-bold leading-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {selectedVideo.title}
              </h3>
            </div>
          </div>

          {/* Premium Video Stream Player layout */}
          <div className={`rounded-2xl border overflow-hidden shadow-2xl ${
            isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-slate-100 border-slate-200'
          }`}>
            <div className="w-full relative aspect-video bg-black flex items-center justify-center">
              {/* Image backdrop wallpaper when paused, otherwise custom animation */}
              {!isPlaying ? (
                <img
                  src={selectedVideo.thumbnailUrl}
                  alt={selectedVideo.title}
                  className="absolute inset-0 w-full h-full object-cover brightness-60"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-blue-950/50 to-slate-900 flex flex-col items-center justify-center">
                  <div className="relative flex items-center justify-center">
                    {/* Simulated live visual wave loop representing video playing */}
                    <div className="absolute w-24 h-24 rounded-full border border-blue-500/20 animate-ping" />
                    <div className="absolute w-16 h-16 rounded-full border border-blue-400/30 animate-pulse" />
                    <div className="w-12 h-12 bg-blue-600/20 rounded-full flex items-center justify-center">
                      <Tv className="w-5 h-5 text-blue-400" />
                    </div>
                  </div>
                  <span className="text-[10px] text-blue-400 mt-4 font-semibold tracking-widest uppercase animate-pulse">
                    MURNI PEMUTAR VIDEO STREAMING AKTIF...
                  </span>
                  <span className="text-[9px] text-slate-500 mt-1 font-mono">
                    Audio & Visual Sedang Mengudara
                  </span>
                </div>
              )}

              {/* Play / pause central overlapping controller */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="absolute w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-2xl transition-transform hover:scale-105 active:scale-95 outline-none"
              >
                {isPlaying ? (
                  <Pause className="w-6 h-6 fill-white" />
                ) : (
                  <Play className="w-6 h-6 fill-white ml-1" />
                )}
              </button>

              {/* Ticker bottom bar control labels */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/70 to-transparent p-3 flex flex-col gap-1.5">
                {/* Progress Timeline Slider bar slider is click/simulated */}
                <div className="h-1 w-full bg-slate-800 rounded-full relative cursor-pointer group">
                  <div 
                    className="absolute top-0 bottom-0 left-0 bg-blue-500 rounded-full group-hover:bg-blue-400 transition-all"
                    style={{ 
                      width: isPlaying 
                        ? `${(playbackSeconds / (1 * 3600 + 28 * 60 + 45)) * 100}%` 
                        : '0.4%' 
                    }}
                  />
                  <div 
                    className="absolute w-2.5 h-2.5 bg-white rounded-full -top-0.5 group-hover:opacity-100 opacity-0 transition-opacity"
                    style={{ 
                      left: isPlaying 
                        ? `${(playbackSeconds / (1 * 3600 + 28 * 60 + 45)) * 100}%` 
                        : '0.4%' 
                    }}
                  />
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                  <div className="flex items-center gap-3">
                    <span>{formatPlaybackTime(playbackSeconds)}</span>
                    <span className="opacity-40">/</span>
                    <span>{selectedVideo.duration}</span>
                  </div>
                  
                  {/* Speaker control */}
                  <div className="flex items-center gap-2">
                    <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                    <input 
                      type="range"
                      min={0}
                      max={100}
                      value={volume}
                      title={`Volume: ${volume}%`}
                      onChange={(e) => setVolume(Number(e.target.value))}
                      className="w-12 h-1 bg-slate-800 rounded accent-blue-500"
                    />
                    <Maximize2 className="w-3.5 h-3.5 ml-1 text-slate-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Core metadata text labels */}
          <div className="flex flex-col gap-2 p-1">
            <span className="self-start text-[10px] font-bold bg-blue-600/10 text-blue-500 border border-blue-500/20 px-2 py-0.5 rounded">
              #{selectedVideo.category}
            </span>

            <h1 className={`text-base font-bold leading-snug ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              {selectedVideo.title}
            </h1>

            {/* Author bar info */}
            <div className="flex items-center gap-2 text-xs text-slate-500 py-1 border-b border-slate-800/20 dark:border-slate-800/40">
              <img
                src={selectedVideo.avatar}
                alt={selectedVideo.author}
                className="w-6 h-6 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
              <span className={`font-bold ${isDarkMode ? 'text-slate-350' : 'text-slate-850'}`}>
                {selectedVideo.author}
              </span>
              <CheckCircle className="w-3.5 h-3.5 text-blue-400 fill-blue-500/10" />
              <span className="mx-1.5">•</span>
              <Calendar className="w-3.5 h-3.5" />
              <span>{selectedVideo.publishedDate}</span>
              <span className="mx-1.5">•</span>
              <Eye className="w-3.5 h-3.5" />
              <span>{selectedVideo.views} Ditonton</span>
            </div>

            {/* Video description */}
            <p className={`text-xs leading-relaxed py-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-700'}`}>
              {selectedVideo.description}
            </p>

            {/* Technical grid table listing */}
            <div className={`p-4 rounded-xl border mt-2 grid grid-cols-2 gap-4 ${
              isDarkMode ? 'bg-[#0f1420] border-slate-800' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center gap-2.5 text-xs text-slate-500">
                <Clock className="w-4 h-4 text-blue-400" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">Durasi</p>
                  <p className={`font-semibold font-mono ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>{selectedVideo.duration}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-slate-500">
                <Tv className="w-4 h-4 text-emerald-400" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">Kategori</p>
                  <p className={`font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>{selectedVideo.category}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-slate-500">
                <Calendar className="w-4 h-4 text-indigo-400" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">Dipublikasikan</p>
                  <p className={`font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>{selectedVideo.publishedDate}</p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-xs text-slate-500">
                <HardDrive className="w-4 h-4 text-red-400" />
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-500">Sumber Video</p>
                  <p className={`font-semibold ${isDarkMode ? 'text-slate-300' : 'text-slate-800'}`}>{selectedVideo.source}</p>
                </div>
              </div>
            </div>

            {/* Buttons call-to-actions */}
            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.01] active:scale-95 text-center"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                <span>{isPlaying ? 'Hentikan Pemutaran' : 'Tonton Video Sekarang'}</span>
              </button>

              <button
                onClick={() => handleToggleFavorite(selectedVideo.id)}
                className={`flex-1 py-3 border rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all hover:bg-slate-500/10 ${
                  favorites.includes(selectedVideo.id)
                    ? 'border-yellow-500 text-yellow-500 bg-yellow-500/5'
                    : isDarkMode 
                      ? 'border-slate-850 text-slate-400' 
                      : 'border-slate-300 text-slate-650'
                }`}
              >
                {favorites.includes(selectedVideo.id) ? (
                  <>
                    <BookmarkCheck className="w-4 h-4 fill-yellow-500" />
                    <span>Tersimpan di Favorit</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4" />
                    <span>Simpan ke Favorit</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Related / "Video Lainnya" list rendering in sidebar-like box */}
          <div className="mt-6">
            <h4 className={`text-sm font-bold mb-3 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
              Video Lainnya (Rekomendasi Hangky)
            </h4>
            
            <div className="flex flex-col gap-3">
              {relatedVideos.map(vid => (
                <div
                  key={vid.id}
                  onClick={() => {
                    onSelectVideo(vid.id);
                    setIsPlaying(false);
                    setPlaybackSeconds(0);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`p-2 rounded-xl border flex gap-3 cursor-pointer group hover:border-blue-500 transition-colors ${
                    isDarkMode 
                      ? 'bg-[#0f1420] border-slate-800/80 hover:bg-slate-900/60' 
                      : 'bg-white border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="w-24 aspect-video rounded-lg overflow-hidden relative flex-shrink-0">
                    <img 
                      src={vid.thumbnailUrl} 
                      alt={vid.title} 
                      className="w-full h-full object-cover brightness-70 group-hover:scale-105 transition-transform"
                      referrerPolicy="no-referrer"
                    />
                    <span className="absolute bottom-1 right-1 text-[9px] bg-black/80 text-white font-mono px-1 rounded">
                      {vid.duration}
                    </span>
                  </div>
                  <div className="flex-1 flex flex-col justify-center text-left">
                    <span className="text-[8px] tracking-wider uppercase font-bold text-blue-500">
                      {vid.category}
                    </span>
                    <h5 className={`text-xs font-bold leading-tight line-clamp-1 group-hover:text-blue-400 transition-colors ${
                      isDarkMode ? 'text-white' : 'text-slate-900'
                    }`}>
                      {vid.title}
                    </h5>
                    <p className="text-[9px] text-slate-500 mt-0.5">
                      {vid.author} • {vid.views} Views
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      ) : (
        // ================= GALLERY GENERAL LIST TAB VIEW =================
        <div className="flex flex-col gap-4">
          
          {/* Subheader Category chips filter rendering */}
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-1">
            {['Semua', 'Webinar', 'Market Update', 'Q&A', 'Lainnya'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  activeCategory === cat
                    ? 'bg-blue-600 text-white shadow shadow-blue-600/10'
                    : isDarkMode
                      ? 'bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search container widget */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Cari judul webinar atau ulasan..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 text-xs rounded-xl border outline-none outline-0 transition-colors ${
                  isDarkMode
                    ? 'bg-slate-900/60 border-slate-800 text-white focus:border-blue-500 focus:bg-slate-950'
                    : 'bg-white border-slate-200 text-slate-900 focus:border-blue-500'
                }`}
              />
            </div>
            <button className={`p-2.5 rounded-xl border transition-colors ${
              isDarkMode 
                ? 'border-slate-800 text-slate-400 bg-slate-900/40 hover:bg-slate-900' 
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}>
              <SlidersHorizontal className="w-4 h-4" />
            </button>
          </div>

          {/* Videos Grid list rendering matching the mockup cards layout exactly */}
          <div className="grid grid-cols-1 gap-4">
            {filteredVideos.map(vid => (
              <div
                key={vid.id}
                onClick={() => onSelectVideo(vid.id)}
                className={`p-3.5 rounded-2xl border cursor-pointer flex flex-col gap-3 group transition-all duration-300 ${
                  isDarkMode 
                    ? 'bg-[#0f1420] border-slate-805 hover:bg-slate-900/40 hover:border-slate-700' 
                    : 'bg-white border-slate-200 hover:shadow-md'
                }`}
              >
                {/* Visual Thumbnail */}
                <div className="aspect-video w-full rounded-xl overflow-hidden relative">
                  <img
                    src={vid.thumbnailUrl}
                    alt={vid.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  
                  {/* Category Pill left-top */}
                  <span className="absolute top-2 left-2 text-[8px] uppercase tracking-wider font-bold bg-blue-600 text-white px-2 py-0.5 rounded">
                    {vid.category}
                  </span>

                  {/* Play Overlay button display */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/35 transition-colors">
                    <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white ring-2 ring-white/50 group-hover:scale-110 group-hover:bg-blue-600 transition-transform">
                      <Play className="w-4 h-4 fill-white ml-0.5" />
                    </div>
                  </div>

                  {/* Duration Badge */}
                  <span className="absolute bottom-2 right-2 text-[10px] font-bold font-mono bg-black/85 text-white px-2 py-0.5 rounded">
                    {vid.duration}
                  </span>
                </div>

                {/* Video metadata titles info */}
                <div className="flex flex-col gap-1 text-left">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold font-mono">
                      Dipublikasikan: {vid.publishedDate}
                    </span>
                    {favorites.includes(vid.id) && (
                      <span className="text-[9px] text-yellow-500 bg-yellow-500/10 px-1 py-0.2 rounded font-semibold ml-auto flex items-center gap-0.5">
                        <BookmarkCheck className="w-2.5 h-2.5" /> Favorit
                      </span>
                    )}
                  </div>
                  
                  <h4 className={`text-sm font-bold leading-tight group-hover:text-blue-400 transition-all ${
                    isDarkMode ? 'text-white' : 'text-slate-900'
                  }`}>
                    {vid.title}
                  </h4>

                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mt-1">
                    <img
                      src={vid.avatar}
                      alt={vid.author}
                      className="w-4.5 h-4.5 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <span className="font-semibold">{vid.author}</span>
                    <CheckCircle className="w-3 h-3 text-blue-400 fill-blue-400/10" />
                    <span className="mx-1">•</span>
                    <span>{vid.views} x ditonton</span>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      )}
    </div>
  );
};
