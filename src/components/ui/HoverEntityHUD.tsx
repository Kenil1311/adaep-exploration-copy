/**
 * Hover Entity HUD Component
 * 
 * Displays entity name at bottom of screen when hovering over entities.
 * Especially useful for distant entities where labels may not be visible.
 * Positioned just above the perspective switcher.
 */

import { motion, AnimatePresence } from 'framer-motion';

interface HoverEntityHUDProps {
  entityName: string | null;
  entityScore: number | null;
  entityTier?: string | null;
  visible: boolean;
}

export function HoverEntityHUD({ 
  entityName, 
  entityScore, 
  entityTier,
  visible 
}: HoverEntityHUDProps) {
  return (
    <AnimatePresence>
      {visible && entityName && (
        <motion.div
          className="fixed bottom-28 left-0 right-0 flex items-center justify-center z-50 pointer-events-none"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          <div className="bg-background/85 backdrop-blur-xl px-5 py-2.5 rounded-full border border-border/50 shadow-lg">
            <div className="flex items-center gap-3">
              <span className="text-foreground font-medium text-sm max-w-[280px] truncate">
                {entityName}
              </span>
              {entityScore !== null && (
                <span className="text-primary font-semibold text-sm">
                  {entityScore.toFixed(1)}
                </span>
              )}
              {entityTier && (
                <span className="text-xs text-muted-foreground uppercase tracking-wide">
                  {entityTier}
                </span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default HoverEntityHUD;
