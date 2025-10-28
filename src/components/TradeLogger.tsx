import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Download, TrendingUp, TrendingDown, Clock, DollarSign, Target, Eye, EyeOff } from 'lucide-react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { useCrypto } from '../context/CryptoContext';
import { getCurrencySymbol } from '../lib/utils';

interface Trade {
  id: string;
  symbol: string;
  action: 'BUY' | 'SELL';
  price: number;
  amount: number;
  confidence: number;
  timestamp: string;
  profit?: number;
  status: 'PENDING' | 'EXECUTED' | 'CLOSED';
  reasoning: string[];
  totalValue: number;
}

interface TradeLoggerProps {
  trades: Trade[];
  botStats: {
    totalTrades: number;
    successfulTrades: number;
    totalProfit: number;
    winRate: number;
    currentBalance: number;
    dailyProfit: number;
  };
  isActive: boolean;
}

export function TradeLogger({ trades, botStats, isActive }: TradeLoggerProps) {
  const { currency } = useCrypto();
  const [showDetails, setShowDetails] = useState(false);
  const [expandedTrade, setExpandedTrade] = useState<string | null>(null);

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(20);
    doc.text('AI Trading Bot - Trade Log', 20, 20);
    
    // Bot Statistics
    doc.setFontSize(14);
    doc.text('Bot Prestaties:', 20, 40);
    doc.setFontSize(10);
    doc.text(`Totale Trades: ${botStats.totalTrades}`, 20, 50);
    doc.text(`Succesvolle Trades: ${botStats.successfulTrades}`, 20, 55);
    doc.text(`Win Rate: ${botStats.winRate.toFixed(1)}%`, 20, 60);
    const symbol = getCurrencySymbol(currency);
    doc.text(`Totale Winst: ${symbol}${botStats.totalProfit.toFixed(2)}`, 20, 65);
    doc.text(`Huidige Balans: ${symbol}${botStats.currentBalance.toFixed(2)}`, 20, 70);
    doc.text(`Dagelijkse Winst: ${symbol}${botStats.dailyProfit.toFixed(2)}`, 20, 75);
    
    // Trade Table
    if (trades.length > 0) {
      const tableData = trades.map(trade => [
        new Date(trade.timestamp).toLocaleString('nl-NL'),
        trade.action,
        trade.symbol,
        `${symbol}${trade.price.toFixed(2)}`,
        trade.amount.toFixed(6),
        `${symbol}${trade.totalValue.toFixed(2)}`,
        `${trade.confidence}%`,
        trade.profit ? `${symbol}${trade.profit.toFixed(2)}` : 'Pending',
        trade.status
      ]);

      (doc as any).autoTable({
        head: [['Tijd', 'Actie', 'Crypto', 'Prijs', 'Hoeveelheid', 'Waarde', 'Vertrouwen', 'Winst/Verlies', 'Status']],
        body: tableData,
        startY: 85,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [59, 130, 246] },
        alternateRowStyles: { fillColor: [245, 245, 245] }
      });
    }
    
    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    doc.setFontSize(8);
    doc.text(`Gegenereerd op: ${new Date().toLocaleString('nl-NL')}`, 20, doc.internal.pageSize.height - 10);
    doc.text(`Pagina ${pageCount}`, doc.internal.pageSize.width - 30, doc.internal.pageSize.height - 10);
    
    // Save
    doc.save(`trading-bot-log-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString('nl-NL', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const formatDate = (timestamp: string) => {
    return new Date(timestamp).toLocaleDateString('nl-NL');
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Trade Log
            {isActive && <Badge className="bg-green-500 animate-pulse">LIVE</Badge>}
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDetails(!showDetails)}
              className="h-8"
            >
              {showDetails ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {showDetails ? 'Verberg Details' : 'Toon Details'}
            </Button>
            <Button
              onClick={exportToPDF}
              variant="outline"
              size="sm"
              className="h-8 gap-1"
              disabled={trades.length === 0}
            >
              <Download className="h-4 w-4" />
              PDF
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>Nog geen trades uitgevoerd</p>
            <p className="text-sm">Start de bot om trades te zien</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {trades.map((trade, index) => (
              <div 
                key={trade.id} 
                className={`p-4 border dark:border-gray-700 rounded-lg transition-all ${
                  trade.status === 'EXECUTED' ? 'border-blue-200 bg-blue-50 dark:bg-blue-900/10' :
                  trade.status === 'CLOSED' && trade.profit && trade.profit > 0 ? 'border-green-200 bg-green-50 dark:bg-green-900/10' :
                  trade.status === 'CLOSED' && trade.profit && trade.profit < 0 ? 'border-red-200 bg-red-50 dark:bg-red-900/10' :
                  'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                      {trade.action === 'BUY' ? (
                        <TrendingUp className="h-4 w-4 text-green-500" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-red-500" />
                      )}
                      <Badge className={trade.action === 'BUY' ? 'bg-green-500' : 'bg-red-500'}>
                        {trade.action}
                      </Badge>
                    </div>
                    <span className="font-medium text-lg">{trade.symbol}</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {getCurrencySymbol(currency)}{trade.price.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {trade.confidence}% vertrouwen
                      </Badge>
                      {trade.profit !== undefined && (
                        <div className={`text-sm font-bold ${
                          trade.profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                        }`}>
                          {trade.profit >= 0 ? '+' : ''}{getCurrencySymbol(currency)}{trade.profit.toFixed(2)}
                        </div>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">
                      {formatTime(trade.timestamp)}
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4 text-sm mb-2">
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Hoeveelheid:</span>
                    <div className="font-medium">{trade.amount.toFixed(6)} {trade.symbol}</div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Totale Waarde:</span>
                    <div className="font-medium">{getCurrencySymbol(currency)}{trade.totalValue.toFixed(2)}</div>
                  </div>
                  <div>
                    <span className="text-gray-600 dark:text-gray-400">Status:</span>
                    <div className="font-medium">
                      <Badge 
                        variant="outline" 
                        className={
                          trade.status === 'EXECUTED' ? 'border-blue-500 text-blue-600' :
                          trade.status === 'CLOSED' ? 'border-green-500 text-green-600' :
                          'border-gray-500 text-gray-600'
                        }
                      >
                        {trade.status === 'EXECUTED' ? 'Uitgevoerd' : 
                         trade.status === 'CLOSED' ? 'Gesloten' : 'Wachtend'}
                      </Badge>
                    </div>
                  </div>
                </div>

                {showDetails && (
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setExpandedTrade(expandedTrade === trade.id ? null : trade.id)}
                      className="mb-2 h-6 text-xs"
                    >
                      {expandedTrade === trade.id ? 'Verberg' : 'Toon'} Bot Redenering
                    </Button>
                    
                    {expandedTrade === trade.id && (
                      <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded text-xs">
                        <div className="font-medium mb-2 flex items-center gap-1">
                          <Target className="h-3 w-3" />
                          Waarom de bot deze trade maakte:
                        </div>
                        <div className="space-y-1">
                          {trade.reasoning.map((reason, idx) => (
                            <div key={idx} className="text-gray-600 dark:text-gray-400 flex items-start gap-1">
                              <span className="text-blue-500 mt-0.5">•</span>
                              <span>{reason}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        
        {trades.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
              <span>Totaal {trades.length} trades getoond</span>
              <span>Laatste update: {trades.length > 0 ? formatTime(trades[0].timestamp) : 'Nooit'}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}