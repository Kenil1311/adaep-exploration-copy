import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, X, ChevronDown } from 'lucide-react';
import { Entity } from '@/data/assessmentData';
import { useMemo } from 'react';

interface SectorInfo {
  id: string;
  name: string;
  color: string;
}

interface HighlightedEntitiesHUDProps {
  entities: Entity[];
  sectorName?: string;
  onEntityClick: (entity: Entity) => void;
  onClose: () => void;
  isVisible: boolean;
  comparisonMode?: boolean;
  getSectorForEntity?: (entity: Entity) => SectorInfo | null;
}

export default function HighlightedEntitiesHUD({
  entities,
  sectorName,
  onEntityClick,
  onClose,
  isVisible,
  comparisonMode = false,
  getSectorForEntity,
}: HighlightedEntitiesHUDProps) {
  const [isCollapsed, setIsCollapsed] = useState(false); // Expanded by default

  // Group entities by sector
  const groupedEntities = useMemo(() => {
    const groups: Record<string, { sector: SectorInfo; entities: Entity[] }> = {};
    
    entities.forEach(entity => {
      const sector = getSectorForEntity?.(entity);
      const key = sector?.id || 'unknown';
      if (!groups[key]) {
        groups[key] = { 
          sector: sector || { id: 'unknown', name: 'Other', color: '#888888' }, 
          entities: [] 
        };
      }
      groups[key].entities.push(entity);
    });
    
    // Sort entities within each group by score
    Object.values(groups).forEach(group => {
      group.entities.sort((a, b) => b.overallScore - a.overallScore);
    });
    
    return groups;
  }, [entities, getSectorForEntity]);

  if (!isVisible || entities.length === 0) return null;

  const hasMultipleSectors = Object.keys(groupedEntities).length > 1;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed top-24 right-6 z-[100] w-72"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
      >
        <div className="bg-background/90 backdrop-blur-xl border border-border/50 rounded-xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-border/30 bg-muted/30">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium text-foreground">
                {comparisonMode ? 'Comparing' : sectorName || 'Highlighted'}
              </span>
              {isCollapsed && (
                <span className="text-xs text-muted-foreground">
                  ({entities.length})
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {/* Collapse toggle */}
              <motion.button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="p-1 rounded-full hover:bg-muted/50 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronDown 
                  className={`w-4 h-4 text-muted-foreground transition-transform duration-300 ${
                    isCollapsed ? 'rotate-180' : ''
                  }`} 
                />
              </motion.button>
              {/* Close button */}
              <motion.button
                onClick={onClose}
                className="p-1 rounded-full hover:bg-muted/50 transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <X className="w-4 h-4 text-muted-foreground" />
              </motion.button>
            </div>
          </div>

          {/* Collapsible Content */}
          <AnimatePresence initial={false}>
            {!isCollapsed && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeInOut' }}
              >
                {/* Entity List - Grouped by Sector */}
                <div className="max-h-64 overflow-y-auto p-2">
                  {Object.entries(groupedEntities).map(([sectorId, group], groupIndex) => (
                    <div key={sectorId} className={groupIndex > 0 ? 'mt-3' : ''}>
                      {/* Sector header - only show if multiple sectors */}
                      {hasMultipleSectors && (
                        <div className="flex items-center gap-2 px-3 py-1.5 mb-1">
                          <div 
                            className="w-2 h-2 rounded-full flex-shrink-0" 
                            style={{ backgroundColor: group.sector.color }} 
                          />
                          <span className="text-xs font-medium text-muted-foreground truncate">
                            {group.sector.name}
                          </span>
                        </div>
                      )}
                      
                      {/* Entities in this sector */}
                      <div className="space-y-0.5">
                        {group.entities.map((entity, index) => (
                          <motion.button
                            key={entity.id}
                            onClick={() => onEntityClick(entity)}
                            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted/50 transition-colors text-left group"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: (groupIndex * group.entities.length + index) * 0.03 }}
                            whileHover={{ x: 4 }}
                          >
                            {/* Color bar indicator */}
                            <div 
                              className="w-1 h-6 rounded flex-shrink-0" 
                              style={{ backgroundColor: group.sector.color }} 
                            />
                            
                            {/* Entity info */}
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                                {entity.name}
                              </p>
                            </div>
                            
                            {/* Score */}
                            <span className="text-sm font-semibold text-primary flex-shrink-0">
                              {entity.overallScore.toFixed(1)}
                            </span>
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="px-4 py-2 border-t border-border/30 bg-muted/20">
                  <p className="text-xs text-muted-foreground text-center">
                    {entities.length} {entities.length === 1 ? 'entity' : 'entities'} • Click to focus
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
