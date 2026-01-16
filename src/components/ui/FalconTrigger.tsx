import { motion } from 'framer-motion';
import { useState, Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { FalconModel } from './FalconModel';

interface FalconTriggerProps {
  onClick: () => void;
  isActive: boolean;
  chatPosition?: 'corner' | 'chat';
  playToken?: number;
}

// Simple loading fallback sphere
function LoadingFallback() {
  return (
    <mesh>
      <sphereGeometry args={[0.3, 16, 16]} />
      <meshStandardMaterial color="#c9a227" emissive="#c9a227" emissiveIntensity={0.5} />
    </mesh>
  );
}

function FalconScene({ isHovered, isActive, playToken }: { isHovered: boolean; isActive: boolean; playToken?: number }) {
  return (
    <>
      <ambientLight intensity={0.8} />
      <pointLight position={[5, 5, 5]} intensity={1.5} color="#c9a227" />
      <pointLight position={[-5, -5, 3]} intensity={0.8} color="#14b8a6" />
      <spotLight 
        position={[0, 5, 5]} 
        intensity={1} 
        angle={0.5} 
        penumbra={1} 
        color="#ffffff" 
      />
      <Suspense fallback={<LoadingFallback />}>
        <FalconModel isHovered={isHovered} isActive={isActive} scale={1.5} playToken={playToken} />
        <ambientLight intensity={0.5} />
      </Suspense>
    </>
  );
}

export default function FalconTrigger({ onClick, isActive, chatPosition = 'corner', playToken }: FalconTriggerProps) {
  const [isHovered, setIsHovered] = useState(false);

  // Force resize on mount to ensure canvas renders correctly
  useEffect(() => {
    requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
  }, []);

  // Calculate position based on chat state
  const position = chatPosition === 'chat' 
    ? { x: 'calc(50% - 200px)', y: 'calc(100% - 200px)' } 
    : { x: '2rem', y: 'calc(100% - 6rem)' };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0 }}
      animate={{ 
        opacity: 1, 
        scale: 1,
        left: position.x,
        top: position.y,
      }}
      exit={{ opacity: 0, scale: 0 }}
      transition={{ 
        delay: chatPosition === 'corner' ? 0.3 : 0,
        type: "spring", 
        stiffness: 200,
        left: { duration: 0.5, ease: "easeInOut" },
        top: { duration: 0.5, ease: "easeInOut" },
      }}
      className="fixed z-[100]"
      style={{ 
        left: position.x, 
        top: position.y,
        transform: 'translate(-50%, -50%)',
      }}
      onAnimationComplete={() => window.dispatchEvent(new Event('resize'))}
    >
      <motion.button
        onClick={onClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative w-24 h-24 flex items-center justify-center"
        animate={{
          y: [0, -8, 0],
        }}
        transition={{
          y: { duration: 3, repeat: Infinity, ease: "easeInOut" },
        }}
        title="Talk to AI Assistant"
      >
        {/* 3D Falcon Canvas - no border, no circular mask */}
        <div className="w-full h-full">
          <Canvas
            camera={{ position: [0, 0, 4], fov: 40 }}
            style={{ background: 'transparent' }}
            gl={{ alpha: true, antialias: true }}
            frameloop="always"
            onCreated={({ invalidate }) => invalidate()}
          >
            <FalconScene isHovered={isHovered} isActive={isActive} playToken={playToken} />
          </Canvas>
        </div>

        {/* Glow effect when active */}
        {isActive && (
          <motion.div
            className="absolute inset-0 rounded-full bg-primary/20 -z-10"
            animate={{
              scale: [1, 1.5, 1],
              opacity: [0.5, 0.2, 0.5],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        )}

        {/* Pulse rings on hover */}
        {isHovered && !isActive && (
          <>
            <motion.div
              className="absolute inset-0 rounded-full border border-primary/30 -z-10"
              initial={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <motion.div
              className="absolute inset-0 rounded-full border border-primary/20 -z-10"
              initial={{ scale: 1, opacity: 0.3 }}
              animate={{ scale: 2, opacity: 0 }}
              transition={{ duration: 1, repeat: Infinity, delay: 0.3 }}
            />
          </>
        )}
      </motion.button>

      {/* Label */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered ? 1 : 0.6 }}
        className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-muted-foreground whitespace-nowrap"
      >
        AI Navigator
      </motion.p>
    </motion.div>
  );
}
