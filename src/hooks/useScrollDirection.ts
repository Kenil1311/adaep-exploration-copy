import { useState, useEffect, useCallback, useRef } from 'react';

type ScrollInputType = 'trackpad' | 'mouse' | 'unknown';

interface ScrollDirectionState {
  inputType: ScrollInputType;
  invertScroll: boolean;
  toggleInvert: () => void;
  setInvert: (value: boolean) => void;
}

// Detect if the scroll input is from a trackpad or mouse wheel
function detectScrollInputType(event: WheelEvent): ScrollInputType {
  // Trackpads typically have smaller deltaY values and often have deltaX
  // Mouse wheels have larger, discrete deltaY values (usually multiples of 100-120)
  
  const absDeltaY = Math.abs(event.deltaY);
  const absDeltaX = Math.abs(event.deltaX);
  
  // If there's horizontal scrolling, likely a trackpad
  if (absDeltaX > 5) {
    return 'trackpad';
  }
  
  // Mouse wheels typically produce deltaY values around 100-120 (line mode)
  // or larger values in pixel mode
  // Trackpads produce smaller, smoother values
  if (event.deltaMode === 0) { // Pixel mode
    // Trackpads produce values < 50 typically, mouse wheels produce >= 100
    if (absDeltaY > 0 && absDeltaY < 50) {
      return 'trackpad';
    }
    if (absDeltaY >= 100) {
      return 'mouse';
    }
  } else if (event.deltaMode === 1) { // Line mode (typical for mice)
    return 'mouse';
  }
  
  return 'unknown';
}

export function useScrollDirection(): ScrollDirectionState {
  const [inputType, setInputType] = useState<ScrollInputType>('unknown');
  const [invertScroll, setInvertScroll] = useState(false);
  const detectionCountRef = useRef({ trackpad: 0, mouse: 0 });

  useEffect(() => {
    // Load saved preference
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
        
        // After a few events, determine the dominant input type
        const total = detectionCountRef.current.trackpad + detectionCountRef.current.mouse;
        if (total >= 5) {
          const dominant = detectionCountRef.current.trackpad > detectionCountRef.current.mouse 
            ? 'trackpad' 
            : 'mouse';
          setInputType(dominant);
        }
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: true });
    return () => window.removeEventListener('wheel', handleWheel);
  }, []);

  const toggleInvert = useCallback(() => {
    setInvertScroll(prev => {
      const newValue = !prev;
      localStorage.setItem('scrollInvert', String(newValue));
      return newValue;
    });
  }, []);

  const setInvert = useCallback((value: boolean) => {
    setInvertScroll(value);
    localStorage.setItem('scrollInvert', String(value));
  }, []);

  return {
    inputType,
    invertScroll,
    toggleInvert,
    setInvert,
  };
}
