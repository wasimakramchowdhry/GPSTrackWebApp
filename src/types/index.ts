// GPS Location Record
export interface LocationRecord {
  timestamp: string;
  lat: number;
  lng: number;
  accuracy: number;
  speed: number | null;
}

// Vehicle Type
export type VehicleType =
  | 'pickup'
  | 'mini-truck'
  | 'panel-van'
  | 'box-truck'
  | 'flatbed'
  | 'tipper'
  | 'reefer'
  | 'tanker'
  | 'car-carrier'
  | 'lowboy'
  | 'container-20ft'
  | 'container-40ft'
  | 'semi-trailer'
  | 'road-train'
  | 'heavy-haulage'
  | 'garbage'
  | 'fire-truck'
  | 'cement-mixer'
  | 'logging'
  | 'arrow';

// Vehicle Info
export interface VehicleInfo {
  id: VehicleType;
  name: string;
  icon: string;
  capacity?: string;
}

// Map View Type
export type MapViewType = 'standard' | 'satellite';

// Settings
export interface AppSettings {
  deviceId: string;
  updateInterval: number; // seconds
  selectedVehicle: VehicleType;
  mapView: MapViewType;
  autoCenterMap: boolean;
  theme: 'light' | 'dark';
}

// Tracking Data
export interface TrackingData {
  deviceId: string;
  records: LocationRecord[];
}

// Daily Statistics
export interface DailyStats {
  date: string;
  distance: number;
  points: number;
  timeActive: number; // minutes
  startLocation?: { lat: number; lng: number };
  endLocation?: { lat: number; lng: number };
}
