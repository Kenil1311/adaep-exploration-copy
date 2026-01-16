import { motion } from 'framer-motion';
import { useState } from 'react';

interface MistyOrbProps {
  onClick: () => void;
  isActive: boolean;
}

export default function MistyOrb({ onClick, isActive }: MistyOrbProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      className="fixed left-8 bottom-8 z-[200]"
    >
      <motion.button
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative w-12 h-12 flex items-center justify-center rounded-full cursor-pointer"
        animate={{
          y: [0, -4, 0],
        }}
        transition={{
          y: { duration: 3, repeat: Infinity, ease: "easeInOut" },
        }}
        title="Talk to ADEO GPT"
      >
        {/* Base orb with gradient - mimics soft cloud/mist sphere */}
        <div className="absolute inset-0 rounded-full overflow-hidden">
          {/* Main gradient - white to sky blue to deep violet */}
          <div 
            className="w-full h-full"
            style={{
              background: 'linear-gradient(180deg, hsl(0 0% 95%) 0%, hsl(200 80% 70%) 40%, hsl(250 70% 50%) 100%)',
            }}
          />
          
          {/* Animated mist layer 1 - floating clouds effect */}
          <motion.div 
            className="absolute inset-0 opacity-50"
            animate={{ 
              backgroundPosition: ['0% 0%', '100% 50%', '0% 100%'],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ 
              background: 'radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.6) 0%, transparent 50%), radial-gradient(ellipse at 70% 60%, rgba(255,255,255,0.4) 0%, transparent 40%)',
              backgroundSize: '200% 200%',
            }}
          />
          
          {/* Animated mist layer 2 - swirling clouds */}
          <motion.div 
            className="absolute inset-0 opacity-40"
            animate={{ 
              rotate: 360,
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{
              background: 'conic-gradient(from 0deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.3) 60deg, transparent 120deg, rgba(200,220,255,0.3) 180deg, transparent 240deg, rgba(255,255,255,0.2) 300deg, transparent 360deg)',
            }}
          />

          {/* Inner glow for depth */}
          <div 
            className="absolute inset-1 rounded-full opacity-60"
            style={{
              background: 'radial-gradient(circle at 40% 30%, rgba(255,255,255,0.8) 0%, transparent 60%)',
            }}
          />
        </div>
        
        {/* Outer glow effect */}
        <motion.div 
          className="absolute -inset-2 rounded-full -z-10 blur-lg"
          animate={{
            opacity: isHovered || isActive ? 0.6 : 0.3,
            scale: isHovered ? 1.1 : 1,
          }}
          style={{
            background: 'linear-gradient(180deg, hsl(200 60% 80% / 0.4) 0%, hsl(250 70% 50% / 0.4) 100%)',
          }}
        />

        {/* Pulse rings when active */}
        {isActive && (
          <>
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-sky-300/40 -z-10"
              initial={{ scale: 1, opacity: 0.6 }}
              animate={{ scale: 1.8, opacity: 0 }}
              transition={{ duration: 1.5, repeat: Infinity }}
            />
            <motion.div
              className="absolute inset-0 rounded-full border border-violet-400/30 -z-10"
              initial={{ scale: 1, opacity: 0.4 }}
              animate={{ scale: 2.2, opacity: 0 }}
              transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
            />
          </>
        )}

        {/* Hover pulse rings */}
        {isHovered && !isActive && (
          <motion.div
            className="absolute inset-0 rounded-full border border-white/30 -z-10"
            initial={{ scale: 1, opacity: 0.5 }}
            animate={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 1, repeat: Infinity }}
          />
        )}
      </motion.button>

      {/* Label */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0.7 }}
        className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[8px] text-muted-foreground whitespace-nowrap"
      >
        ADEO GPT
      </motion.p>
    </motion.div>
  );
}
