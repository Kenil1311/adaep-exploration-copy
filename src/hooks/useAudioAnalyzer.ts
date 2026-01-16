import { useState, useRef, useCallback, useEffect } from 'react';

export function useAudioAnalyzer() {
  const [audioLevel, setAudioLevel] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const analyzerRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  const startAnalyzing = useCallback(async () => {
    try {
      // Request microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        } 
      });
      streamRef.current = stream;
      
      // Create audio context and analyzer
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      
      const source = audioContext.createMediaStreamSource(stream);
      const analyzer = audioContext.createAnalyser();
      analyzer.fftSize = 256;
      analyzer.smoothingTimeConstant = 0.8;
      source.connect(analyzer);
      analyzerRef.current = analyzer;
      
      setIsActive(true);
      
      // Animation frame loop to read audio levels
      const dataArray = new Uint8Array(analyzer.frequencyBinCount);
      
      const updateLevel = () => {
        if (!analyzerRef.current || !streamRef.current?.active) {
          setAudioLevel(0);
          return;
        }
        
        analyzerRef.current.getByteFrequencyData(dataArray);
        
        // Calculate average with emphasis on speech frequencies (300-3000 Hz)
        // fftSize 256 means 128 bins, sample rate typically 44100
        // Each bin = sampleRate / fftSize = ~172 Hz
        // Speech range: bins 2-18 approximately
        const speechBins = dataArray.slice(2, 20);
        const average = speechBins.reduce((a, b) => a + b, 0) / speechBins.length;
        
        // Normalize to 0-1 with some boosting for sensitivity
        const normalizedLevel = Math.min(1, (average / 128) * 1.5);
        setAudioLevel(normalizedLevel);
        
        animationFrameRef.current = requestAnimationFrame(updateLevel);
      };
      
      updateLevel();
    } catch (err) {
      console.warn('Microphone access denied or not available:', err);
      setIsActive(false);
    }
  }, []);

  const stopAnalyzing = useCallback(() => {
    // Cancel animation frame
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    // Stop media stream tracks
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    
    // Close audio context
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    analyzerRef.current = null;
    setIsActive(false);
    setAudioLevel(0);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopAnalyzing();
    };
  }, [stopAnalyzing]);

  return { 
    audioLevel, 
    isActive, 
    startAnalyzing, 
    stopAnalyzing 
  };
}
