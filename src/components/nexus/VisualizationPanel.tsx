import { motion, AnimatePresence } from 'framer-motion';
import { X, BarChart3 } from 'lucide-react';
import SpiderChart from './SpiderChart';
import ImpactGauge from './ImpactGauge';
import MaturityContinuum from './MaturityContinuum';
import { criteria } from '@/data/assessmentData';

interface VisualizationPanelProps {
  isOpen: boolean;
  visualization: 'spider' | 'gauge' | 'maturity' | 'none';
  visualizationData: any;
  title?: string;
  onClose: () => void;
  isBuilding?: boolean; // Shows loading state while AI types
}

// Skeleton component for loading state
function VisualizationSkeleton({ type }: { type: 'spider' | 'gauge' | 'maturity' }) {
  return (
    <div className="relative">
      {/* Shimmer overlay */}
      <div className="absolute inset-0 overflow-hidden rounded-lg">
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          animate={{ x: ['-100%', '100%'] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
        />
      </div>
      
      {type === 'spider' && (
        <div className="h-80 flex items-center justify-center">
          <div className="relative w-56 h-56">
            {/* Hexagonal skeleton */}
            <svg viewBox="0 0 200 200" className="w-full h-full">
              {[0, 1, 2, 3].map((ring) => (
                <motion.polygon
                  key={ring}
                  points="100,20 180,60 180,140 100,180 20,140 20,60"
                  fill="none"
                  stroke="hsl(var(--muted-foreground))"
                  strokeOpacity={0.2 - ring * 0.04}
                  strokeWidth="1"
                  transform={`scale(${1 - ring * 0.2})`}
                  style={{ transformOrigin: 'center' }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: ring * 0.1 }}
                />
              ))}
            </svg>
            <motion.div
              className="absolute inset-0 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <BarChart3 className="w-8 h-8 text-muted-foreground/30" />
            </motion.div>
          </div>
        </div>
      )}
      
      {type === 'gauge' && (
        <div className="flex justify-center py-8">
          <motion.div
            className="w-48 h-24 rounded-t-full bg-muted/20 border border-muted-foreground/20"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
          />
        </div>
      )}
      
      {type === 'maturity' && (
        <div className="space-y-3 py-4">
          {[1, 2, 3, 4].map((level) => (
            <motion.div
              key={level}
              className="h-12 bg-muted/20 rounded-lg border border-muted-foreground/20"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: level * 0.1 }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function VisualizationPanel({
  isOpen,
  visualization,
  visualizationData,
  title,
  onClose,
  isBuilding = false,
}: VisualizationPanelProps) {
  const criteriaLabels = criteria.map(c => ({
    id: c.id,
    name: c.name,
    shortName: c.name.split(' ')[0],
  }));

  if (!isOpen || visualization === 'none' || !visualizationData) return null;

  const getVisualizationTitle = () => {
    switch (visualization) {
      case 'spider':
        return 'Performance Comparison';
      case 'gauge':
        return 'Impact Distribution';
      case 'maturity':
        return 'Maturity Level Progress';
      default:
        return 'Data Visualization';
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-y-0 right-0 z-[140] w-[400px] pointer-events-auto"
        initial={{ x: 400, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 400, opacity: 0 }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
      >
        <div className="h-full bg-background/90 backdrop-blur-xl border-l border-border/50 flex flex-col shadow-2xl">
          {/* Header */}
          <div className="p-4 border-b border-border/30 flex justify-between items-center bg-muted/20">
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.1 }}
                className="p-2 rounded-lg bg-primary/10"
              >
                <BarChart3 className="w-5 h-5 text-primary" />
              </motion.div>
              <div>
                <h3 className="text-lg font-medium text-foreground">
                  {title || getVisualizationTitle()}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {isBuilding ? 'Building visualization...' : 'Interactive data visualization'}
                </p>
              </div>
            </div>
            <motion.button
              onClick={onClose}
              className="p-2 rounded-full bg-muted/50 hover:bg-muted transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </motion.button>
          </div>
          
          {/* Visualization Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {/* Skeleton loading state */}
            <AnimatePresence mode="wait">
              {isBuilding ? (
                <motion.div
                  key="skeleton"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <VisualizationSkeleton type={visualization} />
                </motion.div>
              ) : (
                <motion.div
                  key="content"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                >
                  {visualization === 'spider' && (
                    <div className="h-80">
                      <SpiderChart
                        data={visualizationData.primary}
                        comparisonData={visualizationData.secondary}
                        labels={criteriaLabels}
                        primaryLabel={visualizationData.primaryLabel}
                        secondaryLabel={visualizationData.secondaryLabel}
                      />
                    </div>
                  )}

                  {visualization === 'gauge' && (
                    <div className="flex justify-center">
                      <ImpactGauge
                        driversScore={visualizationData.drivers}
                        acceleratorsScore={visualizationData.accelerators}
                        outcomesScore={visualizationData.outcomes}
                        showLabels={true}
                      />
                    </div>
                  )}

                  {visualization === 'maturity' && (
                    <MaturityContinuum
                      currentLevel={visualizationData.level as 1 | 2 | 3 | 4}
                      score={visualizationData.score}
                      showDetails={true}
                    />
                  )}

                  {/* Legend/info section */}
                  {visualization === 'spider' && visualizationData.secondary && (
                    <motion.div
                      className="mt-6 p-4 rounded-lg bg-muted/30 border border-border/30"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      <p className="text-xs text-muted-foreground">
                        Comparing <span className="text-primary font-medium">{visualizationData.primaryLabel}</span> with{' '}
                        <span className="text-cyan-400 font-medium">{visualizationData.secondaryLabel}</span> across all criteria dimensions.
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
