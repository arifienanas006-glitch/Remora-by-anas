/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Post, Signal, PortfolioItem, VideoItem } from './types';

// Raw mock candlestick data for BBRI Chart
export const BBRI_CHART_DATA = [
  { x: 'Feb', open: 5300, close: 5100, high: 5450, low: 5050, volume: 150000 },
  { x: 'Feb-M', open: 5100, close: 4800, high: 5200, low: 4600, volume: 220000 },
  { x: 'Mar', open: 4800, close: 4600, high: 4900, low: 4400, volume: 340000 },
  { x: 'Mar-M', open: 4600, close: 4850, high: 4950, low: 4500, volume: 180000 },
  { x: 'Apr', open: 4850, close: 4450, high: 4900, low: 4350, volume: 290000 },
  { x: 'Apr-M', open: 4450, close: 4700, high: 4800, low: 4400, volume: 160000 },
  { x: 'May', open: 4700, close: 4960, high: 5200, low: 4650, volume: 410000 },
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post-1',
    author: {
      name: 'Remora Bot',
      avatar: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=150&q=80', // Beautiful tech fractal
      isBot: true,
      role: 'SYSTEM_BOT',
    },
    time: 'Today at 09:31',
    content: '$BBRI Breakout trendline! Potensi naik menuju 5.200 - 5.400. SL bawah 4.600',
    tags: ['market-update', 'swing-entry'],
    chartData: {
      symbol: 'BBRI',
      timeframe: '1D',
      exchange: 'IDX',
      dataPoints: [
        { x: 'Feb', open: 5400, close: 5100, high: 5500, low: 5000, volume: 120000 },
        { x: 'Feb 15', open: 5100, close: 4700, high: 5200, low: 4600, volume: 240000 },
        { x: 'Mar', open: 4700, close: 4500, high: 4850, low: 4400, volume: 380000 },
        { x: 'Mar 15', open: 4500, close: 4900, high: 5000, low: 4450, volume: 190000 },
        { x: 'Apr', open: 4900, close: 4400, high: 4950, low: 4300, volume: 310000 },
        { x: 'Apr 15', open: 4400, close: 4750, high: 4850, low: 4380, volume: 170000 },
        { x: 'May', open: 4750, close: 4960, high: 5250, low: 4600, volume: 450000 },
      ],
      currentPrice: 4960,
      trendLines: [
        { from: 'Feb', to: 'May', color: '#10b981' }, // green breakout support line
        { from: 'Feb 15', to: 'Apr 15', color: '#ef4444' } // red resistance trend line
      ],
    },
    likes: 29,
    commentCount: 11,
    comments: [
      { id: 'c1', author: 'Adit_Trader', content: 'Grafik mantap, siap masuk di retest!', time: '10 mins ago' },
      { id: 'c2', author: 'SinarSaham', content: 'Tadi sempat ambil di 4700 asyik sekali floating profit.', time: '5 mins ago' }
    ],
    reactions: { "👍": 5, "🔥": 8, "🚀": 3, "👀": 2 }
  },
  {
    id: 'post-2',
    author: {
      name: 'Hengky',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80', // Suited mentor
      isBot: false,
      role: 'TRADING_HEAD',
    },
    time: 'Today at 10:01',
    content: 'Market sedang menguat. Perbankan memimpin sektor.',
    tags: ['market-update'],
    likes: 18,
    commentCount: 6,
    comments: [
      { id: 'c3', author: 'Rian_P', content: 'Apakah BMRI masih oke dikejar Ko?', time: '30 mins ago' },
      { id: 'c4', author: 'Hengky', content: 'BMRI masih oke untuk swing, cari area support dinamis.', time: '20 mins ago' }
    ],
    reactions: { "👍": 6, "🔥": 4 }
  },
  {
    id: 'post-3',
    author: {
      name: 'Whale Tracker',
      avatar: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=150&q=80', // Whale blue profile
      isBot: true,
      role: 'WHALE_BOT',
    },
    time: 'Today at 10:15',
    content: 'Asing net buy hari ini +512M\nTop buy: BBRI, TLKM, ASII, BMRI',
    tags: ['market-update', 'multi-bagger'],
    likes: 14,
    commentCount: 3,
    comments: [
      { id: 'c5', author: 'Inves_santuy', content: 'Asing mulai borong lagi, pertanda bottoming selesai.', time: '1 hour ago' }
    ],
    reactions: { "🔥": 12, "🚀": 9, "💎": 4 }
  },
  {
    id: 'post-4',
    author: {
      name: 'Naremura Team',
      avatar: 'https://images.unsplash.com/photo-1542744094-3a31f103e35f?auto=format&fit=crop&w=150&q=80', // Corporate team icon
      isBot: false,
      role: 'RESEARCH_TEAM',
    },
    time: 'Today at 10:32',
    content: 'Video update market hari ini 👇',
    tags: ['market-update'],
    videoData: {
      videoId: 'v-1', // Points to "Market Outlook Mei 2024"
      title: 'Market Update - 22 Mei 2024',
      duration: '22:18',
    },
    likes: 21,
    commentCount: 4,
    comments: [
      { id: 'c6', author: 'Gerry_S', content: 'Penjelasan yang sangat detail. Terbantu sekali!', time: '2 hours ago' }
    ],
    reactions: { "👍": 7, "👀": 3 }
  },
  {
    id: 'post-5',
    author: {
      name: 'File Bot',
      avatar: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&q=80', // PDF purple bot artwork
      isBot: true,
      role: 'FILE_SHARER',
    },
    time: 'Today at 10:45',
    content: 'Yuk download bahan watchlist mingguan!',
    tags: ['swing-entry', 'multi-bagger'],
    fileData: {
      fileName: 'Weekly Watchlist.pdf',
      fileSize: '2.4 MB',
      fileType: 'PDF',
    },
    likes: 12,
    commentCount: 2,
    comments: [
      { id: 'c7', author: 'Herman_Z', content: 'Terima kasih watchlistnya, langsung dicetak.', time: '3 hours ago' }
    ]
  }
];

