import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo } from 'react';
import { Target, Cpu, Heart, BarChart3, Users, Lightbulb, TrendingUp, Network, Search, Zap } from 'lucide-react';
import { getConsultationItemsByCategory, ConsultationItem } from '@/data/consultationItems';

export interface DecisionChip {
  id: string;
  label: string;
  question: string;
  category: 'entity' | 'initiative';
  icon: React.ReactNode;
  color: string;
  consultationItem?: ConsultationItem;
}

interface DecisionChipsProps {
  category: 'entity' | 'initiative';
  onChipSelect: (chip: DecisionChip) => void;
  selectedChipId?: string;
  isVisible: boolean;
}

// Icon mapping from string to component
const iconComponents: Record<string, React.ReactNode> = {
  'BarChart3': <BarChart3 className="w-4 h-4" />,
  'Network': <Network className="w-4 h-4" />,
  'Search': <Search className="w-4 h-4" />,
  'Users': <Users className="w-4 h-4" />,
  'TrendingUp': <TrendingUp className="w-4 h-4" />,
  'Target': <Target className="w-4 h-4" />,
  'Zap': <Zap className="w-4 h-4" />,
  'Heart': <Heart className="w-4 h-4" />,
  'Lightbulb': <Lightbulb className="w-4 h-4" />,
  'Cpu': <Cpu className="w-4 h-4" />,
};

function HorizontalChip({ 
  chip, 
  index, 
  isSelected,
  onSelect,
  isHovered,
  onHover,
}: { 
  chip: DecisionChip; 
  index: number; 
  isSelected: boolean;
  onSelect: () => void;
  isHovered: boolean;
  onHover: (hovered: boolean) => void;
}) {
  return (
    <motion.button
      className={`
        flex items-center gap-2 px-3 py-2 rounded-full
        text-xs font-medium whitespace-nowrap
        backdrop-blur-md border transition-all duration-300
        ${isSelected 
          ? 'border-primary bg-primary/20 text-primary shadow-lg shadow-primary/30' 
          : isHovered
          ? 'border-primary/50 bg-background/80 text-foreground'
          : 'border-border/50 bg-background/60 text-muted-foreground hover:text-foreground'
        }
      `}
      initial={{ opacity: 0, y: 10 }}
      animate={{ 
        opacity: 1, 
        y: 0,
        scale: isSelected ? 1.05 : isHovered ? 1.02 : 1,
      }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ 
        delay: index * 0.06,
        type: "spring",
        stiffness: 300,
        damping: 25,
      }}
      onClick={onSelect}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
    >
      <span className={`bg-gradient-to-r ${chip.color} bg-clip-text text-transparent`}>
        {chip.icon}
      </span>
      <span>{chip.label}</span>
      
      {/* Glow effect when selected */}
      {isSelected && (
        <motion.div
          className="absolute inset-0 rounded-full -z-10"
          style={{
            background: `radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)`,
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.4, 0.2, 0.4],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
          }}
        />
      )}
    </motion.button>
  );
}

export default function DecisionChips({ 
  category, 
  onChipSelect, 
  selectedChipId,
  isVisible,
}: DecisionChipsProps) {
  const [hoveredChipId, setHoveredChipId] = useState<string | null>(null);
  
  // Generate chips from consultation items data
  const chips: DecisionChip[] = useMemo(() => {
    const items = getConsultationItemsByCategory(category);
    return items.map(item => ({
      id: item.id,
      label: item.chipLabel,
      question: item.exampleQuestions[0] || item.type,
      category: item.category,
      icon: iconComponents[item.chipIcon] || <Target className="w-4 h-4" />,
      color: item.chipColor,
      consultationItem: item,
    }));
  }, [category]);

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.div
          className="w-full"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.3 }}
        >
          {/* Category label */}
          <motion.p
            className="text-xs text-muted-foreground text-center mb-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {category === 'entity' ? 'Entity Awards' : 'Initiative Awards'}
          </motion.p>
          
          {/* Horizontal scrollable chips container */}
          <div className="flex flex-wrap justify-center gap-2 px-2">
            {chips.map((chip, index) => (
              <HorizontalChip
                key={chip.id}
                chip={chip}
                index={index}
                isSelected={selectedChipId === chip.id}
                onSelect={() => onChipSelect(chip)}
                isHovered={hoveredChipId === chip.id}
                onHover={(hovered) => setHoveredChipId(hovered ? chip.id : null)}
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
