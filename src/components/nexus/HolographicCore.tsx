import { motion, AnimatePresence } from 'framer-motion';
import { useRef, useMemo } from 'react';

interface HolographicCoreProps {
  isActive: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  onClick: () => void;
}

// Particle system around the core
function CoreParticles({ isActive, count = 20 }: { isActive: boolean; count?: number }) {
  const particles = useMemo(() => 
    Array.from({ length: count }, (_, i) => ({
      id: i,
      angle: (i / count) * 360,
      distance: 60 + Math.random() * 30,
      size: 2 + Math.random() * 3,
      duration: 3 + Math.random() * 2,
      delay: Math.random() * 2,
    })), [count]
  );

  return (
    <div className="absolute inset-0 pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute top-1/2 left-1/2 rounded-full"
          style={{
            width: p.size,
            height: p.size,
            background: `radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)`,
            boxShadow: `0 0 ${p.size * 2}px hsl(var(--primary) / 0.5)`,
          }}
          animate={isActive ? {
            x: [
              Math.cos((p.angle * Math.PI) / 180) * p.distance - p.size / 2,
              Math.cos(((p.angle + 180) * Math.PI) / 180) * (p.distance + 10) - p.size / 2,
              Math.cos((p.angle * Math.PI) / 180) * p.distance - p.size / 2,
            ],
            y: [
              Math.sin((p.angle * Math.PI) / 180) * p.distance - p.size / 2,
              Math.sin(((p.angle + 180) * Math.PI) / 180) * (p.distance + 10) - p.size / 2,
              Math.sin((p.angle * Math.PI) / 180) * p.distance - p.size / 2,
            ],
            opacity: [0.2, 0.8, 0.2],
            scale: [1, 1.2, 1],
          } : {
            opacity: 0,
            scale: 0,
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
}

// Concentric animated rings
function HolographicRings({ isActive, isListening }: { isActive: boolean; isListening: boolean }) {
  const rings = [
    { size: 130, borderWidth: 1, opacity: 0.3, duration: 8, direction: 1 },
    { size: 110, borderWidth: 2, opacity: 0.4, duration: 6, direction: -1 },
    { size: 90, borderWidth: 1, opacity: 0.5, duration: 4, direction: 1 },
  ];

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {rings.map((ring, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: ring.size,
            height: ring.size,
            border: `${ring.borderWidth}px solid`,
            borderColor: isListening 
              ? 'hsl(var(--destructive) / var(--opacity))' 
              : 'hsl(var(--primary) / var(--opacity))',
            '--opacity': ring.opacity,
          } as React.CSSProperties}
          animate={isActive ? {
            rotate: ring.direction * 360,
            scale: isListening ? [1, 1.1, 1] : 1,
          } : {
            rotate: 0,
            scale: 1,
          }}
          transition={{
            rotate: {
              duration: ring.duration,
              repeat: Infinity,
              ease: "linear",
            },
            scale: {
              duration: 0.5,
              repeat: isListening ? Infinity : 0,
              ease: "easeInOut",
            },
          }}
        />
      ))}
    </div>
  );
}

// Pulse waves emanating from center
function PulseWaves({ isActive, isListening }: { isActive: boolean; isListening: boolean }) {
  if (!isActive) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: 60,
            height: 60,
            border: '2px solid',
            borderColor: isListening 
              ? 'hsl(var(--destructive))' 
              : 'hsl(var(--primary))',
          }}
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{
            scale: [1, 3, 4],
            opacity: [0.6, 0.2, 0],
          }}
          transition={{
            duration: isListening ? 1.5 : 3,
            repeat: Infinity,
            delay: i * (isListening ? 0.375 : 0.75),
            ease: "easeOut",
          }}
        />
      ))}
    </div>
  );
}