export const INITIAL_SIGNALS: Signal[] = [
  {
    id: 'sig-1',
    symbol: 'BBRI',
    companyName: 'Bank Rakyat Indonesia',
    type: 'Swing',
    status: 'HOLD',
    author: {
      name: 'Hengky',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      isVerified: true
    },
    time: 'Hari ini 09:25',
    entryRange: [4680, 4740],
    currentPrice: 4960,
    targets: [
      { price: 5000, hit: true },
      { price: 5200, hit: false },
      { price: 5400, hit: false }
    ],
    stopLoss: 4460,
    analysis: 'BBRI breakout trendline, volume meningkat. Potensi melanjutkan penguatan ke area 5.400.',
    likes: 32,
    commentCount: 12,
    comments: [
      { id: 'cs-1', author: 'Ronaldo_S', content: 'Target 1 hit! Ambil sebagian profit dulu.', time: '1 hour ago' },
      { id: 'cs-2', author: 'Kartika_W', content: 'Hold kuat demi Target 3.', time: '45 mins ago' }
    ],
    reactions: { "🔥": 14, "🚀": 11, "💎": 5 }
  },
  {
    id: 'sig-2',
    symbol: 'TLKM',
    companyName: 'Telkom Indonesia',
    type: 'Swing',
    status: 'WATCH',
    author: {
      name: 'Hengky',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      isVerified: true
    },
    time: 'Kemarin 15:40',
    entryRange: [2760, 2820],
    currentPrice: 2880,
    targets: [
      { price: 2950, hit: false },
      { price: 3150, hit: false },
      { price: 3300, hit: false }
    ],
    stopLoss: 2650,
    analysis: 'TLKM jaga area support, potensi rebound. MACD positif, trend menguat.',
    likes: 18,
    commentCount: 7,
    comments: [
      { id: 'cs-3', author: 'Bayu_Eka', content: 'Sudah cicil beli di 2780 kemarin sore. Pantau terus.', time: 'Yesterday' }
    ]
  },
  {
    id: 'sig-3',
    symbol: 'ASII',
    companyName: 'Astra International',
    type: 'Day Trade',
    status: 'TAKE PROFIT',
    author: {
      name: 'Hengky',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
      isVerified: true
    },
    time: 'Kemarin 13:15',
    entryRange: [4900, 4960],
    currentPrice: 5080,
    targets: [
      { price: 5050, hit: true },
      { price: 5150, hit: false },
      { price: 5300, hit: false }
    ],
    stopLoss: 4780,
    analysis: 'ASII sudah mendekati target 1, ambil profit sebagian. Sisanya trailing stop di 4.950.',
    likes: 24,
    commentCount: 6,
    comments: [
      { id: 'cs-4', author: 'Mega_P', content: 'Terima kasih sinyalnya Ko, cuan bensin aman hari ini!', time: 'Yesterday' }
    ]
  }
];

export const INITIAL_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'port-1',
    symbol: 'BBRI',
    companyName: 'Bank Rakyat Indonesia',
    type: 'Swing',
    status: 'AKTIF',
    entryPrice: 4720,
    currentPrice: 4960,
    floatingPct: 5.08,
    entryDate: '12 Mei 2024',
    targets: [
      { price: 5000, hit: true },
      { price: 5200, hit: false },
      { price: 5400, hit: false }
    ],
    progress: 48
  },
  {
    id: 'port-2',
    symbol: 'TLKM',
    companyName: 'Telkom Indonesia',
    type: 'Swing',
    status: 'AKTIF',
    entryPrice: 2780,
    currentPrice: 2880,
    floatingPct: 3.60,
    entryDate: '14 Mei 2024',
    targets: [
      { price: 2950, hit: false },
      { price: 3150, hit: false },
      { price: 3300, hit: false }
    ],
    progress: 36
  },
  {
    id: 'port-3',
    symbol: 'UNVR',
    companyName: 'Unilever Indonesia',
    type: 'Swing',
    status: 'CLOSED',
    entryPrice: 3080,
    currentPrice: 3200,
    exitPrice: 3200,
    floatingPct: 3.90, // Realized
    entryDate: '10 Mei 2024',
    exitDate: '13 Mei 2024',
    targets: [
      { price: 3150, hit: true },
      { price: 3300, hit: false }
    ],
    progress: 100
  },
  {
    id: 'port-4',
    symbol: 'ADRO',
    companyName: 'Adaro Energy Indonesia',
    type: 'Day Trade',
    status: 'TAKE PROFIT',
    entryPrice: 2680,
    currentPrice: 2920,
    floatingPct: 8.96,
    entryDate: 'Hari ini 09:20',
    targets: [
      { price: 2800, hit: true },
      { price: 2950, hit: false },
      { price: 3100, hit: false }
    ],
    progress: 75
  }
];

