import { LocationRecord, DailyStats } from '@/types';
import { format, parseISO, differenceInMinutes, startOfDay, isSameDay } from 'date-fns';

// Haversine formula to calculate distance between two coordinates
export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371000; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

// Calculate total distance from array of location records
export const calculateTotalDistance = (records: LocationRecord[]): number => {
  if (records.length < 2) return 0;

  let total = 0;
  for (let i = 1; i < records.length; i++) {
    const prev = records[i - 1];
    const curr = records[i];
    total += calculateDistance(prev.lat, prev.lng, curr.lat, curr.lng);
  }

  return total;
};

// Format distance for display
export const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${meters.toFixed(0)} m`;
  } else {
    return `${(meters / 1000).toFixed(2)} km`;
  }
};

// Format speed for display
export const formatSpeed = (metersPerSecond: number | null): string => {
  if (metersPerSecond === null || metersPerSecond === 0) {
    return '0 km/h';
  }
  const kmh = metersPerSecond * 3.6;
  return `${kmh.toFixed(1)} km/h`;
};

// Group records by date
export const groupRecordsByDate = (records: LocationRecord[]): Map<string, LocationRecord[]> => {
  const grouped = new Map<string, LocationRecord[]>();
  
  records.forEach((record) => {
    const date = format(parseISO(record.timestamp), 'yyyy-MM-dd');
    if (!grouped.has(date)) {
      grouped.set(date, []);
    }
    grouped.get(date)!.push(record);
  });
  
  return grouped;
};

// Calculate daily statistics
export const calculateDailyStats = (records: LocationRecord[]): DailyStats[] => {
  const grouped = groupRecordsByDate(records);
  const stats: DailyStats[] = [];
  
  grouped.forEach((dayRecords, date) => {
    if (dayRecords.length === 0) return;
    
    // Sort by timestamp
    const sorted = [...dayRecords].sort(
      (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    
    // Calculate distance
    const distance = calculateTotalDistance(sorted);
    
    // Calculate time active (difference between first and last record)
    const timeActive =
      sorted.length > 1
        ? differenceInMinutes(parseISO(sorted[sorted.length - 1].timestamp), parseISO(sorted[0].timestamp))
        : 0;
    
    stats.push({
      date,
      distance,
      points: dayRecords.length,
      timeActive,
      startLocation: { lat: sorted[0].lat, lng: sorted[0].lng },
      endLocation: { lat: sorted[sorted.length - 1].lat, lng: sorted[sorted.length - 1].lng },
    });
  });
  
  // Sort by date descending
  stats.sort((a, b) => b.date.localeCompare(a.date));
  
  return stats;
};

// Get records for specific date
export const getRecordsForDate = (records: LocationRecord[], date: Date): LocationRecord[] => {
  return records.filter((record) => isSameDay(parseISO(record.timestamp), date));
};

// Get last 7 days of data
export const getLast7Days = (): string[] => {
  const days: string[] = [];
  for (let i = 0; i < 7; i++) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    days.push(format(date, 'yyyy-MM-dd'));
  }
  return days.reverse();
};

// Calculate statistics for a time period
export const calculatePeriodStats = (
  records: LocationRecord[]
): {
  totalDistance: number;
  totalPoints: number;
  avgSpeed: number;
  maxSpeed: number;
} => {
  const totalDistance = calculateTotalDistance(records);
  const totalPoints = records.length;
  
  const speeds = records
    .map((r) => r.speed)
    .filter((s): s is number => s !== null && s > 0);
  
  const avgSpeed = speeds.length > 0 ? speeds.reduce((a, b) => a + b, 0) / speeds.length : 0;
  const maxSpeed = speeds.length > 0 ? Math.max(...speeds) : 0;
  
  return {
    totalDistance,
    totalPoints,
    avgSpeed,
    maxSpeed,
  };
};
