import { motion } from 'framer-motion';
import { Target, Cpu, Heart } from 'lucide-react';
import type { InitiativePerspective } from '@/data/initiativeData';
import { awardTypeInfo } from '@/data/initiativeData';

interface InitiativePerspectiveSwitcherProps {
  perspective: InitiativePerspective;
  onPerspectiveChange: (perspective: InitiativePerspective) => void;
}

export default function InitiativePerspectiveSwitcher({ 
  perspective, 
  onPerspectiveChange,
}: InitiativePerspectiveSwitcherProps) {

  const options: { id: InitiativePerspective; label: string; icon: typeof Target; color: string }[] = [
    { 
      id: 'strategic-impact', 
      label: awardTypeInfo['strategic-impact'].shortName, 
      icon: Target,
      color: awardTypeInfo['strategic-impact'].color,
    },
    { 
      id: 'digital-ai', 
      label: awardTypeInfo['digital-ai'].shortName, 
      icon: Cpu,
      color: awardTypeInfo['digital-ai'].color,
    },
    { 
      id: 'community-family', 
      label: awardTypeInfo['community-family'].shortName, 
      icon: Heart,
      color: awardTypeInfo['community-family'].color,
    },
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
          Select Award Category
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
                  className="w-4 h-4 transition-all duration-300"
                  style={{ 
                    color: isActive ? option.color : undefined,
                    opacity: isActive ? 1 : 0.4,
                  }}
                />
                <span 
                  className={`text-sm font-medium transition-all duration-300 ${
                    isActive 
                      ? 'text-foreground opacity-100 scale-105' 
                      : 'text-muted-foreground/40 group-hover:text-muted-foreground group-hover:opacity-80'
                  }`}
                  style={{ color: isActive ? option.color : undefined }}
                >
                  {option.label}
                </span>
                
                {/* Active indicator dot */}
                {isActive && (
                  <motion.div
                    layoutId="initiative-perspective-indicator"
                    className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full"
                    style={{ backgroundColor: option.color }}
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
