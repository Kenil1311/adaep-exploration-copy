import { motion } from 'framer-motion';
import { Gauge, DollarSign, Zap, Users } from 'lucide-react';

export type InitiativeLens = 'score' | 'budget' | 'impact' | 'team-size';

interface InitiativeLensSwitcherProps {
  lens: InitiativeLens;
  onLensChange: (lens: InitiativeLens) => void;
}

export default function InitiativeLensSwitcher({ lens, onLensChange }: InitiativeLensSwitcherProps) {
  const options = [
    { id: 'score' as InitiativeLens, label: 'Score', icon: Gauge },
    { id: 'budget' as InitiativeLens, label: 'Budget', icon: DollarSign },
    { id: 'impact' as InitiativeLens, label: 'Impact', icon: Zap },
    { id: 'team-size' as InitiativeLens, label: 'Team', icon: Users },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="fixed top-24 right-6 z-40"
    >
      <div className="bg-background/80 backdrop-blur-xl border border-border/50 rounded-xl p-2 shadow-lg">
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2 px-2">
          Size by
        </p>
        <div className="flex flex-col gap-1">
          {options.map((option) => {
            const Icon = option.icon;
            const isActive = lens === option.id;

            return (
              <motion.button
                key={option.id}
                onClick={() => onLensChange(option.id)}
                className={`relative flex items-center gap-2 px-3 py-1.5 rounded-lg transition-all duration-300 ${
                  isActive
                    ? 'text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground hover:bg-accent/20'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                {isActive && (
                  <motion.div
                    layoutId="lens-active"
                    className="absolute inset-0 bg-primary rounded-lg"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                
                <Icon className={`w-3.5 h-3.5 relative z-10 ${isActive ? 'text-primary-foreground' : ''}`} />
                <span className="text-xs font-medium relative z-10 whitespace-nowrap">
                  {option.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
