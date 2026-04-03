import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Users, Clock, MousePointerClick, Search, BarChart3 } from 'lucide-react';
import { projectId, publicAnonKey } from '/utils/supabase/info';

interface AnalyticsData {
  topPages: Array<{ pagePath: string; count: number; lastVisit: string }>;
  topSearches: Array<{ searchQuery: string; count: number }>;
  topEvents: Array<{ eventName: string; count: number }>;
  pageTimeStats: Array<{ pagePath: string; averageTime: number; visits: number }>;
  dailyActiveUsers: number;
  timestamp: string;
}

export function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-9d24831e/analytics/summary`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      const result = await response.json();
      
      if (result.success) {
        setData(result.data);
        setError(null);
      } else {
        setError(result.error || 'Failed to fetch analytics');
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}m ${secs}s`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#FFC107] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white text-xl">Loading Analytics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 text-xl mb-4">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="px-6 py-3 bg-[#FFC107] text-[#0f0f0f] hover:bg-[#FFD54F] transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f] py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl sm:text-5xl text-white mb-2 flex items-center">
                <BarChart3 className="w-10 h-10 text-[#FFC107] mr-4" />
                Analytics Dashboard
              </h1>
              <p className="text-gray-400">
                Last updated: {data ? new Date(data.timestamp).toLocaleString() : 'N/A'}
              </p>
            </div>
            <button
              onClick={fetchAnalytics}
              className="px-6 py-3 bg-[#FFC107] text-[#0f0f0f] hover:bg-[#FFD54F] transition-colors"
            >
              Refresh
            </button>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white/5 border border-[#FFC107]/20 p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Daily Active Users</p>
                <p className="text-4xl text-white font-bold">{data?.dailyActiveUsers || 0}</p>
              </div>
              <Users className="w-12 h-12 text-[#FFC107]" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/5 border border-[#FFC107]/20 p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Page Views</p>
                <p className="text-4xl text-white font-bold">
                  {data?.topPages.reduce((sum, page) => sum + page.count, 0) || 0}
                </p>
              </div>
              <TrendingUp className="w-12 h-12 text-[#FFC107]" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/5 border border-[#FFC107]/20 p-6"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Total Events</p>
                <p className="text-4xl text-white font-bold">
                  {data?.topEvents.reduce((sum, event) => sum + event.count, 0) || 0}
                </p>
              </div>
              <MousePointerClick className="w-12 h-12 text-[#FFC107]" />
            </div>
          </motion.div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Top Pages */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/5 border border-[#FFC107]/20 p-6"
          >
            <h2 className="text-2xl text-white mb-6 flex items-center">
              <TrendingUp className="w-6 h-6 text-[#FFC107] mr-2" />
              Top Pages
            </h2>
            <div className="space-y-4">
              {data?.topPages.length ? (
                data.topPages.map((page, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-white/10">
                    <div className="flex-1">
                      <p className="text-white">{page.pagePath || 'Unknown'}</p>
                      <p className="text-gray-400 text-sm">
                        Last visit: {new Date(page.lastVisit).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-[#FFC107] font-bold text-xl">{page.count}</div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-center py-8">No page view data yet</p>
              )}
            </div>
          </motion.div>

          {/* Average Time on Pages */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-white/5 border border-[#FFC107]/20 p-6"
          >
            <h2 className="text-2xl text-white mb-6 flex items-center">
              <Clock className="w-6 h-6 text-[#FFC107] mr-2" />
              Average Time on Page
            </h2>
            <div className="space-y-4">
              {data?.pageTimeStats.length ? (
                data.pageTimeStats.map((page, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-white/10">
                    <div className="flex-1">
                      <p className="text-white">{page.pagePath || 'Unknown'}</p>
                      <p className="text-gray-400 text-sm">{page.visits} visits</p>
                    </div>
                    <div className="text-[#FFC107] font-bold">{formatTime(page.averageTime)}</div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-center py-8">No time data yet</p>
              )}
            </div>
          </motion.div>

          {/* Top Events */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="bg-white/5 border border-[#FFC107]/20 p-6"
          >
            <h2 className="text-2xl text-white mb-6 flex items-center">
              <MousePointerClick className="w-6 h-6 text-[#FFC107] mr-2" />
              Top User Actions
            </h2>
            <div className="space-y-4">
              {data?.topEvents.length ? (
                data.topEvents.map((event, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-white/10">
                    <p className="text-white flex-1">{event.eventName}</p>
                    <div className="text-[#FFC107] font-bold text-xl">{event.count}</div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-center py-8">No event data yet</p>
              )}
            </div>
          </motion.div>

          {/* Top Searches */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
            className="bg-white/5 border border-[#FFC107]/20 p-6"
          >
            <h2 className="text-2xl text-white mb-6 flex items-center">
              <Search className="w-6 h-6 text-[#FFC107] mr-2" />
              Top Search Terms
            </h2>
            <div className="space-y-4">
              {data?.topSearches.length ? (
                data.topSearches.map((search, index) => (
                  <div key={index} className="flex items-center justify-between py-3 border-b border-white/10">
                    <p className="text-white flex-1">{search.searchQuery}</p>
                    <div className="text-[#FFC107] font-bold text-xl">{search.count}</div>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-center py-8">No search data yet</p>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