export const INITIAL_VIDEOS: VideoItem[] = [
  {
    id: 'v-1',
    title: 'Market Outlook Mei 2024',
    duration: '1:28:45',
    category: 'Webinar',
    author: 'Hangky',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    publishedDate: '18 Mei 2024',
    views: '1.2K',
    source: 'Google Drive',
    thumbnailUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=600&q=80', // Rich financial analyst visual outline
    description: 'Pembahasan lengkap outlook pasar untuk bulan Mei 2024. Membahas sentimen global, sektor potensial, dan strategi trading yang bisa diterapkan oleh trader jangka menengah dan pendek.'
  },
  {
    id: 'v-2',
    title: 'Strategi Swing Trading untuk Pemula',
    duration: '1:15:30',
    category: 'Webinar',
    author: 'Hangky',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    publishedDate: '11 Mei 2024',
    views: '987',
    source: 'Google Drive',
    thumbnailUrl: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=600&q=80', // Trading screen monitor
    description: 'Pelajari dasar-dasar teknik swing trading saham untuk hasil yang optimal, analisis support-resistance, dan manajemen risiko yang ketat.'
  },
  {
    id: 'v-3',
    title: 'Live Trading Review 26 April 2024',
    duration: '2:05:12',
    category: 'Market Update',
    author: 'Hangky',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    publishedDate: '26 Apr 2024',
    views: '1.1K',
    source: 'YouTube Private',
    thumbnailUrl: 'https://images.unsplash.com/photo-1642390061910-0f0e29d16856?auto=format&fit=crop&w=600&q=80', // Live trading setup charts
    description: 'Review komprehensif saham-saham pilihan selama sesi perdagangan live. Analisa bid-offer, momentum psikologi pasar, dan timing beli/jual.'
  },
  {
    id: 'v-4',
    title: 'Q&A Session Bersama Hangky',
    duration: '1:02:18',
    category: 'Q&A',
    author: 'Hangky',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    publishedDate: '20 Apr 2024',
    views: '856',
    source: 'Google Drive',
    thumbnailUrl: 'https://images.unsplash.com/photo-1534536281715-e28d76689b4d?auto=format&fit=crop&w=600&q=80', // Webinar presentation layout
    description: 'Sesi tanya jawab interaktif dengan Anggota Komunitas Remora Mirror membahas portofolio nyangkut, psikologi hold barang, dan trading plan saham lapis dua.'
  },
  {
    id: 'v-5',
    title: 'Mindset Trader Profit Konsisten',
    duration: '54:32',
    category: 'Webinar',
    author: 'Hangky',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    publishedDate: '13 Apr 2024',
    views: '743',
    source: 'Google Drive',
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80', // Future mind layout
    description: 'Membangun disiplin psikologi, menghindari dendam berdagang (revenge trading), dan menerapkan statistik win-rate vs risk-reward ratio.'
  },
  {
    id: 'v-6',
    title: 'Analisa Sektor Perbankan Mei 2024',
    duration: '45:21',
    category: 'Market Update',
    author: 'Hangky',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    publishedDate: '9 Mei 2024',
    views: '623',
    source: 'Google Drive',
    thumbnailUrl: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=600&q=80', // Banking charts
    description: 'Analisa mendalam mengenai pergerakan arus dana asing (foreign flow) di saham-saham big banks Indonesia (BBCA, BBRI, BMRI, BBNI).'
  },
  {
    id: 'v-7',
    title: 'Rahasia Multi Bagger Saham',
    duration: '1:12:09',
    category: 'Webinar',
    author: 'Hangky',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    publishedDate: '5 Mei 2024',
    views: '1.4K',
    source: 'Google Drive',
    thumbnailUrl: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=600&q=80', // Growth money charts
    description: 'Menemukan saham undervalued yang berpotensi memberikan return di atas 100% menggunakan kombinasi analisa fundamental makro dan chart akumulasi volume.'
  },
  {
    id: 'v-8',
    title: 'Trading Plan Simple Tapi Profitable',
    duration: '58:47',
    category: 'Webinar',
    author: 'Hangky',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    isVerified: true,
    publishedDate: '28 Apr 2024',
    views: '771',
    source: 'Google Drive',
    thumbnailUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80', // Strategy planning
    description: 'Bagaimana membuat trading plan kurang dari 5 menit menggunakan garis MA (Moving Average) sederhana dan trendline breakout.'
  }
];
