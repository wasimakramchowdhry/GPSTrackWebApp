import { motion } from 'motion/react';

interface GPSSignalIndicatorProps {
  accuracy: number | null;
  isTracking: boolean;
}

export function GPSSignalIndicator({ accuracy, isTracking }: GPSSignalIndicatorProps) {
  if (!isTracking) return null;

  // Calculate signal strength based on accuracy
  const getSignalStrength = (acc: number | null): number => {
    if (!acc) return 0;
    if (acc < 10) return 4; // Excellent - 4 bars
    if (acc < 30) return 3; // Good - 3 bars
    if (acc < 50) return 2; // Fair - 2 bars
    if (acc < 100) return 1; // Poor - 1 bar
    return 0; // No signal
  };

  const strength = getSignalStrength(accuracy);
  const bars = [
    { height: 'h-2', active: strength >= 1 },
    { height: 'h-3', active: strength >= 2 },
    { height: 'h-4', active: strength >= 3 },
    { height: 'h-5', active: strength >= 4 },
  ];

  const getColor = () => {
    if (strength === 4) return 'bg-green-500';
    if (strength === 3) return 'bg-yellow-500';
    if (strength === 2) return 'bg-orange-500';
    if (strength === 1) return 'bg-red-500';
    return 'bg-gray-400';
  };

  const getLabel = () => {
    if (strength === 4) return 'Excellent';
    if (strength === 3) return 'Good';
    if (strength === 2) return 'Fair';
    if (strength === 1) return 'Poor';
    return 'No Signal';
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-2"
    >
      {/* Signal bars */}
      <div className="flex items-end gap-0.5">
        {bars.map((bar, index) => (
          <motion.div
            key={index}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: bar.active ? 1 : 0.3 }}
            transition={{ delay: index * 0.05 }}
            className={`w-1.5 ${bar.height} rounded-sm ${
              bar.active ? getColor() : 'bg-gray-600'
            }`}
          />
        ))}
      </div>

      {/* Label */}
      <span className={`text-xs font-medium ${
        strength === 4 ? 'text-green-400' :
        strength === 3 ? 'text-yellow-400' :
        strength === 2 ? 'text-orange-400' :
        strength === 1 ? 'text-red-400' :
        'text-gray-400'
      }`}>
        {getLabel()}
      </span>
    </motion.div>
  );
}
