import { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Move, ZoomIn, ZoomOut, Maximize2, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, RotateCcw, RotateCw } from 'lucide-react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CameraControlsProps {
  controlsRef: React.RefObject<any>;
  onExpandedChange?: (expanded: boolean) => void;
}

// Animation state stored outside component to persist across renders
interface AnimationTarget {
  targetPosition: THREE.Vector3;
  cameraPosition: THREE.Vector3;
  active: boolean;
}

// Store for smooth animation - using module-level state for frame access
let animationTarget: AnimationTarget = {
  targetPosition: new THREE.Vector3(0, 0, 0),
  cameraPosition: new THREE.Vector3(0, 20, 55),
  active: false,
};

export function useSmoothCameraControls(controlsRef: React.RefObject<any>) {
  useFrame(() => {
    if (!controlsRef.current || !animationTarget.active) return;
    
    const controls = controlsRef.current;
    const lerpFactor = 0.08; // Smooth interpolation factor
    
    // Smoothly interpolate target
    controls.target.lerp(animationTarget.targetPosition, lerpFactor);
    
    // Smoothly interpolate camera position
    controls.object.position.lerp(animationTarget.cameraPosition, lerpFactor);
    
    // Check if we're close enough to stop animating
    const targetDist = controls.target.distanceTo(animationTarget.targetPosition);
    const camDist = controls.object.position.distanceTo(animationTarget.cameraPosition);
    
    if (targetDist < 0.01 && camDist < 0.01) {
      animationTarget.active = false;
    }
    
    controls.update();
  });
}

