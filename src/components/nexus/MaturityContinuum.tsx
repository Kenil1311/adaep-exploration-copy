import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface MaturityContinuumProps {
  currentLevel: 1 | 2 | 3 | 4;
  score: number;
  showDetails?: boolean;
}

const levels = [
  { 
    level: 1, 
    name: 'Emerging', 
    range: '40-54',
    description: 'Building foundational capabilities',
    color: 'from-red-500 to-orange-500',
    glowColor: 'shadow-red-500/40',
  },
  { 
    level: 2, 
    name: 'Developing', 
    range: '55-69',
    description: 'Strengthening core processes',
    color: 'from-amber-500 to-yellow-500',
    glowColor: 'shadow-amber-500/40',
  },
  { 
    level: 3, 
    name: 'Established', 
    range: '70-84',
    description: 'Demonstrating consistent excellence',
    color: 'from-teal-500 to-cyan-500',
    glowColor: 'shadow-teal-500/40',
  },
  { 
    level: 4, 
    name: 'Role Model', 
    range: '85-100',
    description: 'Setting global benchmarks',
    color: 'from-green-500 to-emerald-500',
    glowColor: 'shadow-green-500/40',
  },
];

export default function MaturityContinuum({
  currentLevel,
  score,
  showDetails = true,
}: MaturityContinuumProps) {
  const currentLevelData = useMemo(() => 
    levels.find(l => l.level === currentLevel) || levels[0],
    [currentLevel]
  );

  // Calculate position within the current level range
  const getPositionInRange = () => {
    const ranges = [[40, 54], [55, 69], [70, 84], [85, 100]];
    const [min, max] = ranges[currentLevel - 1];
    return ((score - min) / (max - min)) * 100;
  };

  const positionInLevel = getPositionInRange();

  return (
    <motion.div
      className="w-full space-y-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Progress bar container */}
      <div className="relative h-12 rounded-xl bg-muted/30 overflow-hidden border border-border/50">
        {/* Level segments */}
        <div className="absolute inset-0 flex">
          {levels.map((level, i) => (
            <motion.div
              key={level.level}
              className={`
                relative flex-1 flex items-center justify-center
                border-r border-border/30 last:border-r-0
                ${level.level < currentLevel ? 'opacity-50' : ''}
                ${level.level === currentLevel ? '' : 'opacity-30'}
              `}
              initial={{ opacity: 0 }}
              animate={{ opacity: level.level <= currentLevel ? 1 : 0.3 }}
              transition={{ delay: i * 0.1 }}
            >
              {/* Fill for completed levels */}
              {level.level < currentLevel && (
                <motion.div
                  className={`absolute inset-0 bg-gradient-to-r ${level.color} opacity-40`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  style={{ transformOrigin: 'left' }}
                />
              )}
              
              {/* Current level partial fill */}
              {level.level === currentLevel && (
                <motion.div
                  className={`absolute inset-y-0 left-0 bg-gradient-to-r ${level.color}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${positionInLevel}%` }}
                  transition={{ delay: (currentLevel - 1) * 0.15 + 0.3, duration: 0.8, ease: "easeOut" }}
                />
              )}

              {/* Level label */}
              <span className="relative z-10 text-xs font-medium text-foreground/80">
                L{level.level}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Current position marker */}
        <motion.div
          className="absolute top-0 bottom-0 w-1"
          style={{
            left: `${((currentLevel - 1) * 25) + (positionInLevel * 0.25)}%`,
          }}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1, type: "spring" }}
        >
          <div className={`h-full w-full bg-white shadow-lg ${currentLevelData.glowColor}`} />
          <motion.div
            className="absolute -top-6 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-background/90 border border-border text-xs font-bold whitespace-nowrap"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2 }}
          >
            {score.toFixed(1)}
          </motion.div>
        </motion.div>
      </div>

      {/* Level labels below */}
      <div className="flex">
        {levels.map((level, i) => (
          <motion.div
            key={level.level}
            className={`
              flex-1 text-center px-1
              ${level.level === currentLevel ? 'opacity-100' : 'opacity-50'}
            `}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: level.level === currentLevel ? 1 : 0.5, y: 0 }}
            transition={{ delay: 0.5 + i * 0.1 }}
          >
            <div className={`
              text-xs font-semibold
              ${level.level === currentLevel ? 'text-primary' : 'text-muted-foreground'}
            `}>
              {level.name}
            </div>
            <div className="text-[10px] text-muted-foreground">
              {level.range}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Current level details */}
      {showDetails && (
        <motion.div
          className={`
            p-4 rounded-xl border border-border/50 
            bg-gradient-to-r ${currentLevelData.color} bg-opacity-10
          `}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.8 }}
          style={{
            background: `linear-gradient(135deg, hsl(var(--card)) 0%, hsl(var(--card)) 100%)`,
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded-full text-xs font-bold bg-gradient-to-r ${currentLevelData.color} text-white`}>
                  Level {currentLevel}
                </span>
                <span className="text-sm font-semibold text-foreground">
                  {currentLevelData.name}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {currentLevelData.description}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-gradient-gold">
                {score.toFixed(1)}
              </div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
                Score
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
