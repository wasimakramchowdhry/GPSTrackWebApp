import { motion } from 'motion/react';
import { Navigation2 } from 'lucide-react';

interface CompassIndicatorProps {
  heading: number; // Degrees from north (0-360)
  speed: number | null; // m/s
}

export function CompassIndicator({ heading, speed }: CompassIndicatorProps) {
  // Only show compass when moving
  const isMoving = speed !== null && speed > 0.5; // > 1.8 km/h

  if (!isMoving) return null;

  // Convert heading to cardinal direction
  const getCardinalDirection = (degrees: number): string => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
  };

  const direction = getCardinalDirection(heading);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      className="absolute top-4 left-4 z-[1000] bg-white/90 backdrop-blur-md rounded-full p-4 shadow-lg border border-gray-200"
    >
      <div className="relative w-16 h-16 flex items-center justify-center">
        {/* Compass Circle */}
        <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full" />
        
        {/* North indicator */}
        <div className="absolute top-1 left-1/2 transform -translate-x-1/2 text-xs font-bold text-blue-600">
          N
        </div>

        {/* Heading arrow */}
        <motion.div
          animate={{ rotate: heading }}
          transition={{ type: 'spring', stiffness: 100, damping: 15 }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <Navigation2 className="w-8 h-8 text-blue-600" fill="currentColor" />
        </motion.div>

        {/* Cardinal direction label */}
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-2 py-1 rounded text-xs font-bold whitespace-nowrap">
          {direction} {Math.round(heading)}°
        </div>
      </div>
    </motion.div>
  );
}