// Central glowing orb
function CentralOrb({ isListening, isSpeaking }: { isListening: boolean; isSpeaking: boolean }) {
  const getColor = () => {
    if (isListening) return 'from-red-500 via-red-600 to-red-700';
    if (isSpeaking) return 'from-cyan-400 via-cyan-500 to-cyan-600';
    return 'from-primary via-amber-500 to-amber-600';
  };

  const getGlow = () => {
    if (isListening) return 'shadow-red-500/50';
    if (isSpeaking) return 'shadow-cyan-500/50';
    return 'shadow-primary/50';
  };

  return (
    <motion.div
      className={`
        relative w-16 h-16 rounded-full cursor-pointer
        bg-gradient-to-br ${getColor()}
        shadow-2xl ${getGlow()}
      `}
      animate={{
        scale: isSpeaking ? [1, 1.1, 1] : isListening ? [1, 1.05, 1] : 1,
        boxShadow: isListening 
          ? [
              '0 0 20px hsl(0 72% 51% / 0.5), 0 0 40px hsl(0 72% 51% / 0.3)',
              '0 0 30px hsl(0 72% 51% / 0.6), 0 0 60px hsl(0 72% 51% / 0.4)',
              '0 0 20px hsl(0 72% 51% / 0.5), 0 0 40px hsl(0 72% 51% / 0.3)',
            ]
          : isSpeaking
          ? [
              '0 0 20px hsl(187 70% 55% / 0.5), 0 0 40px hsl(187 70% 55% / 0.3)',
              '0 0 30px hsl(187 70% 55% / 0.6), 0 0 60px hsl(187 70% 55% / 0.4)',
              '0 0 20px hsl(187 70% 55% / 0.5), 0 0 40px hsl(187 70% 55% / 0.3)',
            ]
          : '0 0 20px hsl(var(--primary) / 0.5), 0 0 40px hsl(var(--primary) / 0.3)',
      }}
      transition={{
        duration: isListening ? 0.6 : isSpeaking ? 0.8 : 2,
        repeat: isListening || isSpeaking ? Infinity : 0,
        ease: "easeInOut",
      }}
    >
      {/* Inner glow */}
      <div className="absolute inset-2 rounded-full bg-white/20 backdrop-blur-sm" />
      
      {/* Core highlight */}
      <div className="absolute top-1/4 left-1/4 w-4 h-4 rounded-full bg-white/40 blur-sm" />
    </motion.div>
  );
}

// Chromatic aberration effect layer
function ChromaticAberration({ isActive }: { isActive: boolean }) {
  if (!isActive) return null;

  return (
    <div className="absolute inset-0 pointer-events-none mix-blend-screen">
      <motion.div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle, rgba(255,0,0,0.1) 0%, transparent 50%)',
          transform: 'translateX(-2px)',
        }}
        animate={{ opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      <motion.div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(circle, rgba(0,255,255,0.1) 0%, transparent 50%)',
          transform: 'translateX(2px)',
        }}
        animate={{ opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
      />
    </div>
  );
}

export default function HolographicCore({ 
  isActive, 
  isListening, 
  isSpeaking, 
  onClick 
}: HolographicCoreProps) {
  return (
    <div className="relative w-40 h-40 flex items-center justify-center">
      {/* Background glow */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: isListening
            ? 'radial-gradient(circle, hsl(0 72% 51% / 0.15) 0%, transparent 70%)'
            : 'radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)',
        }}
        animate={{
          scale: isActive ? [1, 1.1, 1] : 1,
          opacity: isActive ? 1 : 0.5,
        }}
        transition={{ duration: 3, repeat: Infinity }}
      />

      {/* Chromatic effect */}
      <ChromaticAberration isActive={isActive} />

      {/* Particle system */}
      <CoreParticles isActive={isActive} />

      {/* Concentric rings */}
      <HolographicRings isActive={isActive} isListening={isListening} />

      {/* Pulse waves */}
      <PulseWaves isActive={isActive} isListening={isListening} />

      {/* Central interactive orb */}
      <div onClick={onClick}>
        <CentralOrb isListening={isListening} isSpeaking={isSpeaking} />
      </div>

      {/* Status label */}
      <motion.div
        className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs font-medium whitespace-nowrap"
        animate={{
          opacity: isActive ? 1 : 0,
          y: isActive ? 0 : 10,
        }}
      >
        <span className={isListening ? 'text-red-400' : isSpeaking ? 'text-cyan-400' : 'text-primary'}>
          {isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : 'Ready'}
        </span>
      </motion.div>
    </div>
  );
}
