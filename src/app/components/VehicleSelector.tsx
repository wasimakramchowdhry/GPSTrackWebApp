import { motion } from 'motion/react';
import { VehicleType } from '@/types';
import { vehicles } from '@/utils/vehicles';
import { Check } from 'lucide-react';

interface VehicleSelectorProps {
  selected: VehicleType;
  onChange: (vehicle: VehicleType) => void;
}

export function VehicleSelector({ selected, onChange }: VehicleSelectorProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
      {vehicles.map((vehicle, index) => {
        const isSelected = selected === vehicle.id;
        
        return (
          <motion.button
            key={vehicle.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.02 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onChange(vehicle.id)}
            className={`
              relative p-4 rounded-xl border-2 transition-all
              ${
                isSelected
                  ? 'border-blue-500 bg-blue-500/20'
                  : 'border-white/10 bg-gray-800/50 hover:border-white/30'
              }
            `}
          >
            {isSelected && (
              <div className="absolute top-2 right-2 bg-blue-500 rounded-full p-1">
                <Check className="w-3 h-3 text-white" />
              </div>
            )}
            
            <div className="text-4xl mb-2">{vehicle.icon}</div>
            <div className="text-xs font-medium text-gray-300 text-center">{vehicle.name}</div>
            {vehicle.capacity && (
              <div className="text-xs text-gray-500 text-center mt-1">{vehicle.capacity}</div>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
