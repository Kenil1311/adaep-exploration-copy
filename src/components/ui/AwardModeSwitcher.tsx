import { motion } from 'framer-motion';
import { Trophy, Rocket } from 'lucide-react';

export type AwardMode = 'entities' | 'initiatives';

interface AwardModeSwitcherProps {
  mode: AwardMode;
  onModeChange: (mode: AwardMode) => void;
  isWarping?: boolean;
}

export default function AwardModeSwitcher({ mode, onModeChange, isWarping = false }: AwardModeSwitcherProps) {
  const options = [
    { id: 'entities' as AwardMode, label: 'Entity Awards', icon: Trophy },
    { id: 'initiatives' as AwardMode, label: 'Initiative Awards', icon: Rocket },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: isWarping ? 0.5 : 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="fixed top-6 left-0 right-0 z-50 flex justify-center pointer-events-none"
    >
      <div className={`
        flex items-center gap-1 bg-background/80 backdrop-blur-xl border border-border/50 
        rounded-full p-1 shadow-lg pointer-events-auto
        transition-all duration-300
        ${isWarping ? 'scale-95' : ''}
      `}>
        {options.map((option) => {
          const Icon = option.icon;
          const isActive = mode === option.id;

          return (
            <motion.button
              key={option.id}
              onClick={() => !isWarping && onModeChange(option.id)}
              disabled={isWarping}
              className={`
                relative flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 
                ${isActive
                  ? 'text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
                }
                ${isWarping ? 'cursor-not-allowed' : 'cursor-pointer'}
              `}
              whileHover={!isWarping ? { scale: 1.02 } : {}}
              whileTap={!isWarping ? { scale: 0.98 } : {}}
            >
              {/* Active background */}
              {isActive && (
                <motion.div
                  layoutId="award-mode-active"
                  className="absolute inset-0 bg-primary rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              
              {/* Warp glow effect on target button during warp */}
              {isWarping && !isActive && (
                <motion.div
                  className="absolute inset-0 bg-primary/40 rounded-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0.2, 0.5, 0.2] }}
                  transition={{ duration: 0.4, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              
              <Icon className={`w-4 h-4 relative z-10 ${isActive ? 'text-primary-foreground' : ''}`} />
              <span className="text-sm font-medium relative z-10 whitespace-nowrap">
                {option.label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
