import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface ImpactGaugeProps {
  driversScore: number;
  acceleratorsScore: number;
  outcomesScore: number;
  showLabels?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

interface GaugeRingProps {
  score: number;
  maxScore: number;
  weight: string;
  label: string;
  color: string;
  radius: number;
  strokeWidth: number;
  delay: number;
}

function GaugeRing({ 
  score, 
  maxScore, 
  weight, 
  label, 
  color, 
  radius, 
  strokeWidth,
  delay 
}: GaugeRingProps) {
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(score / maxScore, 1);
  const strokeDashoffset = circumference * (1 - percentage);

  return (
    <g>
      {/* Background ring */}
      <circle
        cx="50%"
        cy="50%"
        r={radius}
        fill="none"
        stroke="hsl(var(--muted))"
        strokeWidth={strokeWidth}
        strokeOpacity={0.3}
      />
      
      {/* Animated foreground ring */}
      <motion.circle
        cx="50%"
        cy="50%"
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset }}
        transition={{ 
          duration: 1.5, 
          delay,
          ease: "easeOut" 
        }}
        style={{
          filter: `drop-shadow(0 0 6px ${color}50)`,
          transformOrigin: 'center',
          transform: 'rotate(-90deg)',
        }}
      />
    </g>
  );
}

export default function ImpactGauge({
  driversScore,
  acceleratorsScore,
  outcomesScore,
  showLabels = true,
  size = 'md',
}: ImpactGaugeProps) {
  const dimensions = useMemo(() => {
    switch (size) {
      case 'sm': return { width: 120, height: 120 };
      case 'lg': return { width: 200, height: 200 };
      default: return { width: 160, height: 160 };
    }
  }, [size]);

  const center = dimensions.width / 2;
  
  // Ring configurations (outer to inner)
  const rings = useMemo(() => [
    {
      score: driversScore,
      maxScore: 100,
      weight: '45%',
      label: 'Drivers',
      color: 'hsl(43, 74%, 49%)', // Gold
      radius: center - 12,
      strokeWidth: 8,
      delay: 0,
    },
    {
      score: outcomesScore,
      maxScore: 100,
      weight: '50%',
      label: 'Outcomes',
      color: 'hsl(142, 71%, 45%)', // Green
      radius: center - 28,
      strokeWidth: 8,
      delay: 0.2,
    },
    {
      score: acceleratorsScore,
      maxScore: 100,
      weight: '5%',
      label: 'Accelerators',
      color: 'hsl(173, 80%, 40%)', // Teal
      radius: center - 44,
      strokeWidth: 8,
      delay: 0.4,
    },
  ], [driversScore, acceleratorsScore, outcomesScore, center]);

  // Calculate weighted overall score
  const overallScore = useMemo(() => 
    (driversScore * 0.45) + (acceleratorsScore * 0.05) + (outcomesScore * 0.50),
    [driversScore, acceleratorsScore, outcomesScore]
  );

  return (
    <motion.div
      className="flex flex-col items-center"
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="relative" style={{ width: dimensions.width, height: dimensions.height }}>
        <svg 
          width={dimensions.width} 
          height={dimensions.height}
          viewBox={`0 0 ${dimensions.width} ${dimensions.height}`}
        >
          {rings.map((ring, i) => (
            <GaugeRing key={ring.label} {...ring} />
          ))}
        </svg>

        {/* Center score */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <motion.span
            className="text-2xl font-bold text-gradient-gold"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 1, type: "spring" }}
          >
            {overallScore.toFixed(1)}
          </motion.span>
          <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
            Weighted
          </span>
        </motion.div>
      </div>

      {/* Legend */}
      {showLabels && (
        <motion.div
          className="flex flex-wrap justify-center gap-3 mt-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          {rings.map((ring) => (
            <div key={ring.label} className="flex items-center gap-1.5 text-xs">
              <span 
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: ring.color }}
              />
              <span className="text-muted-foreground">
                {ring.label}
              </span>
              <span className="text-foreground font-medium">
                {ring.score.toFixed(1)}
              </span>
              <span className="text-muted-foreground/60 text-[10px]">
                ({ring.weight})
              </span>
            </div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
