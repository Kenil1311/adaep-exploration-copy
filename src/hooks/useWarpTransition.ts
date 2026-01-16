import { useState, useCallback, useRef, useEffect } from 'react';

export type WarpPhase = 'idle' | 'warping' | 'arriving';

export interface WarpState {
  isActive: boolean;
  phase: WarpPhase;
}

interface UseWarpTransitionOptions {
  duration?: number;
}

export function useWarpTransition(options: UseWarpTransitionOptions = {}) {
  const { duration = 2500 } = options;
  
  const [state, setState] = useState<WarpState>({
    isActive: false,
    phase: 'idle',
  });
  
  const timeoutRefs = useRef<NodeJS.Timeout[]>([]);

  const clearTimeouts = useCallback(() => {
    timeoutRefs.current.forEach(clearTimeout);
    timeoutRefs.current = [];
  }, []);

  const startWarp = useCallback((onMidpoint?: () => void, onComplete?: () => void) => {
    clearTimeouts();
    
    setState({
      isActive: true,
      phase: 'warping',
    });

    // Call midpoint callback at ~40% through the warp
    const midpointTimeout = setTimeout(() => {
      onMidpoint?.();
      setState(prev => ({
        ...prev,
        phase: 'arriving',
      }));
    }, duration * 0.4);
    timeoutRefs.current.push(midpointTimeout);

    // Complete the warp
    const completeTimeout = setTimeout(() => {
      setState({
        isActive: false,
        phase: 'idle',
      });
      onComplete?.();
    }, duration);
    timeoutRefs.current.push(completeTimeout);
  }, [duration, clearTimeouts]);

  const stopWarp = useCallback(() => {
    clearTimeouts();
    setState({
      isActive: false,
      phase: 'idle',
    });
  }, [clearTimeouts]);

  useEffect(() => {
    return () => clearTimeouts();
  }, [clearTimeouts]);

  return {
    ...state,
    startWarp,
    stopWarp,
  };
}

export default useWarpTransition;