export default function CameraControls({ controlsRef, onExpandedChange }: CameraControlsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Notify parent when expanded state changes
  useEffect(() => {
    onExpandedChange?.(isExpanded);
  }, [isExpanded, onExpandedChange]);

  // Handle click outside to close
  useEffect(() => {
    if (!isExpanded) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsExpanded(false);
      }
    };

    // Add listener on next tick to avoid immediate close from the click that opened it
    const timeoutId = setTimeout(() => {
      document.addEventListener('click', handleClickOutside);
    }, 0);

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isExpanded]);

  const animateTo = useCallback((newTarget: THREE.Vector3, newCamPos: THREE.Vector3) => {
    animationTarget.targetPosition.copy(newTarget);
    animationTarget.cameraPosition.copy(newCamPos);
    animationTarget.active = true;
  }, []);

  const handlePan = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    const panAmount = 3;
    
    const newTarget = controls.target.clone();
    const newCamPos = controls.object.position.clone();
    
    switch (direction) {
      case 'up':
        newTarget.y += panAmount;
        newCamPos.y += panAmount;
        break;
      case 'down':
        newTarget.y -= panAmount;
        newCamPos.y -= panAmount;
        break;
      case 'left':
        newTarget.x -= panAmount;
        newCamPos.x -= panAmount;
        break;
      case 'right':
        newTarget.x += panAmount;
        newCamPos.x += panAmount;
        break;
    }
    
    animateTo(newTarget, newCamPos);
  }, [controlsRef, animateTo]);

  const handleTilt = useCallback((direction: 'up' | 'down') => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    const tiltAmount = 0.15;
    
    const currentPolar = controls.getPolarAngle();
    const minPolar = controls.minPolarAngle || 0;
    const maxPolar = controls.maxPolarAngle || Math.PI;
    
    const newPolar = direction === 'up' 
      ? Math.max(minPolar, currentPolar - tiltAmount)
      : Math.min(maxPolar, currentPolar + tiltAmount);
    
    const distance = controls.object.position.distanceTo(controls.target);
    const azimuth = controls.getAzimuthalAngle();
    
    const newCamPos = new THREE.Vector3(
      controls.target.x + distance * Math.sin(newPolar) * Math.sin(azimuth),
      controls.target.y + distance * Math.cos(newPolar),
      controls.target.z + distance * Math.sin(newPolar) * Math.cos(azimuth)
    );
    
    animateTo(controls.target.clone(), newCamPos);
  }, [controlsRef, animateTo]);

  const handleZoom = useCallback((direction: 'in' | 'out') => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    const zoomFactor = direction === 'in' ? 0.75 : 1.35;
    
    const distance = controls.object.position.distanceTo(controls.target);
    const minDist = controls.minDistance || 5;
    const maxDist = controls.maxDistance || 200;
    const newDistance = Math.max(minDist, Math.min(maxDist, distance * zoomFactor));
    
    const direction3D = controls.object.position.clone().sub(controls.target).normalize();
    const newCamPos = controls.target.clone().add(direction3D.multiplyScalar(newDistance));
    
    animateTo(controls.target.clone(), newCamPos);
  }, [controlsRef, animateTo]);

  const handleReset = useCallback(() => {
    if (!controlsRef.current) return;
    
    animateTo(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 20, 55)
    );
  }, [animateTo]);

  return (
    <motion.div
      ref={containerRef}
      className="fixed bottom-6 right-6 z-50"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Collapsed state - just a single button */}
      <AnimatePresence>
        {!isExpanded && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ 
              opacity: isHovered ? 1 : 0.4, 
              scale: 1 
            }}
            exit={{ opacity: 0, scale: 0.8 }}
            whileHover={{ scale: 1.1 }}
            onClick={() => setIsExpanded(true)}
            className="w-10 h-10 rounded-full bg-background/60 backdrop-blur-sm border border-border/40 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background/80 transition-colors"
            title="Camera controls"
          >
            <Move className="w-4 h-4" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Expanded state - full control panel */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="bg-background/70 backdrop-blur-md rounded-xl border border-border/40 p-3 shadow-lg"
          >
            <div className="space-y-3">
              {/* Pan controls - 4 directional buttons */}
              <div className="grid grid-cols-3 gap-1 w-fit mx-auto">
                <div />
                <ControlButton 
                  onClick={() => handlePan('up')} 
                  icon={<ChevronUp className="w-3 h-3" />} 
                  title="Pan up"
                />
                <div />
                <ControlButton 
                  onClick={() => handlePan('left')} 
                  icon={<ChevronLeft className="w-3 h-3" />} 
                  title="Pan left"
                />
                <ControlButton 
                  onClick={handleReset} 
                  icon={<Maximize2 className="w-3 h-3" />} 
                  title="Reset view"
                  className="bg-primary/20 hover:bg-primary/30"
                />
                <ControlButton 
                  onClick={() => handlePan('right')} 
                  icon={<ChevronRight className="w-3 h-3" />} 
                  title="Pan right"
                />
                <div />
                <ControlButton 
                  onClick={() => handlePan('down')} 
                  icon={<ChevronDown className="w-3 h-3" />} 
                  title="Pan down"
                />
                <div />
              </div>

              {/* Divider */}
              <div className="h-px bg-border/30" />

              {/* Tilt and Zoom row */}
              <div className="flex items-center justify-center gap-2">
                {/* Tilt controls */}
                <div className="flex flex-col gap-1">
                  <ControlButton 
                    onClick={() => handleTilt('up')} 
                    icon={<RotateCcw className="w-3 h-3 -rotate-45" />} 
                    title="Tilt up"
                    size="small"
                  />
                  <ControlButton 
                    onClick={() => handleTilt('down')} 
                    icon={<RotateCw className="w-3 h-3 rotate-45" />} 
                    title="Tilt down"
                    size="small"
                  />
                </div>

                {/* Zoom controls */}
                <div className="flex flex-col gap-1">
                  <ControlButton 
                    onClick={() => handleZoom('in')} 
                    icon={<ZoomIn className="w-3 h-3" />} 
                    title="Zoom in"
                    size="small"
                  />
                  <ControlButton 
                    onClick={() => handleZoom('out')} 
                    icon={<ZoomOut className="w-3 h-3" />} 
                    title="Zoom out"
                    size="small"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function ControlButton({ 
  onClick, 
  icon, 
  title, 
  className = '',
  size = 'normal'
}: { 
  onClick: () => void; 
  icon: React.ReactNode; 
  title: string;
  className?: string;
  size?: 'small' | 'normal';
}) {
  const sizeClasses = size === 'small' ? 'w-6 h-6' : 'w-7 h-7';
  
  return (
    <button
      onClick={onClick}
      className={`${sizeClasses} rounded-md bg-background/50 border border-border/30 flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-background/80 transition-all active:scale-95 ${className}`}
      title={title}
    >
      {icon}
    </button>
  );
}