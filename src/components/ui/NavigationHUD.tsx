import { motion, AnimatePresence } from 'framer-motion';
import { 
  Globe, 
  ChevronUp,
  ChevronDown,
  Settings
} from 'lucide-react';
import { useState } from 'react';
import ScrollSettings from './ScrollSettings';

interface NavigationHUDProps {
  onResetView: () => void;
  onToggleAI: () => void;
  showAI: boolean;
  stats: {
    totalEntities: number;
    avgScore: number;
    topPerformers: number;
    criteria: number;
  };
  onBackToIntro?: () => void;
}

// Excellence Maturity Continuum legend items
const legendItems = [
  { color: '#FFD700', label: 'L4 Leading', range: '80-100' },
  { color: '#C0C0C0', label: 'L3 Advanced', range: '60-80' },
  { color: '#CD7F32', label: 'L2 Progressing', range: '20-60' },
  { color: '#B87333', label: 'L1 Emerging', range: '<20' },
];

export default function NavigationHUD({ onResetView, onToggleAI, showAI, stats, onBackToIntro }: NavigationHUDProps) {
  const [showLegend, setShowLegend] = useState(false);
  const [showScrollSettings, setShowScrollSettings] = useState(false);

  return (
    <>
      {/* Scroll Settings Panel */}
      <AnimatePresence>
        {showScrollSettings && (
          <ScrollSettings onClose={() => setShowScrollSettings(false)} />
        )}
      </AnimatePresence>

      {/* Top Left - Branding (clickable to go back to intro) */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -50 }}
        transition={{ delay: 0.3 }}
        className="fixed top-6 left-6 z-40"
      >
        <button
          onClick={onBackToIntro}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer group"
          title="Back to Introduction"
        >
          <div className="w-10 h-10 rounded-full bg-primary/10 backdrop-blur-sm flex items-center justify-center group-hover:bg-primary/20 transition-colors">
            <Globe className="w-5 h-5 text-primary" />
          </div>
          <div className="text-left">
            <h1 className="text-xs font-semibold text-foreground/90 tracking-tight leading-tight max-w-[200px]">
              Abu Dhabi Awards for Excellence in Government Performance
            </h1>
          </div>
        </button>
      </motion.div>

      {/* Top Right - Legend & Settings */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 50 }}
        transition={{ delay: 0.4 }}
        className="fixed top-6 right-6 z-40 flex items-center gap-2"
      >
        {/* Settings button - opens scroll settings panel */}
        <button
          onClick={() => setShowScrollSettings(!showScrollSettings)}
          className="p-2 rounded-full bg-background/30 backdrop-blur-sm hover:bg-background/50 transition-all text-muted-foreground hover:text-foreground"
          title="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>

        <button
          onClick={() => setShowLegend(!showLegend)}
          className="flex items-center gap-2 px-3 py-2 rounded-full bg-background/30 backdrop-blur-sm hover:bg-background/50 transition-all text-muted-foreground hover:text-foreground"
        >
          <span className="text-xs font-medium">Legend</span>
          {showLegend ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
        
        <AnimatePresence>
          {showLegend && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-12 right-0 space-y-2"
            >
              {/* Excellence Maturity Continuum Levels */}
              {legendItems.map((item, index) => (
                <div 
                  key={index}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-background/30 backdrop-blur-sm"
                >
                  <div 
                    className="w-2 h-2 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[10px] text-muted-foreground/90">{item.label}</span>
                  <span className="text-[9px] text-muted-foreground/60">({item.range})</span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
