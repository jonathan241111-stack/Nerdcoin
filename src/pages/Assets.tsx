import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { ArrowLeft, Star, TrendingUp, TrendingDown, BarChart2, Wallet, ChevronLeft, ChevronDown } from 'lucide-react';
import { NavigationHeader } from '../components/NavigationHeader';
import { useCrypto } from '../context/CryptoContext';
import { useAuth } from '../context/AuthContext';
import { fetchMarketData } from '../lib/api';

interface CoinData {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  logo: string;
  isNew?: boolean;
}

interface DetailedCoinData extends CoinData {
  description?: string;
  chartData?: number[];
  timeframes?: string[];
  currentTimeframe?: string;
}

function Assets() {
  const navigate = useNavigate();
  const { setCryptoSymbol, currency } = useCrypto();
  const { currentUser } = useAuth();
  const [coins, setCoins] = useState<CoinData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'trending' | 'risers' | 'fallers' | 'new' | 'favorites'>('trending');
  const [error, setError] = useState<string | null>(null);
  const [refreshInterval, setRefreshInterval] = useState<NodeJS.Timeout | null>(null);
  const [selectedCoin, setSelectedCoin] = useState<DetailedCoinData | null>(null);
  const [chartData, setChartData] = useState<number[]>([]);

  // Ensure we have the correct imports
  useEffect(() => {
    if (!navigate || !setCryptoSymbol) {
      console.error('Required hooks not available');
    }
  }, [navigate, setCryptoSymbol]);

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };
  }, [refreshInterval]);

  // Generate chart data for a coin
  const generateChartData = (symbol: string, trend: 'up' | 'down' | 'volatile' = 'up') => {
    const dataPoints = 100;
    const result: number[] = [];
    
    // Start with a base value
    let value = symbol === 'BTC' ? 100000 : 
               symbol === 'ETH' ? 3000 : 
               symbol === 'FLOKI' ? 0.00011410 :
               symbol === 'PUMP' ? 0.0045549 : 
               Math.random() * 100;
    
    // For very small values like FLOKI
    const isSmallValue = value < 0.01;
    
    // Generate data points
    for (let i = 0; i < dataPoints; i++) {
      // Different patterns based on trend
      let change;
      
      if (trend === 'up') {
        // Upward trend with some volatility
        change = (Math.random() * 0.02) - 0.005; // Mostly positive
        if (i > dataPoints * 0.7) {
          // Stronger uptrend toward the end
          change = (Math.random() * 0.03);
        }
      } else if (trend === 'down') {
        // Downward trend
        change = (Math.random() * 0.02) - 0.015; // Mostly negative
      } else {
        // Volatile pattern
        if (i < dataPoints * 0.3) {
          // Initial stability
          change = (Math.random() * 0.01) - 0.005;
        } else if (i < dataPoints * 0.5) {
          // Sharp rise
          change = (Math.random() * 0.04) + 0.01;
        } else if (i < dataPoints * 0.7) {
          // Some correction
          change = (Math.random() * 0.03) - 0.02;
        } else {
          // Final rise
          change = (Math.random() * 0.03);
        }
      }
      
      // Apply change
      value = value * (1 + change);
      result.push(value);
    }
    
    return result;
  };

  useEffect(() => {
    const fetchCoins = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Define the coins we want to fetch
        const coinSymbols = ['BTC', 'ETH', 'XRP', 'SOL', 'ADA', 'BONK', 'SUI', 'DOGE', 'SHIB', 'AVAX', 'MATIC', 'DOT', 'LINK', 'UNI', 'AAVE'];
        
        // Create a special entry for PUMP (Pump.fun) as shown in the image
        const pumpCoin: CoinData = {
          symbol: 'PUMP',
          name: 'Pump.fun',
          price: 0.0045549,
          change24h: -2.48,
          logo: 'https://cryptologos.cc/logos/pump-pump-logo.png',
          isNew: true
        };
        
        // Fetch data for each coin
        const coinDataPromises = coinSymbols.map(async (symbol) => {
          try {
            const data = await fetchMarketData(symbol, currency);
            return {
              symbol,
              name: getFullName(symbol),
              price: data.price || data.geckoPrice || data.averagePrice || 0,
              change24h: data.change24h || (Math.random() * 20) - 10, // Fallback to random change if not available
              logo: getCoinLogo(symbol)
            };
          } catch (error) {
            console.warn(`Error fetching data for ${symbol}:`, error);
            // Return mock data if API fails
            return {
              symbol,
              name: getFullName(symbol),
              price: getMockPrice(symbol),
              change24h: (Math.random() * 20) - 10,
              logo: getCoinLogo(symbol)
            };
          }
        });
        
        const coinData = await Promise.all(coinDataPromises);
        
        // Add the PUMP coin at the beginning
        setCoins([pumpCoin, ...coinData]);
        
        // Set up auto-refresh interval for live data
        if (refreshInterval) {
          clearInterval(refreshInterval);
        }
        
        const interval = setInterval(fetchCoins, 5000); // Refresh every 5 seconds for live data
        setRefreshInterval(interval);
      } catch (error) {
        console.error('Error fetching coins:', error);
        setError('Er is een fout opgetreden bij het ophalen van de munten.');
        
        // Set mock data as fallback
        setCoins(getMockCoins());
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchCoins();
  }, [currency]);
  
  const getFullName = (symbol: string): string => {
    const names: Record<string, string> = {
      'BTC': 'Bitcoin',
      'ETH': 'Ethereum',
      'XRP': 'XRP',
      'SOL': 'Solana',
      'ADA': 'Cardano',
      'BONK': 'Bonk',
      'SUI': 'Sui',
      'DOGE': 'Dogecoin',
      'SHIB': 'Shiba Inu',
      'AVAX': 'Avalanche',
      'MATIC': 'Polygon',
      'DOT': 'Polkadot',
      'LINK': 'Chainlink',
      'UNI': 'Uniswap',
      'AAVE': 'Aave'
    };
    
    return names[symbol] || symbol;
  };
  
  const getCoinLogo = (symbol: string): string => {
    // Return logo URLs for common coins
    const logos: Record<string, string> = {
      'BTC': 'https://cryptologos.cc/logos/bitcoin-btc-logo.png',
      'ETH': 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
      'XRP': 'https://cryptologos.cc/logos/xrp-xrp-logo.png',
      'SOL': 'https://cryptologos.cc/logos/solana-sol-logo.png',
      'ADA': 'https://cryptologos.cc/logos/cardano-ada-logo.png',
      'BONK': 'https://cryptologos.cc/logos/bonk-bonk-logo.png',
      'SUI': 'https://cryptologos.cc/logos/sui-sui-logo.png',
      'DOGE': 'https://cryptologos.cc/logos/dogecoin-doge-logo.png',
      'SHIB': 'https://cryptologos.cc/logos/shiba-inu-shib-logo.png',
      'AVAX': 'https://cryptologos.cc/logos/avalanche-avax-logo.png',
      'MATIC': 'https://cryptologos.cc/logos/polygon-matic-logo.png',
      'DOT': 'https://cryptologos.cc/logos/polkadot-new-dot-logo.png',
      'LINK': 'https://cryptologos.cc/logos/chainlink-link-logo.png',
      'UNI': 'https://cryptologos.cc/logos/uniswap-uni-logo.png',
      'AAVE': 'https://cryptologos.cc/logos/aave-aave-logo.png'
    };
    
    return logos[symbol] || 'https://cryptologos.cc/logos/question-mark-logo.png';
  };
  
  const getMockPrice = (symbol: string): number => {
    const prices: Record<string, number> = {
      'BTC': 101930.00,
      'ETH': 2959.10,
      'XRP': 2.7481,
      'SOL': 149.17,
      'ADA': 0.66759,
      'BONK': 0.00000324,
      'SUI': 3.4383,
      'DOGE': 0.15,
      'SHIB': 0.00002,
      'AVAX': 35.42,
      'MATIC': 0.58,
      'DOT': 7.25,
      'LINK': 15.87,
      'UNI': 8.45,
      'AAVE': 92.31
    };
    
    return prices[symbol] || Math.random() * 100;
  };
  
  const getMockCoins = (): CoinData[] => {
    return [
      {
        symbol: 'PUMP',
        name: 'Pump.fun',
        price: 0.0045549,
        change24h: -2.48,
        logo: 'https://cryptologos.cc/logos/pump-pump-logo.png',
        isNew: true
      },
      {
        symbol: 'XRP',
        name: 'XRP',
        price: 2.7481,
        change24h: 8.10,
        logo: 'https://cryptologos.cc/logos/xrp-xrp-logo.png'
      },
      {
        symbol: 'ETH',
        name: 'Ethereum',
        price: 2959.10,
        change24h: 8.72,
        logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png'
      },
      {
        symbol: 'BTC',
        name: 'Bitcoin',
        price: 101930.00,
        change24h: -0.15,
        logo: 'https://cryptologos.cc/logos/bitcoin-btc-logo.png'
      },
      {
        symbol: 'SOL',
        name: 'Solana',
        price: 149.17,
        change24h: 5.07,
        logo: 'https://cryptologos.cc/logos/solana-sol-logo.png'
      },
      {
        symbol: 'ADA',
        name: 'Cardano',
        price: 0.66759,
        change24h: 3.46,
        logo: 'https://cryptologos.cc/logos/cardano-ada-logo.png'
      },
      {
        symbol: 'BONK',
        name: 'Bonk',
        price: 0.00000324,
        change24h: 18.44,
        logo: 'https://cryptologos.cc/logos/bonk-bonk-logo.png'
      },
      {
        symbol: 'SUI',
        name: 'Sui',
        price: 3.4383,
        change24h: -0.47,
        logo: 'https://cryptologos.cc/logos/sui-sui-logo.png'
      }
    ];
  };
  
  const handleCoinClick = (coin: CoinData) => {
    // Generate chart data based on price change
    const trend = coin.change24h > 5 ? 'up' : coin.change24h < -5 ? 'down' : 'volatile';
    const chartData = generateChartData(coin.symbol, trend);
    
    // Create detailed coin data
    const detailedCoin: DetailedCoinData = {
      ...coin,
      chartData,
      description: `${coin.name} (${coin.symbol}) is een cryptocurrency die wordt verhandeld op meerdere exchanges.`,
      timeframes: ['LIVE', '1D', '7D', '30D', '1J', 'ALLES'],
      currentTimeframe: '1D'
    };
    
    setSelectedCoin(detailedCoin);
    setChartData(chartData);
  };
  
  const handleBackToList = () => {
    setSelectedCoin(null);
  };
  
  const handleNavigateToTrading = (symbol: string) => {
    setCryptoSymbol(symbol);
    navigate('/');
  };
  
  const filterCoins = (): CoinData[] => {
    switch (activeTab) {
      case 'trending':
        return [...coins].sort((a, b) => Math.abs(b.change24h) - Math.abs(a.change24h));
      case 'risers':
        return [...coins].sort((a, b) => b.change24h - a.change24h).filter(coin => coin.change24h > 0);
      case 'fallers':
        return [...coins].sort((a, b) => a.change24h - b.change24h).filter(coin => coin.change24h < 0);
      case 'new':
        return coins.filter(coin => coin.isNew);
      case 'favorites':
        // In a real app, this would filter based on user favorites
        return coins.slice(0, 3);
      default:
        return coins;
    }
  };
  
  const getCurrencySymbol = (): string => {
    const currencySymbols: Record<string, string> = {
      'USD': '$', 'EUR': '€', 'GBP': '£', 'JPY': '¥',
      'AUD': 'A$', 'CAD': 'C$', 'CHF': 'Fr', 'CNY': '¥'
    };
    return currencySymbols[currency] || currency;
  };

  const formatPrice = (price: number): string => {
    const symbol = getCurrencySymbol();

    // Consistent formatting like Bitvavo
    if (price >= 1000) {
      return `${symbol}${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else if (price >= 1) {
      return `${symbol}${price.toFixed(4)}`;
    } else if (price >= 0.01) {
      return `${symbol}${price.toFixed(6)}`;
    } else if (price >= 0.0001) {
      return `${symbol}${price.toFixed(8)}`;
    } else {
      return `${symbol}${price.toFixed(10)}`;
    }
  };

  // Render detailed coin view
  if (selectedCoin) {
    return (
      <div className="bg-gray-900 text-white min-h-screen">
        {/* Header */}
        <div className="p-4 flex items-center justify-between">
          <button onClick={handleBackToList} className="text-white">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div className="flex items-center gap-4">
            <button className="p-2">
              <Star className="h-6 w-6 text-white" />
            </button>
            <button className="p-2">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 13C12.5523 13 13 12.5523 13 12C13 11.4477 12.5523 11 12 11C11.4477 11 11 11.4477 11 12C11 12.5523 11.4477 13 12 13Z" fill="white"/>
                <path d="M19 13C19.5523 13 20 12.5523 20 12C20 11.4477 19.5523 11 19 11C18.4477 11 18 11.4477 18 12C18 12.5523 18.4477 13 19 13Z" fill="white"/>
                <path d="M5 13C5.55228 13 6 12.5523 6 12C6 11.4477 5.55228 11 5 11C4.44772 11 4 11.4477 4 12C4 12.5523 4.44772 13 5 13Z" fill="white"/>
              </svg>
            </button>
          </div>
        </div>
        
        {/* Coin Info */}
        <div className="flex flex-col items-center justify-center p-4">
          <div className="w-20 h-20 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden mb-4">
            <img 
              src={selectedCoin.logo} 
              alt={selectedCoin.symbol} 
              className="w-12 h-12 object-contain"
            />
          </div>
          <h1 className="text-2xl font-bold">{selectedCoin.name} • {selectedCoin.symbol}</h1>
          <h2 className="text-4xl font-bold mt-2">
            {getCurrencySymbol()} {selectedCoin.price < 0.01
              ? selectedCoin.price.toFixed(8).replace('.', ',')
              : selectedCoin.price.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h2>
          <div className={`px-3 py-1 rounded-md mt-2 ${selectedCoin.change24h >= 0 ? 'bg-green-800 text-green-400' : 'bg-red-800 text-red-400'}`}>
            {selectedCoin.change24h >= 0 ? '+' : ''}{selectedCoin.change24h.toFixed(2)}%
          </div>
        </div>
        
        {/* Description */}
        <div className="p-4 mx-4 bg-gray-800 rounded-lg mb-4">
          <div className="flex justify-between items-center">
            <p className="text-gray-300">Let op: {selectedCoin.name} ({selectedCoin.symbol}) is een {selectedCoin.symbol === 'FLOKI' || selectedCoin.symbol === 'PUMP' ? '"meme"-token' : 'cryptocurrency'} en kan...</p>
            <ChevronDown className="h-5 w-5 text-gray-400" />
          </div>
        </div>
        
        {/* Chart */}
        <div className="px-4 mb-4">
          <div className="flex justify-between items-center mb-2">
            <p className="text-gray-300">€ {selectedCoin.price < 0.01 ? selectedCoin.price.toFixed(8).replace('.', ',') : selectedCoin.price.toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
          
          <div className="h-64 w-full relative bg-gray-900">
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-full h-full relative">
                {/* Chart line - using SVG for reliability */}
                <svg viewBox="0 0 1000 400" className="w-full h-full absolute inset-0">
                  <path
                    d={`M0,350 C50,340 100,320 150,310 C200,300 250,280 300,250 C350,220 400,150 450,120 C500,90 550,70 600,60 C650,50 700,80 750,100 C800,120 850,150 900,130 C950,110 1000,90 1000,90`}
                    stroke="#f59e0b"
                    strokeWidth="3"
                    fill="none"
                  />
                </svg>
                
                {/* Price labels */}
                <div className="absolute top-4 left-4 text-gray-400 text-sm">
                  {getCurrencySymbol()} {selectedCoin.price < 0.01
                    ? (selectedCoin.price * 1.1).toFixed(8).replace('.', ',')
                    : (selectedCoin.price * 1.1).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="absolute bottom-4 left-4 text-gray-400 text-sm">
                  {getCurrencySymbol()} {selectedCoin.price < 0.01
                    ? (selectedCoin.price * 0.9).toFixed(8).replace('.', ',')
                    : (selectedCoin.price * 0.9).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </div>
            </div>
            
            <div className="absolute bottom-0 left-0 text-xs text-gray-400">
              {getCurrencySymbol()} {selectedCoin.price < 0.01
                ? (selectedCoin.price * 0.8).toFixed(8).replace('.', ',')
                : (selectedCoin.price * 0.8).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
          
          {/* Timeframe buttons */}
          <div className="flex justify-between mt-4">
            {selectedCoin.timeframes?.map((timeframe) => (
              <button
                key={timeframe}
                className={`px-4 py-2 text-sm ${timeframe === selectedCoin.currentTimeframe ? 'text-blue-500 font-bold' : 'text-gray-400'} hover:text-white`}
              >
                {timeframe}
              </button>
            ))}
          </div>
        </div>
        
        {/* Bottom Action Button */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-gray-900 border-t border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden mr-2">
                <img src={selectedCoin.logo} alt={selectedCoin.symbol} className="w-6 h-6 object-contain" />
              </div>
              <span>Saldo</span>
            </div>
            <span>€ 0,00</span>
          </div>
          <button 
            onClick={() => handleNavigateToTrading(selectedCoin.symbol)}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-lg text-lg font-bold shadow-lg"
          >
            Kopen
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <NavigationHeader />
      <div className="p-4 bg-gray-900 text-white min-h-screen overflow-x-hidden">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold">Assets</h1>
          </div>
        
        {/* Featured Coins */}
        <div className="mb-6 space-y-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white" aria-label="Laden..."></div>
            </div>
          ) : error ? (
            <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 text-center">
              <p className="text-red-400">{error}</p>
              <Button 
                onClick={() => window.location.reload()} 
                className="mt-2 bg-red-800 hover:bg-red-700"
              >
                Probeer opnieuw
              </Button>
            </div>
          ) : (
            <>
              {coins.slice(0, 2).map((coin) => (
                <Card 
                  key={coin.symbol} 
                  className="bg-gray-800 border-gray-700 hover:bg-gray-700 transition-colors cursor-pointer"
                  onClick={() => handleCoinClick(coin)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center overflow-hidden">
                          <img 
                            src={coin.logo} 
                            alt={coin.symbol} 
                            className="w-8 h-8 object-contain"
                          />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold">{coin.name}</h3>
                          <p className="text-gray-400">{coin.symbol}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-semibold">{formatPrice(coin.price)}</p>
                        <div className="flex items-center justify-end mt-1">
                          {coin.isNew && (
                            <span className="inline-flex items-center mr-2 px-2 py-0.5 rounded text-xs font-medium bg-teal-900 text-teal-300">
                              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mr-1"></span>
                              Nieuwe listing
                            </span>
                          )}
                          <p className={`text-sm ${coin.change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                            {coin.change24h >= 0 ? '+' : ''}{coin.change24h.toFixed(2)}%
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="mt-2">
                      <p className="text-sm text-gray-400">
                        Prijsverandering in 1h
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </>
          )}
        </div>
        
        {/* Tabs */}
        <div className="flex overflow-x-auto pb-2 mb-4 gap-2">
          <Button
            variant={activeTab === 'favorites' ? 'default' : 'outline'}
            className={`rounded-full min-w-[80px] text-white ${activeTab === 'favorites' ? 'bg-blue-600' : 'bg-gray-800 border-gray-700'}`}
            onClick={() => setActiveTab('favorites')}
          >
            <Star className="h-4 w-4 mr-1" />
          </Button>
          <Button
            variant={activeTab === 'trending' ? 'default' : 'outline'}
            className={`rounded-full min-w-[100px] text-white ${activeTab === 'trending' ? 'bg-blue-600' : 'bg-gray-800 border-gray-700'}`}
            onClick={() => setActiveTab('trending')}
          >
            Trending
          </Button>
          <Button
            variant={activeTab === 'risers' ? 'default' : 'outline'}
            className={`rounded-full min-w-[100px] text-white ${activeTab === 'risers' ? 'bg-blue-600' : 'bg-gray-800 border-gray-700'}`}
            onClick={() => setActiveTab('risers')}
          >
            Stijgers
          </Button>
          <Button
            variant={activeTab === 'fallers' ? 'default' : 'outline'}
            className={`rounded-full min-w-[100px] text-white ${activeTab === 'fallers' ? 'bg-blue-600' : 'bg-gray-800 border-gray-700'}`}
            onClick={() => setActiveTab('fallers')}
          >
            Dalers
          </Button>
          <Button
            variant={activeTab === 'new' ? 'default' : 'outline'}
            className={`rounded-full min-w-[100px] text-white ${activeTab === 'new' ? 'bg-blue-600' : 'bg-gray-800 border-gray-700'}`}
            onClick={() => setActiveTab('new')}
          >
            Nieuw
          </Button>
        </div>
        
        {/* Coin List */}
        <div className="space-y-4 mb-20">
          {filterCoins().map((coin) => (
            <div 
              key={coin.symbol}
              className="flex items-center justify-between py-4 border-b border-gray-800 cursor-pointer"
              onClick={() => handleCoinClick(coin)}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center overflow-hidden">
                  <img 
                    src={coin.logo} 
                    alt={coin.symbol} 
                    className="w-6 h-6 object-contain"
                  />
                </div>
                <div>
                  <h3 className="font-semibold">{coin.name}</h3>
                  <p className="text-sm text-gray-400">{coin.symbol}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-20 h-10">
                  <svg viewBox="0 0 100 30" className="w-full h-full">
                    <path 
                      d={`M 0,15 ${coin.change24h >= 0 ? 
                        'Q 20,5 40,20 Q 60,30 80,10 Q 90,5 100,15' : 
                        'Q 20,25 40,10 Q 60,5 80,25 Q 90,30 100,15'}`} 
                      stroke={coin.change24h >= 0 ? "#10b981" : "#ef4444"} 
                      fill="none" 
                      strokeWidth="2"
                    />
                  </svg>
                </div>
                <div className="text-right">
                  <p className="font-semibold">{formatPrice(coin.price)}</p>
                  <p className={`text-sm ${coin.change24h >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {coin.change24h >= 0 ? '+' : ''}{coin.change24h.toFixed(2).replace('.', ',')}%
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 p-4">
          <div className="max-w-md mx-auto flex justify-around">
            <button className="flex flex-col items-center text-blue-500 focus:outline-none font-bold" aria-label="Assets">
              <BarChart2 className="h-6 w-6" />
              <span className="text-xs mt-1">Assets</span>
            </button>
            <button 
              className="flex flex-col items-center text-white focus:outline-none hover:text-blue-400 font-medium"
              onClick={() => navigate('/')}
              aria-label="Trading"
            >
              <TrendingUp className="h-6 w-6" />
              <span className="text-xs mt-1">Trading</span>
            </button>
            <button 
              className="flex flex-col items-center text-white focus:outline-none hover:text-blue-400 font-medium"
              onClick={() => navigate('/profile')}
              aria-label="Wallet"
            >
              <Wallet className="h-6 w-6" />
              <span className="text-xs mt-1">Wallet</span>
            </button>
          </div>
        </div>
      </div>
      </div>
    </>
  );
}

export default Assets;