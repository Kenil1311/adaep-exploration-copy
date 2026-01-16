import { motion } from 'framer-motion';
import { BarChart2, Building2, TrendingUp } from 'lucide-react';
import type { ExplorationPerspective } from './ExplorationScene';

interface PerspectiveSwitcherProps {
  perspective: ExplorationPerspective;
  onPerspectiveChange: (perspective: ExplorationPerspective) => void;
}

export default function PerspectiveSwitcher({ 
  perspective, 
  onPerspectiveChange,
}: PerspectiveSwitcherProps) {

  const options: { id: ExplorationPerspective; label: string; icon: typeof BarChart2 }[] = [
    { id: 'sectors', label: 'ADGE Sectors', icon: Building2 },
    { id: 'maturity', label: 'Maturity Levels', icon: TrendingUp },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-6 left-0 right-0 z-40 flex justify-center"
    >
      <div className="flex flex-col items-center gap-3">
        {/* Title */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-[10px] uppercase tracking-widest text-muted-foreground/60"
        >
          Select your perspective
        </motion.p>
        
        {/* Options */}
        <div className="flex items-center gap-8">
          {options.map((option) => {
            const Icon = option.icon;
            const isActive = perspective === option.id;

            return (
              <motion.button
                key={option.id}
                onClick={() => onPerspectiveChange(option.id)}
                className="relative flex items-center gap-2 transition-all group"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Icon 
                  className={`w-4 h-4 transition-all duration-300 ${
                    isActive 
                      ? 'text-primary' 
                      : 'text-muted-foreground/40 group-hover:text-muted-foreground'
                  }`} 
                />
                <span 
                  className={`text-sm font-medium transition-all duration-300 ${
                    isActive 
                      ? 'text-foreground opacity-100 scale-105' 
                      : 'text-muted-foreground/40 group-hover:text-muted-foreground group-hover:opacity-80'
                  }`}
                >
                  {option.label}
                </span>
                
                {/* Active indicator dot */}
                {isActive && (
                  <motion.div
                    layoutId="perspective-indicator"
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}