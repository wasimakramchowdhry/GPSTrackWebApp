import { useEffect, useState } from 'react';
import { MapComponent } from './MapComponent';
import { LocationRecord, AppSettings } from '@/types';
import { loadTrackingData } from '@/utils/storage';
import { formatDistance, formatSpeed, calculateDistance } from '@/utils/calculations';
import { motion } from 'motion/react';
import { Navigation, Gauge, Target, Clock, MapPin, Activity } from 'lucide-react';
import { format } from 'date-fns';

interface LiveTrackerProps {
  currentLocation: LocationRecord | null;
  settings: AppSettings;
}

export function LiveTracker({ currentLocation, settings }: LiveTrackerProps) {
  const [route, setRoute] = useState<LocationRecord[]>([]);
  const [todayDistance, setTodayDistance] = useState(0);
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    // Load today's route
    const data = loadTrackingData();
    const today = new Date().toISOString().split('T')[0];
    const todayRecords = data.records.filter((r) => r.timestamp.startsWith(today));
    setRoute(todayRecords);
    setTotalPoints(todayRecords.length);

    // Calculate today's distance
    if (todayRecords.length > 1) {
      let distance = 0;
      for (let i = 1; i < todayRecords.length; i++) {
        distance += calculateDistance(
          todayRecords[i - 1].lat,
          todayRecords[i - 1].lng,
          todayRecords[i].lat,
          todayRecords[i].lng
        );
      }
      setTodayDistance(distance);
    }
  }, [currentLocation]);

  // Accuracy status
  const getAccuracyStatus = (accuracy: number) => {
    if (accuracy < 10) return { label: 'Excellent', color: 'text-green-400', bg: 'from-green-500/20 to-emerald-500/20' };
    if (accuracy < 30) return { label: 'Good', color: 'text-yellow-400', bg: 'from-yellow-500/20 to-orange-500/20' };
    if (accuracy < 50) return { label: 'Fair', color: 'text-orange-400', bg: 'from-orange-500/20 to-red-500/20' };
    return { label: 'Poor', color: 'text-red-400', bg: 'from-red-500/20 to-pink-500/20' };
  };

  const accuracyStatus = currentLocation ? getAccuracyStatus(currentLocation.accuracy) : null;

  return (
    <div className="h-full flex flex-col gap-4 md:gap-6 p-4 md:p-6">
      {/* Stats Cards - Mobile Optimized */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 md:gap-4">
        {/* Position */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-gradient-to-br from-blue-500/20 to-cyan-500/20 backdrop-blur-xl rounded-xl md:rounded-2xl p-4 md:p-6 border border-white/10"
        >
          <div className="flex items-center gap-2 md:gap-3 mb-2">
            <div className="p-1.5 md:p-2 bg-blue-500/20 rounded-lg">
              <MapPin className="w-4 h-4 md:w-5 md:h-5 text-blue-400" />
            </div>
            <span className="text-xs md:text-sm text-gray-400">GPS Position</span>
          </div>
          <div className="text-sm md:text-lg font-semibold">
            {currentLocation ? (
              <div className="space-y-0.5 md:space-y-1">
                <div className="text-blue-400 font-mono text-xs md:text-sm">
                  {currentLocation.lat.toFixed(6)}°
                </div>
                <div className="text-cyan-400 font-mono text-xs md:text-sm">
                  {currentLocation.lng.toFixed(6)}°
                </div>
              </div>
            ) : (
              <div className="text-gray-500 text-sm">Waiting for GPS...</div>
            )}
          </div>
        </motion.div>

        {/* Speed */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 backdrop-blur-xl rounded-xl md:rounded-2xl p-4 md:p-6 border border-white/10"
        >
          <div className="flex items-center gap-2 md:gap-3 mb-2">
            <div className="p-1.5 md:p-2 bg-green-500/20 rounded-lg">
              <Gauge className="w-4 h-4 md:w-5 md:h-5 text-green-400" />
            </div>
            <span className="text-xs md:text-sm text-gray-400">Speed</span>
          </div>
          <div className="text-xl md:text-2xl font-bold text-green-400">
            {currentLocation ? formatSpeed(currentLocation.speed) : '0 km/h'}
          </div>
        </motion.div>

        {/* Accuracy with Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`bg-gradient-to-br ${accuracyStatus?.bg || 'from-gray-500/20 to-gray-600/20'} backdrop-blur-xl rounded-xl md:rounded-2xl p-4 md:p-6 border border-white/10`}
        >
          <div className="flex items-center gap-2 md:gap-3 mb-2">
            <div className="p-1.5 md:p-2 bg-purple-500/20 rounded-lg">
              <Target className="w-4 h-4 md:w-5 md:h-5 text-purple-400" />
            </div>
            <span className="text-xs md:text-sm text-gray-400">Accuracy</span>
          </div>
          <div className="space-y-1">
            <div className={`text-xl md:text-2xl font-bold ${accuracyStatus?.color || 'text-gray-400'}`}>
              {currentLocation ? `±${currentLocation.accuracy.toFixed(0)}m` : 'N/A'}
            </div>
            {accuracyStatus && (
              <div className={`text-xs ${accuracyStatus.color}`}>
                {accuracyStatus.label}
              </div>
            )}
          </div>
        </motion.div>

        {/* Distance Today */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500/20 to-red-500/20 backdrop-blur-xl rounded-xl md:rounded-2xl p-4 md:p-6 border border-white/10"
        >
          <div className="flex items-center gap-2 md:gap-3 mb-2">
            <div className="p-1.5 md:p-2 bg-orange-500/20 rounded-lg">
              <Activity className="w-4 h-4 md:w-5 md:h-5 text-orange-400" />
            </div>
            <span className="text-xs md:text-sm text-gray-400">Distance</span>
          </div>
          <div className="text-xl md:text-2xl font-bold text-orange-400">{formatDistance(todayDistance)}</div>
        </motion.div>

        {/* Points Tracked */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 backdrop-blur-xl rounded-xl md:rounded-2xl p-4 md:p-6 border border-white/10"
        >
          <div className="flex items-center gap-2 md:gap-3 mb-2">
            <div className="p-1.5 md:p-2 bg-purple-500/20 rounded-lg">
              <Navigation className="w-4 h-4 md:w-5 md:h-5 text-purple-400" />
            </div>
            <span className="text-xs md:text-sm text-gray-400">Points</span>
          </div>
          <div className="text-xl md:text-2xl font-bold text-purple-400">{totalPoints}</div>
        </motion.div>
      </div>

      {/* Map - Full height on mobile */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.5 }}
        className="flex-1 min-h-0 bg-gray-900/50 backdrop-blur-xl rounded-xl md:rounded-2xl p-2 md:p-4 border border-white/10 shadow-2xl"
      >
        <MapComponent
          currentLocation={currentLocation}
          route={route}
          vehicleType={settings.selectedVehicle}
          mapView={settings.mapView}
          autoCenter={settings.autoCenterMap}
          className="h-full min-h-[400px] md:min-h-0"
        />
      </motion.div>

      {/* Last Update - Mobile friendly */}
      {currentLocation && (
        <div className="text-center text-xs md:text-sm text-gray-500">
          Last updated: {format(new Date(currentLocation.timestamp), 'PPpp')}
        </div>
      )}
    </div>
  );
}