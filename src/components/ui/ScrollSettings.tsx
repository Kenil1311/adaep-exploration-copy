import { useState, useEffect, useRef } from 'react';
import { Switch } from '@/components/ui/switch';
import { motion } from 'framer-motion';
import { MousePointer2, Info, Palette } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ScrollSettingsProps {
  onClose: () => void;
}

type ScrollInputType = 'trackpad' | 'mouse' | 'unknown';

function detectScrollInputType(event: WheelEvent): ScrollInputType {
  const absDeltaY = Math.abs(event.deltaY);
  const absDeltaX = Math.abs(event.deltaX);
  
  if (absDeltaX > 5) return 'trackpad';
  
  if (event.deltaMode === 0) {
    if (absDeltaY > 0 && absDeltaY < 50) return 'trackpad';
    if (absDeltaY >= 100) return 'mouse';
  } else if (event.deltaMode === 1) {
    return 'mouse';
  }
  
  return 'unknown';
}

export default function ScrollSettings({ onClose }: ScrollSettingsProps) {
  const [invertScroll, setInvertScroll] = useState(false);
  const [detectedDevice, setDetectedDevice] = useState<ScrollInputType>('unknown');
  const detectionCountRef = useRef({ trackpad: 0, mouse: 0 });

  useEffect(() => {
    const saved = localStorage.getItem('scrollInvert');
    if (saved !== null) {
      setInvertScroll(saved === 'true');
    }
  }, []);

  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      const detected = detectScrollInputType(event);
      
      if (detected !== 'unknown') {
        if (detected === 'trackpad') {
          detectionCountRef.current.trackpad++;
        } else {
          detectionCountRef.current.mouse++;
        }
        
        const total = detectionCountRef.current.trackpad + detectionCountRef.current.mouse;
        if (total >= 3) {
          const dominant = detectionCountRef.current.trackpad > detectionCountRef.current.mouse 
            ? 'trackpad' 
            : 'mouse';
          setDetectedDevice(dominant);
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);

  const handleToggle = (checked: boolean) => {
    setInvertScroll(checked);
    localStorage.setItem('scrollInvert', String(checked));
    // Dispatch event for other components to react
    window.dispatchEvent(new CustomEvent('scrollInvertChange', { detail: checked }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 10 }}
      className="fixed top-20 right-6 z-50 bg-background/90 backdrop-blur-xl rounded-xl border border-border/50 p-4 shadow-2xl w-72"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-foreground">Scroll Settings</h3>
        <button onClick={onClose} className="text-muted-foreground hover:text-foreground text-sm">
          ✕
        </button>
      </div>

      {/* Detected device */}
      <div className="flex items-center gap-2 mb-4 p-2 rounded-lg bg-secondary/30">
        <MousePointer2 className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          Detected: {detectedDevice === 'unknown' ? 'Scroll to detect...' : 
            detectedDevice === 'trackpad' ? '🖱️ Trackpad' : '🖱️ Mouse wheel'}
        </span>
      </div>

      {/* Invert scroll toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm text-foreground">Invert scroll direction</span>
          <div className="group relative">
            <Info className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
            <div className="absolute left-0 bottom-full mb-2 w-48 p-2 bg-popover rounded-lg border border-border text-xs text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              Enable this if scrolling feels reversed on your laptop trackpad
            </div>
          </div>
        </div>
        <Switch
          checked={invertScroll}
          onCheckedChange={handleToggle}
        />
      </div>

      <p className="text-xs text-muted-foreground mt-3">
        {invertScroll 
          ? 'Scroll up to go forward, down to go back' 
          : 'Scroll down to go forward, up to go back'}
      </p>

      {/* Divider */}
      <div className="border-t border-border/30 my-4" />

      {/* Theme Selection Link */}
      <Link
        to="/settings"
        className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-all group"
        onClick={onClose}
      >
        <Palette className="w-5 h-5 text-primary" />
        <div className="flex-1">
          <span className="text-sm font-medium text-foreground">Theme Selection</span>
          <p className="text-xs text-muted-foreground">Switch between Space & Cinematic themes</p>
        </div>
      </Link>
    </motion.div>
  );
}
