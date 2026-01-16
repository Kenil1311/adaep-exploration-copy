import { motion } from 'framer-motion';
import { useMemo } from 'react';

type WaveformState = 'idle' | 'listening' | 'processing' | 'responding';

interface OrganicWaveformProps {
  state: WaveformState;
  audioLevel?: number; // 0-1 normalized audio amplitude for voice reactivity
  onClick?: () => void;
}

// Generate wave path with multiple layers
function generateWavePath(
  width: number,
  height: number,
  frequency: number,
  amplitude: number,
  phase: number,
  yOffset: number
): string {
  const points: string[] = [];
  const segments = 100;
  
  for (let i = 0; i <= segments; i++) {
    const x = (i / segments) * width;
    const normalizedX = (i / segments) * Math.PI * frequency;
    
    // Multi-wave composition for organic feel
    const y = yOffset + 
      Math.sin(normalizedX + phase) * amplitude * 0.6 +
      Math.sin(normalizedX * 2 + phase * 1.5) * amplitude * 0.25 +
      Math.sin(normalizedX * 0.5 + phase * 0.8) * amplitude * 0.15;
    
    if (i === 0) {
      points.push(`M ${x} ${y}`);
    } else {
      points.push(`L ${x} ${y}`);
    }
  }
  
  return points.join(' ');
}

