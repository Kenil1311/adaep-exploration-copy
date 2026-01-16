import { motion } from 'framer-motion';

interface WarpOverlayProps {
  flashIntensity: number;
  tunnelIntensity: number;
}

export function WarpOverlay({ flashIntensity, tunnelIntensity }: WarpOverlayProps) {
  const isVisible = flashIntensity > 0.01 || tunnelIntensity > 0.01;
  
  if (!isVisible) return null;

  return (
    <motion.div
      className="fixed inset-0 pointer-events-none z-40"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.1 }}
    >
      {/* Dark vignette tunnel effect - intensifies toward edges */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, 
            transparent 0%,
            transparent ${20 - tunnelIntensity * 10}%,
            rgba(0, 10, 30, ${tunnelIntensity * 0.3}) 40%,
            rgba(0, 5, 20, ${tunnelIntensity * 0.6}) 60%,
            rgba(0, 0, 15, ${tunnelIntensity * 0.85}) 80%,
            rgba(0, 0, 10, ${tunnelIntensity * 0.95}) 100%
          )`,
        }}
      />

      {/* Blue/purple glow ring at tunnel edge */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, 
            transparent 0%,
            transparent 25%,
            rgba(60, 100, 255, ${tunnelIntensity * 0.15}) 45%,
            rgba(100, 80, 255, ${tunnelIntensity * 0.25}) 55%,
            rgba(60, 40, 200, ${tunnelIntensity * 0.15}) 70%,
            transparent 85%
          )`,
        }}
      />
      
      {/* White flash at peak - radiates from center */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at center, 
            rgba(255, 255, 255, ${flashIntensity}) 0%, 
            rgba(230, 240, 255, ${flashIntensity * 0.9}) 15%,
            rgba(200, 220, 255, ${flashIntensity * 0.7}) 30%,
            rgba(150, 180, 255, ${flashIntensity * 0.4}) 50%,
            rgba(100, 130, 220, ${flashIntensity * 0.15}) 70%,
            transparent 90%
          )`,
        }}
      />
      
      {/* Radial speed lines - streak effect */}
      {tunnelIntensity > 0.15 && (
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            opacity: tunnelIntensity * 0.5,
          }}
        >
          <div
            className="absolute inset-[-100%] w-[300%] h-[300%]"
            style={{
              background: `repeating-conic-gradient(
                from 0deg at 50% 50%,
                transparent 0deg,
                rgba(200, 220, 255, 0.03) 0.3deg,
                transparent 0.6deg
              )`,
              transform: 'translate(-33.3%, -33.3%)',
            }}
          />
        </div>
      )}

      {/* Motion blur lines - more pronounced during peak */}
      {tunnelIntensity > 0.3 && (
        <div
          className="absolute inset-0"
          style={{
            background: `repeating-conic-gradient(
              from 0deg at 50% 50%,
              transparent 0deg,
              rgba(255, 255, 255, ${tunnelIntensity * 0.02}) 1deg,
              transparent 2deg
            )`,
            opacity: tunnelIntensity,
          }}
        />
      )}
    </motion.div>
  );
}
