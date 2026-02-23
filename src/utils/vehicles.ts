import { VehicleInfo, VehicleType } from '@/types';
import { Truck, Package, Container, Fuel, Flame, Droplet, Wrench, Navigation } from 'lucide-react';

export const vehicles: VehicleInfo[] = [
  { id: 'arrow', name: 'Simple Arrow', icon: '➤' },
  { id: 'pickup', name: 'Pickup Truck', icon: '🚙', capacity: '1-3 tons' },
  { id: 'mini-truck', name: 'Mini Truck / LCV', icon: '🚚', capacity: '1-4 tons' },
  { id: 'panel-van', name: 'Panel Van', icon: '🚐', capacity: '1-3 tons' },
  { id: 'box-truck', name: 'Box Truck', icon: '📦', capacity: '5-15 tons' },
  { id: 'flatbed', name: 'Flatbed Truck', icon: '🛻', capacity: '10-25 tons' },
  { id: 'tipper', name: 'Tipper / Dump Truck', icon: '🚛', capacity: '10-40 tons' },
  { id: 'reefer', name: 'Refrigerated Truck', icon: '🧊', capacity: '5-20 tons' },
  { id: 'tanker', name: 'Tanker Truck', icon: '🛢️', capacity: '5-50 tons' },
  { id: 'car-carrier', name: 'Car Carrier', icon: '🚗', capacity: '6-12 cars' },
  { id: 'lowboy', name: 'Lowboy Trailer', icon: '🏗️', capacity: '20-120 tons' },
  { id: 'container-20ft', name: 'Container 20ft', icon: '📦', capacity: '24-28 tons' },
  { id: 'container-40ft', name: 'Container 40ft', icon: '📦', capacity: '30-35 tons' },
  { id: 'semi-trailer', name: 'Semi-Trailer Truck', icon: '🚚', capacity: '20-45 tons' },
  { id: 'road-train', name: 'Road Train', icon: '🚛', capacity: '80-200+ tons' },
  { id: 'heavy-haulage', name: 'Heavy Haulage', icon: '🏭', capacity: '50-400 tons' },
  { id: 'garbage', name: 'Garbage Truck', icon: '🗑️', capacity: '5-20 tons' },
  { id: 'fire-truck', name: 'Fire Truck', icon: '🚒', capacity: 'Emergency' },
  { id: 'cement-mixer', name: 'Cement Mixer', icon: '🔄', capacity: '8-14 m³' },
  { id: 'logging', name: 'Logging Truck', icon: '🪵', capacity: '20-40 tons' },
];

export const getVehicleInfo = (type: VehicleType): VehicleInfo => {
  return vehicles.find((v) => v.id === type) || vehicles[0];
};

export const getVehicleIcon = (type: VehicleType): string => {
  return getVehicleInfo(type).icon;
};
