import { AppSettings, MapViewType, VehicleType } from '@/types';
import { VehicleSelector } from './VehicleSelector';
import { Switch } from '@/app/components/ui/switch';
import { Label } from '@/app/components/ui/label';
import { Button } from '@/app/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { Download, Trash2, Map, Moon, Sun } from 'lucide-react';
import { motion } from 'motion/react';
import { exportAsJSON, exportAsCSV, clearAllData } from '@/utils/storage';
import { toast } from 'sonner';

interface SettingsPanelProps {
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
}

export function SettingsPanel({ settings, onSettingsChange }: SettingsPanelProps) {
  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all tracking data? This cannot be undone.')) {
      clearAllData();
      toast.success('All data cleared successfully');
    }
  };

  const handleExportJSON = () => {
    exportAsJSON();
    toast.success('Data exported as JSON');
  };

  const handleExportCSV = () => {
    exportAsCSV();
    toast.success('Data exported as CSV');
  };

  return (
    <div className="h-full overflow-auto p-6 space-y-8">
      {/* Vehicle Selection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-4"
      >
        <h3 className="text-xl font-semibold text-gray-200">Select Vehicle Icon</h3>
        <VehicleSelector
          selected={settings.selectedVehicle}
          onChange={(vehicle: VehicleType) =>
            onSettingsChange({ ...settings, selectedVehicle: vehicle })
          }
        />
      </motion.div>

      {/* Map Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 space-y-4"
      >
        <h3 className="text-xl font-semibold text-gray-200 flex items-center gap-2">
          <Map className="w-5 h-5" />
          Map Settings
        </h3>

        <div className="flex items-center justify-between">
          <Label htmlFor="map-view" className="text-gray-300">
            Map View
          </Label>
          <Select
            value={settings.mapView}
            onValueChange={(value: MapViewType) => onSettingsChange({ ...settings, mapView: value })}
          >
            <SelectTrigger id="map-view" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="satellite">Satellite</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="auto-center" className="text-gray-300">
            Auto-center Map
          </Label>
          <Switch
            id="auto-center"
            checked={settings.autoCenterMap}
            onCheckedChange={(checked) => onSettingsChange({ ...settings, autoCenterMap: checked })}
          />
        </div>
      </motion.div>

      {/* Update Interval */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 space-y-4"
      >
        <h3 className="text-xl font-semibold text-gray-200">Update Interval</h3>
        <div className="flex items-center justify-between">
          <Label htmlFor="update-interval" className="text-gray-300">
            GPS Update Interval
          </Label>
          <Select
            value={settings.updateInterval.toString()}
            onValueChange={(value) =>
              onSettingsChange({ ...settings, updateInterval: parseInt(value) })
            }
          >
            <SelectTrigger id="update-interval" className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1">1 sec</SelectItem>
              <SelectItem value="5">5 sec</SelectItem>
              <SelectItem value="10">10 sec</SelectItem>
              <SelectItem value="30">30 sec</SelectItem>
              <SelectItem value="60">1 min</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Theme */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 space-y-4"
      >
        <h3 className="text-xl font-semibold text-gray-200">Theme</h3>
        <div className="flex items-center justify-between">
          <Label htmlFor="theme" className="text-gray-300 flex items-center gap-2">
            {settings.theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            {settings.theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
          </Label>
          <Switch
            id="theme"
            checked={settings.theme === 'dark'}
            onCheckedChange={(checked) =>
              onSettingsChange({ ...settings, theme: checked ? 'dark' : 'light' })
            }
          />
        </div>
      </motion.div>

      {/* Data Management */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-white/10 space-y-4"
      >
        <h3 className="text-xl font-semibold text-gray-200">Data Management</h3>

        <div className="space-y-3">
          <Button onClick={handleExportJSON} className="w-full" variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export as JSON
          </Button>

          <Button onClick={handleExportCSV} className="w-full" variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export as CSV
          </Button>

          <Button onClick={handleClearData} className="w-full" variant="destructive">
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All Data
          </Button>
        </div>

        <div className="text-xs text-gray-500 text-center pt-4">
          Device ID: {settings.deviceId.slice(0, 20)}...
        </div>
      </motion.div>
    </div>
  );
}
