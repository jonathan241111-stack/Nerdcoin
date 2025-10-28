export interface NewsSource {
  id: string;
  name: string;
  url: string;
  type: 'rss' | 'api' | 'scrape';
  category: 'major' | 'specialized' | 'social' | 'aggregator';
  updateInterval: number;
  priority: number;
  selectors?: {
    title?: string;
    description?: string;
    link?: string;
    date?: string;
    image?: string;
  };
}

export const NEWS_SOURCES: NewsSource[] = [
  // Major Crypto News Sites
  {
    id: 'coindesk',
    name: 'CoinDesk',
    url: 'https://www.coindesk.com/arc/outboundfeeds/rss/',
    type: 'rss',
    category: 'major',
    updateInterval: 60,
    priority: 10,
  },
  {
    id: 'cointelegraph',
    name: 'Cointelegraph',
    url: 'https://cointelegraph.com/rss',
    type: 'rss',
    category: 'major',
    updateInterval: 60,
    priority: 10,
  },
  {
    id: 'coinotag',
    name: 'CoinOtag',
    url: 'https://en.coinotag.com/feed/',
    type: 'rss',
    category: 'major',
    updateInterval: 60,
    priority: 9,
  },
  {
    id: 'decrypt',
    name: 'Decrypt',
    url: 'https://decrypt.co/feed',
    type: 'rss',
    category: 'major',
    updateInterval: 120,
    priority: 9,
  },
  {
    id: 'theblock',
    name: 'The Block',
    url: 'https://www.theblock.co/rss.xml',
    type: 'rss',
    category: 'major',
    updateInterval: 60,
    priority: 10,
  },
  {
    id: 'bitcoinmagazine',
    name: 'Bitcoin Magazine',
    url: 'https://bitcoinmagazine.com/.rss/full/',
    type: 'rss',
    category: 'major',
    updateInterval: 120,
    priority: 8,
  },
  {
    id: 'cryptoslate',
    name: 'CryptoSlate',
    url: 'https://cryptoslate.com/feed/',
    type: 'rss',
    category: 'major',
    updateInterval: 120,
    priority: 8,
  },
  {
    id: 'newsbtc',
    name: 'NewsBTC',
    url: 'https://www.newsbtc.com/feed/',
    type: 'rss',
    category: 'major',
    updateInterval: 120,
    priority: 7,
  },
  {
    id: 'cryptopotato',
    name: 'CryptoPotato',
    url: 'https://cryptopotato.com/feed/',
    type: 'rss',
    category: 'major',
    updateInterval: 120,
    priority: 7,
  },
  {
    id: 'cryptobriefing',
    name: 'Crypto Briefing',
    url: 'https://cryptobriefing.com/feed/',
    type: 'rss',
    category: 'major',
    updateInterval: 180,
    priority: 7,
  },

  // Specialized & Analysis
  {
    id: 'messari',
    name: 'Messari',
    url: 'https://messari.io/rss',
    type: 'rss',
    category: 'specialized',
    updateInterval: 180,
    priority: 9,
  },
  {
    id: 'glassnode',
    name: 'Glassnode Insights',
    url: 'https://insights.glassnode.com/feed/',
    type: 'rss',
    category: 'specialized',
    updateInterval: 300,
    priority: 8,
  },
  {
    id: 'delphi',
    name: 'Delphi Digital',
    url: 'https://members.delphidigital.io/feed',
    type: 'rss',
    category: 'specialized',
    updateInterval: 300,
    priority: 8,
  },

  // Aggregators
  {
    id: 'cryptocompare',
    name: 'CryptoCompare',
    url: 'https://min-api.cryptocompare.com/data/v2/news/',
    type: 'api',
    category: 'aggregator',
    updateInterval: 60,
    priority: 9,
  },
  {
    id: 'coingecko',
    name: 'CoinGecko News',
    url: 'https://www.coingecko.com/en/news',
    type: 'scrape',
    category: 'aggregator',
    updateInterval: 120,
    priority: 8,
    selectors: {
      title: 'h2.tw-text-gray-900',
      description: 'p.tw-text-gray-500',
      link: 'a.tw-flex',
      date: 'time',
    },
  },
  {
    id: 'coinmarketcap',
    name: 'CoinMarketCap News',
    url: 'https://coinmarketcap.com/headlines/news/',
    type: 'scrape',
    category: 'aggregator',
    updateInterval: 120,
    priority: 8,
  },

  // Regional & International
  {
    id: 'bitcoinnl',
    name: 'Bitcoin.nl',
    url: 'https://bitcoin.nl/feed/',
    type: 'rss',
    category: 'major',
    updateInterval: 180,
    priority: 6,
  },
  {
    id: 'btcdirect',
    name: 'BTC Direct News',
    url: 'https://btcdirect.eu/nl-nl/nieuws',
    type: 'scrape',
    category: 'major',
    updateInterval: 300,
    priority: 5,
  },

  // DeFi Specific
  {
    id: 'defiprime',
    name: 'DeFi Prime',
    url: 'https://defiprime.com/rss.xml',
    type: 'rss',
    category: 'specialized',
    updateInterval: 180,
    priority: 7,
  },
  {
    id: 'defirate',
    name: 'DeFi Rate',
    url: 'https://defirate.com/feed/',
    type: 'rss',
    category: 'specialized',
    updateInterval: 180,
    priority: 7,
  },

  // NFT & Gaming
  {
    id: 'nftplazas',
    name: 'NFT Plazas',
    url: 'https://nftplazas.com/feed/',
    type: 'rss',
    category: 'specialized',
    updateInterval: 240,
    priority: 6,
  },

  // Alternative Sources
  {
    id: 'cryptonews',
    name: 'Cryptonews.com',
    url: 'https://cryptonews.com/news/feed/',
    type: 'rss',
    category: 'major',
    updateInterval: 120,
    priority: 7,
  },
  {
    id: 'beincrypto',
    name: 'BeInCrypto',
    url: 'https://beincrypto.com/feed/',
    type: 'rss',
    category: 'major',
    updateInterval: 120,
    priority: 7,
  },
  {
    id: 'u.today',
    name: 'U.Today',
    url: 'https://u.today/rss',
    type: 'rss',
    category: 'major',
    updateInterval: 120,
    priority: 7,
  },
];

