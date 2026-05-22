/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Comment {
  id: string;
  author: string;
  avatar?: string;
  content: string;
  time: string;
}

export interface Post {
  id: string;
  author: {
    name: string;
    avatar: string;
    isBot: boolean;
    role: string;
  };
  time: string;
  content: string;
  tags: string[];
  chartData?: {
    symbol: string;
    timeframe: string;
    exchange: string;
    dataPoints: { x: string; open: number; close: number; high: number; low: number; volume: number }[];
    currentPrice: number;
    trendLines: { from: string; to: string; color: string }[];
  };
  videoData?: {
    videoId: string;
    title: string;
    duration: string;
  };
  fileData?: {
    fileName: string;
    fileSize: string;
    fileType: string;
  };
  likes: number;
  likedByUser?: boolean;
  commentCount: number;
  comments: Comment[];
  reactions?: { [emoji: string]: number };
}

export interface Signal {
  id: string;
  symbol: string;
  companyName: string;
  type: 'Swing' | 'Day Trade' | 'Scalping';
  status: 'HOLD' | 'WATCH' | 'BUY' | 'TAKE PROFIT' | 'SELL';
  author: {
    name: string;
    avatar: string;
    isVerified: boolean;
  };
  time: string;
  entryRange: [number, number];
  currentPrice: number;
  targets: { price: number; hit: boolean }[];
  stopLoss: number;
  analysis: string;
  likes: number;
  likedByUser?: boolean;
  commentCount: number;
  comments: Comment[];
  isBookmarked?: boolean;
  reactions?: { [emoji: string]: number };
}

export interface PortfolioItem {
  id: string;
  symbol: string;
  companyName: string;
  type: 'Swing' | 'Day Trade' | 'Scalping';
  status: 'AKTIF' | 'CLOSED' | 'TAKE PROFIT';
  entryPrice: number;
  currentPrice: number;
  exitPrice?: number;
  floatingPct: number;
  entryDate: string;
  exitDate?: string;
  targets: { price: number; hit: boolean }[];
  progress: number;
}

export interface VideoItem {
  id: string;
  title: string;
  duration: string;
  category: 'Webinar' | 'Market Update' | 'Q&A' | 'Lainnya';
  author: string;
  avatar: string;
  isVerified: boolean;
  publishedDate: string;
  views: string;
  description: string;
  videoUrl?: string; // e.g. for simulated player or source
  thumbnailUrl: string;
  source: string;
}
