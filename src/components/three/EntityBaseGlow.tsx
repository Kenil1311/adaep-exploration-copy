/**
 * Entity Base Glow Component
 * 
 * Creates a circular glow effect at the base of capsule entities.
 * Uses additive blending for a soft, ethereal glow effect.
 */

import * as THREE from 'three';

interface EntityBaseGlowProps {
  position: [number, number, number];
  color: string;
  radius?: number;
  intensity?: number;
  groundY?: number;
}

export function EntityBaseGlow({ 
  position, 
  color, 
  radius = 1.5, 
  intensity = 0.6,
  groundY = -15
}: EntityBaseGlowProps) {
  return (
    <mesh 
      position={[position[0], groundY + 0.01, position[2]]} 
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <circleGeometry args={[radius, 32]} />
      <meshBasicMaterial 
        color={color} 
        transparent 
        opacity={intensity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

export default EntityBaseGlow;