export const CRYPTO_KEYWORDS = [
  // Major Coins
  'bitcoin', 'btc', 'ethereum', 'eth', 'ripple', 'xrp',
  'cardano', 'ada', 'solana', 'sol', 'polkadot', 'dot',
  'avalanche', 'avax', 'polygon', 'matic', 'chainlink', 'link',
  'litecoin', 'ltc', 'dogecoin', 'doge', 'shiba', 'shib',

  // DeFi
  'uniswap', 'aave', 'compound', 'makerdao', 'curve',
  'defi', 'decentralized finance', 'yield farming', 'liquidity',

  // NFT & Metaverse
  'nft', 'non-fungible', 'metaverse', 'opensea', 'blur',
  'sandbox', 'decentraland', 'axie',

  // Exchanges
  'binance', 'coinbase', 'kraken', 'bitvavo', 'ftx',
  'bybit', 'okx', 'kucoin',

  // General Crypto Terms
  'blockchain', 'cryptocurrency', 'crypto', 'mining',
  'staking', 'wallet', 'exchange', 'trading', 'price',
  'bull', 'bear', 'market', 'sec', 'regulation',
  'adoption', 'institutional', 'etf', 'halving',
];

export const SENTIMENT_KEYWORDS = {
  positive: [
    'surge', 'soar', 'rally', 'gain', 'rise', 'bull', 'bullish',
    'growth', 'increase', 'breakthrough', 'adoption', 'success',
    'partnership', 'launch', 'upgrade', 'all-time high', 'ath',
    'institutional', 'approved', 'breakthrough', 'milestone',
  ],
  negative: [
    'crash', 'plunge', 'fall', 'drop', 'bear', 'bearish',
    'decline', 'loss', 'hack', 'scam', 'fraud', 'banned',
    'regulation', 'crackdown', 'lawsuit', 'collapse', 'bankrupt',
    'warning', 'risk', 'concern', 'investigation', 'seized',
  ],
  neutral: [
    'analysis', 'report', 'update', 'news', 'announce',
    'launch', 'release', 'introduce', 'develop', 'plan',
  ],
};

export const IMPACT_KEYWORDS = {
  high: [
    'breaking', 'major', 'significant', 'massive', 'huge',
    'record', 'historic', 'unprecedented', 'revolutionary',
    'sec', 'federal', 'government', 'central bank', 'etf',
    'banned', 'approved', 'institutional', 'trillion', 'billion',
  ],
  medium: [
    'important', 'notable', 'substantial', 'considerable',
    'partnership', 'integration', 'adoption', 'launch',
    'upgrade', 'update', 'million', 'exchange', 'platform',
  ],
  low: [
    'minor', 'slight', 'small', 'opinion', 'commentary',
    'analysis', 'prediction', 'forecast', 'rumor',
  ],
};
