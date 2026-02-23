import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Navigation, BarChart3, Settings, Play, Pause, AlertCircle, CheckCircle } from 'lucide-react';
import { useGPSTracker } from '@/hooks/useGPSTracker';
import { loadSettings, saveSettings, loadTrackingData } from '@/utils/storage';
import { AppSettings } from '@/types';
import { LiveTracker } from './components/LiveTracker';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsPanel } from './components/SettingsPanel';
import { GPSSignalIndicator } from './components/GPSSignalIndicator';
import { Toaster, toast } from 'sonner';

type Tab = 'live' | 'analytics' | 'settings';

export default function App() {
  const [currentTab, setCurrentTab] = useState<Tab>('live');
  const [settings, setSettings] = useState<AppSettings>(loadSettings());
  const gpsTracker = useGPSTracker(settings.updateInterval);

  // Save settings whenever they change
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Show GPS status notifications
  useEffect(() => {
    if (gpsTracker.error) {
      toast.error(gpsTracker.error);
    }
  }, [gpsTracker.error]);

  useEffect(() => {
    if (gpsTracker.permission === 'denied') {
      toast.error('GPS permission denied. Please enable location access in your browser settings.');
    }
  }, [gpsTracker.permission]);

  const tabs = [
    { id: 'live' as Tab, label: 'Live Tracking', icon: Navigation },
    { id: 'analytics' as Tab, label: 'Analytics', icon: BarChart3 },
    { id: 'settings' as Tab, label: 'Settings', icon: Settings },
  ];

  return (
    <div className="size-full bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 text-white flex flex-col overflow-hidden">
      <Toaster position="top-right" richColors theme={settings.theme} />

      {/* Header */}
      <header className="bg-gray-900/50 backdrop-blur-xl border-b border-white/10 px-4 md:px-6 py-3 md:py-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3 md:gap-4">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 md:p-3 rounded-xl"
            >
              <Navigation className="w-5 h-5 md:w-6 md:h-6" />
            </motion.div>
            <div>
              <h1 className="text-lg md:text-2xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                GPS Tracker Pro
              </h1>
              <p className="text-xs md:text-sm text-gray-400 hidden sm:block">Advanced Location Tracking System</p>
            </div>
          </div>

          {/* Tracking Control */}
          <div className="flex items-center gap-3 md:gap-4">
            {/* GPS Signal Indicator */}
            <GPSSignalIndicator 
              accuracy={gpsTracker.currentLocation?.accuracy ?? null}
              isTracking={gpsTracker.isTracking}
            />

            {/* GPS Status */}
            <div className="hidden sm:flex items-center gap-2 px-3 md:px-4 py-2 rounded-lg bg-gray-800/50 border border-white/10">
              {gpsTracker.permission === 'granted' && gpsTracker.isTracking ? (
                <>
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  <span className="text-xs md:text-sm text-green-400">GPS Active</span>
                </>
              ) : gpsTracker.permission === 'denied' ? (
                <>
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  <span className="text-xs md:text-sm text-red-400">Denied</span>
                </>
              ) : gpsTracker.permission === 'unsupported' ? (
                <>
                  <AlertCircle className="w-4 h-4 text-yellow-400" />
                  <span className="text-xs md:text-sm text-yellow-400">Not Supported</span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 bg-gray-500 rounded-full" />
                  <span className="text-xs md:text-sm text-gray-400">GPS Off</span>
                </>
              )}
            </div>

            {/* Start/Stop Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={gpsTracker.toggleTracking}
              disabled={gpsTracker.permission === 'denied' || gpsTracker.permission === 'unsupported'}
              className={`
                flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 rounded-xl font-semibold text-sm md:text-base
                transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed
                ${
                  gpsTracker.isTracking
                    ? 'bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600'
                    : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                }
              `}
            >
              {gpsTracker.isTracking ? (
                <>
                  <Pause className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="hidden sm:inline">Stop</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="hidden sm:inline">Start</span>
                </>
              )}
            </motion.button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-gray-900/30 backdrop-blur-xl border-b border-white/10">
        <div className="flex px-4 md:px-6 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;

            return (
              <motion.button
                key={tab.id}
                onClick={() => setCurrentTab(tab.id)}
                className={`
                  relative px-4 md:px-6 py-3 md:py-4 font-medium transition-colors whitespace-nowrap
                  ${isActive ? 'text-blue-400' : 'text-gray-400 hover:text-gray-200'}
                `}
                whileHover={{ y: -2 }}
                whileTap={{ y: 0 }}
              >
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 md:w-5 md:h-5" />
                  <span className="text-sm md:text-base">{tab.label}</span>
                </div>

                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-500"
                    initial={false}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          {currentTab === 'live' && (
            <motion.div
              key="live"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <LiveTracker currentLocation={gpsTracker.currentLocation} settings={settings} />
            </motion.div>
          )}

          {currentTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <AnalyticsView />
            </motion.div>
          )}

          {currentTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              <SettingsPanel settings={settings} onSettingsChange={setSettings} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}