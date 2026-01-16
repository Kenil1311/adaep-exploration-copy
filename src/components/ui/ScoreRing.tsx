import { motion } from 'framer-motion';

interface ScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  tier: 'top' | 'high' | 'medium' | 'low';
  showLabel?: boolean;
  delay?: number;
}

const tierColors = {
  top: 'stroke-tier-top',
  high: 'stroke-tier-high',
  medium: 'stroke-tier-medium',
  low: 'stroke-tier-low',
};

const tierBgColors = {
  top: 'text-tier-top',
  high: 'text-tier-high',
  medium: 'text-tier-medium',
  low: 'text-tier-low',
};

const ScoreRing = ({ 
  score, 
  size = 120, 
  strokeWidth = 8, 
  tier, 
  showLabel = true,
  delay = 0 
}: ScoreRingProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--border))"
          strokeWidth={strokeWidth}
        />
        {/* Score circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          className={tierColors[tier]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, delay, ease: "easeOut" }}
        />
      </svg>
      {showLabel && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span 
            className={`font-display text-2xl font-bold ${tierBgColors[tier]}`}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: delay + 0.5, duration: 0.3 }}
          >
            {score}
          </motion.span>
          <span className="text-xs text-muted-foreground">Score</span>
        </div>
      )}
    </div>
  );
};

export default ScoreRing;
