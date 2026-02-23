import { AppSettings, TrackingData, LocationRecord } from '@/types';
import { v4 as uuidv4 } from 'crypto';

const SETTINGS_KEY = 'gps-tracker-settings';
const TRACKING_DATA_KEY = 'gps-tracker-data';

// Generate unique device ID
const generateDeviceId = (): string => {
  return `device-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Default settings
export const getDefaultSettings = (): AppSettings => ({
  deviceId: generateDeviceId(),
  updateInterval: 5, // seconds
  selectedVehicle: 'arrow',
  mapView: 'standard',
  autoCenterMap: true,
  theme: 'dark',
});

// Load settings from localStorage
export const loadSettings = (): AppSettings => {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      const settings = JSON.parse(stored);
      return { ...getDefaultSettings(), ...settings };
    }
  } catch (error) {
    console.error('Error loading settings:', error);
  }
  return getDefaultSettings();
};

// Save settings to localStorage
export const saveSettings = (settings: AppSettings): void => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings:', error);
  }
};

// Load tracking data from localStorage
export const loadTrackingData = (): TrackingData => {
  try {
    const stored = localStorage.getItem(TRACKING_DATA_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading tracking data:', error);
  }
  
  const settings = loadSettings();
  return {
    deviceId: settings.deviceId,
    records: [],
  };
};

// Save tracking data to localStorage
export const saveTrackingData = (data: TrackingData): void => {
  try {
    localStorage.setItem(TRACKING_DATA_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving tracking data:', error);
  }
};

// Add location record
export const addLocationRecord = (record: LocationRecord): void => {
  const data = loadTrackingData();
  data.records.push(record);
  saveTrackingData(data);
};

// Clean old records (older than 7 days)
export const cleanOldRecords = (): number => {
  const data = loadTrackingData();
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  
  const beforeCount = data.records.length;
  data.records = data.records.filter((record) => {
    return new Date(record.timestamp) > sevenDaysAgo;
  });
  const afterCount = data.records.length;
  
  if (beforeCount !== afterCount) {
    saveTrackingData(data);
  }
  
  return beforeCount - afterCount;
};

// Clear all data
export const clearAllData = (): void => {
  const settings = loadSettings();
  const data: TrackingData = {
    deviceId: settings.deviceId,
    records: [],
  };
  saveTrackingData(data);
};

// Export data as JSON
export const exportAsJSON = (): void => {
  const data = loadTrackingData();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `gps-tracking-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

// Export data as CSV
export const exportAsCSV = (): void => {
  const data = loadTrackingData();
  
  if (data.records.length === 0) {
    alert('No data to export');
    return;
  }
  
  // CSV header
  const headers = ['Timestamp', 'Latitude', 'Longitude', 'Accuracy (m)', 'Speed (m/s)'];
  
  // CSV rows
  const rows = data.records.map((record) => [
    record.timestamp,
    record.lat.toFixed(6),
    record.lng.toFixed(6),
    record.accuracy.toFixed(2),
    record.speed?.toFixed(2) || 'N/A',
  ]);
  
  // Combine header and rows
  const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
  
  // Download
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `gps-tracking-${new Date().toISOString().split('T')[0]}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};
