import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import { supabase } from '@/lib/supabase';
import { parallelDataCollector } from '@/lib/parallel-data-collector';
import { ALL_SOURCES } from '@/lib/massive-news-sources';
import { Activity, CheckCircle, XCircle, Clock, TrendingUp, Database, Zap } from 'lucide-react';

interface SourceHealth {
  source_id: string;
  consecutive_failures: number;
  last_failure_at: string | null;
  is_circuit_open: boolean;
  circuit_opened_at: string | null;
  last_success_at: string | null;
  uptime_percentage: number;
  average_response_time: number | null;
  updated_at: string;
}

interface CollectionStat {
  id: string;
  collection_started_at: string;
  collection_ended_at: string;
  duration_ms: number;
  total_sources: number;
  successful_sources: number;
  failed_sources: number;
  total_items_collected: number;
  items_per_second: number;
}

export const DataSourcesDashboard: React.FC = () => {
  const [isCollecting, setIsCollecting] = useState(false);
  const [sourceHealth, setSourceHealth] = useState<SourceHealth[]>([]);
  const [latestStats, setLatestStats] = useState<CollectionStat | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('all');

  useEffect(() => {
    loadDashboardData();

    // Refresh every 30 seconds
    const interval = setInterval(loadDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    try {
      // Load source health
      const { data: healthData } = await supabase
        .from('source_health')
        .select('*')
        .order('uptime_percentage', { ascending: false })
        .limit(100);

      if (healthData) {
        setSourceHealth(healthData);
      }

      // Load latest collection stats
      const { data: statsData } = await supabase
        .from('collection_stats')
        .select('*')
        .order('collection_started_at', { ascending: false })
        .limit(1)
        .single();

      if (statsData) {
        setLatestStats(statsData);
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  const startCollection = async () => {
    setIsCollecting(true);

    try {
      const options: any = {
        priority: 7, // Only collect from priority 7+ sources
        batchSize: 30,
        limit: 100 // Limit to 100 sources for testing
      };

      if (selectedCategory !== 'all') {
        options.categories = [selectedCategory];
      }

      if (selectedLanguage !== 'all') {
        options.languages = [selectedLanguage];
      }

      console.log('🚀 Starting collection with options:', options);

      const results = await parallelDataCollector.collectFromAllSources(options);

      console.log('✅ Collection completed:', results);

      // Reload dashboard data
      await loadDashboardData();
    } catch (error) {
      console.error('Error during collection:', error);
    } finally {
      setIsCollecting(false);
    }
  };

  const categories = ['all', ...Array.from(new Set(ALL_SOURCES.map(s => s.category)))];
  const languages = ['all', ...Array.from(new Set(ALL_SOURCES.map(s => s.language)))];

  const totalSources = ALL_SOURCES.length;
  const activeSources = sourceHealth.filter(h => !h.is_circuit_open).length;
  const circuitOpenSources = sourceHealth.filter(h => h.is_circuit_open).length;
  const avgUptime = sourceHealth.length > 0
    ? sourceHealth.reduce((sum, h) => sum + h.uptime_percentage, 0) / sourceHealth.length
    : 0;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Data Sources Dashboard</h1>
          <p className="text-gray-500 mt-1">
            Monitor and manage {totalSources.toLocaleString()} cryptocurrency data sources
          </p>
        </div>
        <button
          onClick={startCollection}
          disabled={isCollecting}
          className={`px-6 py-3 rounded-lg font-medium flex items-center gap-2 ${
            isCollecting
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isCollecting ? (
            <>
              <Clock className="w-5 h-5 animate-spin" />
              Collecting...
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              Start Collection
            </>
          )}
        </button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat.replace('_', ' ').toUpperCase()}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium mb-2">Language</label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full px-3 py-2 border rounded-lg"
            >
              {languages.map(lang => (
                <option key={lang} value={lang}>
                  {lang === 'all' ? 'All Languages' : lang.toUpperCase()}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Sources</p>
              <p className="text-3xl font-bold mt-1">{totalSources.toLocaleString()}</p>
            </div>
            <Database className="w-12 h-12 text-blue-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Active Sources</p>
              <p className="text-3xl font-bold mt-1 text-green-600">{activeSources}</p>
            </div>
            <CheckCircle className="w-12 h-12 text-green-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Circuit Open</p>
              <p className="text-3xl font-bold mt-1 text-red-600">{circuitOpenSources}</p>
            </div>
            <XCircle className="w-12 h-12 text-red-500 opacity-50" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Avg Uptime</p>
              <p className="text-3xl font-bold mt-1">{avgUptime.toFixed(1)}%</p>
            </div>
            <TrendingUp className="w-12 h-12 text-purple-500 opacity-50" />
          </div>
        </Card>
      </div>

      {/* Latest Collection Stats */}
      {latestStats && (
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Latest Collection
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-gray-500">Duration</p>
              <p className="text-lg font-semibold">
                {(latestStats.duration_ms / 1000).toFixed(2)}s
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Sources Processed</p>
              <p className="text-lg font-semibold">
                {latestStats.total_sources}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Items Collected</p>
              <p className="text-lg font-semibold text-green-600">
                {latestStats.total_items_collected}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Speed</p>
              <p className="text-lg font-semibold">
                {latestStats.items_per_second.toFixed(2)} items/s
              </p>
            </div>
          </div>
          <div className="mt-4 flex justify-between text-sm">
            <span className="text-gray-500">
              Started: {new Date(latestStats.collection_started_at).toLocaleString()}
            </span>
            <span className="text-green-600">
              ✅ {latestStats.successful_sources} successful
            </span>
            <span className="text-red-600">
              ❌ {latestStats.failed_sources} failed
            </span>
          </div>
        </Card>
      )}

      {/* Source Health Table */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4">Source Health Monitor</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4">Source ID</th>
                <th className="text-left py-3 px-4">Status</th>
                <th className="text-right py-3 px-4">Uptime %</th>
                <th className="text-right py-3 px-4">Failures</th>
                <th className="text-right py-3 px-4">Avg Response</th>
                <th className="text-left py-3 px-4">Last Success</th>
              </tr>
            </thead>
            <tbody>
              {sourceHealth.slice(0, 20).map((health) => (
                <tr key={health.source_id} className="border-b hover:bg-gray-50">
                  <td className="py-3 px-4 font-mono text-sm">
                    {health.source_id}
                  </td>
                  <td className="py-3 px-4">
                    {health.is_circuit_open ? (
                      <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                        Circuit Open
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold">
                    {health.uptime_percentage.toFixed(2)}%
                  </td>
                  <td className="py-3 px-4 text-right">
                    {health.consecutive_failures}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {health.average_response_time ? `${health.average_response_time}ms` : '-'}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-500">
                    {health.last_success_at
                      ? new Date(health.last_success_at).toLocaleString()
                      : 'Never'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {sourceHealth.length > 20 && (
          <p className="text-center text-gray-500 mt-4">
            Showing top 20 sources. Total: {sourceHealth.length}
          </p>
        )}
      </Card>

      {/* Source Distribution */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Sources by Category</h2>
          <div className="space-y-2">
            {Object.entries(
              ALL_SOURCES.reduce((acc, source) => {
                acc[source.category] = (acc[source.category] || 0) + 1;
                return acc;
              }, {} as Record<string, number>)
            ).map(([category, count]) => (
              <div key={category} className="flex justify-between items-center">
                <span className="text-sm capitalize">{category.replace('_', ' ')}</span>
                <span className="font-semibold">{count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Sources by Language</h2>
          <div className="space-y-2">
            {Object.entries(
              ALL_SOURCES.reduce((acc, source) => {
                acc[source.language] = (acc[source.language] || 0) + 1;
                return acc;
              }, {} as Record<string, number>)
            )
              .sort((a, b) => b[1] - a[1])
              .map(([language, count]) => (
                <div key={language} className="flex justify-between items-center">
                  <span className="text-sm uppercase">{language}</span>
                  <span className="font-semibold">{count}</span>
                </div>
              ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