// Particle component for processing state
function Particles({ count = 8 }: { count?: number }) {
  const particles = useMemo(() => 
    Array.from({ length: count }, (_, i) => ({
      id: i,
      delay: i * 0.12,
      x: 10 + (i / count) * 80,
    })),
    [count]
  );

  return (
    <>
      {particles.map((p) => (
        <motion.circle
          key={p.id}
          cx={`${p.x}%`}
          r={2}
          fill="url(#particleGradient)"
          initial={{ cy: '50%', opacity: 0 }}
          animate={{
            cy: ['50%', '20%', '50%'],
            opacity: [0, 1, 0],
          }}
          transition={{
            duration: 1.2,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </>
  );
}

// Wave layer component
function WaveLayer({
  state,
  layerIndex,
  totalLayers,
  audioLevel = 0,
}: {
  state: WaveformState;
  layerIndex: number;
  totalLayers: number;
  audioLevel?: number;
}) {
  // Base amplitude varies by state, boosted by audio level when listening
  const stateAmplitude = state === 'idle' ? 8 : state === 'listening' ? 15 : state === 'processing' ? 20 : 25;
  // Add audio reactivity - scales amplitude based on mic input (0-1 normalized)
  const audioBoost = state === 'listening' ? audioLevel * 25 : 0;
  const baseAmplitude = stateAmplitude + audioBoost;
  const baseFrequency = state === 'idle' ? 3 : state === 'listening' ? 4 : state === 'processing' ? 6 : 5;
  const duration = state === 'idle' ? 4 : state === 'listening' ? 2.5 : state === 'processing' ? 1 : 1.8;
  
  const layerAmplitude = baseAmplitude * (1 - layerIndex * 0.2);
  const layerFrequency = baseFrequency + layerIndex * 0.5;
  const opacity = 0.9 - layerIndex * 0.15;
  
  // Color based on layer
  const colors = [
    'url(#waveGradient1)',
    'url(#waveGradient2)',
    'url(#waveGradient3)',
  ];

  return (
    <motion.path
      fill="none"
      stroke={colors[layerIndex] || colors[0]}
      strokeWidth={3 - layerIndex * 0.5}
      strokeLinecap="round"
      style={{ opacity }}
      animate={{
        d: [
          generateWavePath(400, 100, layerFrequency, layerAmplitude, 0, 50),
          generateWavePath(400, 100, layerFrequency, layerAmplitude, Math.PI, 50),
          generateWavePath(400, 100, layerFrequency, layerAmplitude, Math.PI * 2, 50),
        ],
      }}
      transition={{
        duration,
        repeat: Infinity,
        ease: 'linear',
        delay: layerIndex * 0.15,
      }}
    />
  );
}

export default function OrganicWaveform({ state, audioLevel = 0, onClick }: OrganicWaveformProps) {
  const containerHeight = state === 'responding' ? 100 : 80;
  
  return (
    <motion.div
      className="relative w-full cursor-pointer overflow-hidden"
      style={{ height: containerHeight }}
      onClick={onClick}
      animate={{ height: containerHeight }}
      transition={{ duration: 0.3 }}
    >
      {/* Glow effect behind waveform */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{
          background: state === 'processing'
            ? 'radial-gradient(ellipse at center, hsl(187 70% 55% / 0.2) 0%, transparent 70%)'
            : state === 'listening'
            ? 'radial-gradient(ellipse at center, hsl(270 70% 50% / 0.15) 0%, transparent 70%)'
            : 'radial-gradient(ellipse at center, hsl(250 70% 40% / 0.1) 0%, transparent 70%)',
        }}
        transition={{ duration: 0.5 }}
      />

      {/* SVG Waveform */}
      <svg
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <defs>
          {/* Wave gradients - Deep Blues, Violets, Cyan */}
          <linearGradient id="waveGradient1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(250 70% 50%)" />
            <stop offset="50%" stopColor="hsl(270 70% 55%)" />
            <stop offset="100%" stopColor="hsl(187 70% 55%)" />
          </linearGradient>
          <linearGradient id="waveGradient2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(220 70% 45%)" />
            <stop offset="50%" stopColor="hsl(260 60% 50%)" />
            <stop offset="100%" stopColor="hsl(200 70% 50%)" />
          </linearGradient>
          <linearGradient id="waveGradient3" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="hsl(230 60% 40%)" />
            <stop offset="50%" stopColor="hsl(280 50% 45%)" />
            <stop offset="100%" stopColor="hsl(190 60% 45%)" />
          </linearGradient>
          
          {/* Particle gradient */}
          <radialGradient id="particleGradient">
            <stop offset="0%" stopColor="hsl(187 70% 65%)" />
            <stop offset="100%" stopColor="hsl(270 70% 55%)" stopOpacity="0" />
          </radialGradient>
          
          {/* Glow filter */}
          <filter id="waveGlow" x="-20%" y="-50%" width="140%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Wave layers with glow */}
        <g filter="url(#waveGlow)">
          {[0, 1, 2].map((i) => (
            <WaveLayer key={i} state={state} layerIndex={i} totalLayers={3} audioLevel={audioLevel} />
          ))}
        </g>

        {/* Particles during processing */}
        {state === 'processing' && <Particles count={10} />}
        
        {/* Additional sparkle during responding */}
        {state === 'responding' && (
          <>
            <Particles count={6} />
            <motion.rect
              x="0"
              y="48"
              width="400"
              height="4"
              fill="url(#waveGradient1)"
              opacity={0.2}
              animate={{ opacity: [0.1, 0.3, 0.1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
          </>
        )}
      </svg>

      {/* State indicator dot */}
      <motion.div
        className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.div
          className="w-2 h-2 rounded-full"
          animate={{
            backgroundColor: state === 'listening' 
              ? 'hsl(270 70% 55%)' 
              : state === 'processing'
              ? 'hsl(187 70% 55%)'
              : state === 'responding'
              ? 'hsl(142 71% 45%)'
              : 'hsl(250 70% 50%)',
            scale: state === 'idle' ? [1, 1.2, 1] : 1,
          }}
          transition={{ duration: 2, repeat: state === 'idle' ? Infinity : 0 }}
        />
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
          {state === 'idle' ? 'Ready' : state === 'listening' ? 'Listening...' : state === 'processing' ? 'Processing...' : 'Responding...'}
        </span>
      </motion.div>
    </motion.div>
  );
}
