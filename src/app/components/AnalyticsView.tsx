import { useEffect, useState } from 'react';
import { loadTrackingData } from '@/utils/storage';
import { calculateDailyStats, formatDistance, getLast7Days } from '@/utils/calculations';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { motion } from 'motion/react';
import { TrendingUp, MapPin, Activity, Calendar } from 'lucide-react';
import { DailyStats } from '@/types';

export function AnalyticsView() {
  const [stats, setStats] = useState<DailyStats[]>([]);
  const [totalDistance, setTotalDistance] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    const data = loadTrackingData();
    const dailyStats = calculateDailyStats(data.records);
    setStats(dailyStats);
    
    const total = dailyStats.reduce((sum, day) => sum + day.distance, 0);
    const points = dailyStats.reduce((sum, day) => sum + day.points, 0);
    setTotalDistance(total);
    setTotalPoints(points);
  }, []);

  const last7Days = getLast7Days();
  const chartData = last7Days.map((date) => {
    const dayStat = stats.find((s) => s.date === date);
    return {
      date: date.split('-')[2] + '/' + date.split('-')[1],
      distance: dayStat ? (dayStat.distance / 1000).toFixed(2) : 0,
      points: dayStat ? dayStat.points : 0,
    };
  });

  return (
    <div className="h-full overflow-auto p-6 space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-xl rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="w-6 h-6 text-blue-400" />
            <span className="text-sm text-gray-400">Total Distance (7 days)</span>
          </div>
          <div className="text-3xl font-bold text-blue-400">{formatDistance(totalDistance)}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-xl rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center gap-3 mb-2">
            <MapPin className="w-6 h-6 text-green-400" />
            <span className="text-sm text-gray-400">Total Points</span>
          </div>
          <div className="text-3xl font-bold text-green-400">{totalPoints}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-6 h-6 text-purple-400" />
            <span className="text-sm text-gray-400">Days Tracked</span>
          </div>
          <div className="text-3xl font-bold text-purple-400">{stats.length}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500/20 to-red-500/20 backdrop-blur-xl rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-6 h-6 text-orange-400" />
            <span className="text-sm text-gray-400">Avg Distance/Day</span>
          </div>
          <div className="text-3xl font-bold text-orange-400">
            {stats.length > 0 ? formatDistance(totalDistance / stats.length) : '0 m'}
          </div>
        </motion.div>
      </div>

      {/* Distance Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10"
      >
        <h3 className="text-xl font-semibold mb-4 text-gray-200">Distance per Day (km)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="date" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
            />
            <Bar dataKey="distance" fill="#3b82f6" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Points Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10"
      >
        <h3 className="text-xl font-semibold mb-4 text-gray-200">Location Points per Day</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="date" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
            />
            <Line type="monotone" dataKey="points" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981' }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
