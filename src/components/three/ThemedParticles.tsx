import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Theme } from '@/themes/types';

interface ThemedParticlesProps {
  theme: Theme;
}

export function ThemedParticles({ theme }: ThemedParticlesProps) {
  const { particles } = theme;
  
  const pointsRef = useRef<THREE.Points>(null);
  
  const particleData = useMemo(() => {
    const positions = new Float32Array(particles.count * 3);
    const velocities = new Float32Array(particles.count * 3);
    
    for (let i = 0; i < particles.count; i++) {
      // Distribute particles in a more focused area
      positions[i * 3] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 80;
      
      // Slow drift velocities
      velocities[i * 3] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.01;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.01;
    }
    
    return { positions, velocities };
  }, [particles.count]);
  
  useFrame(() => {
    if (pointsRef.current) {
      const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
      
      for (let i = 0; i < particles.count; i++) {
        positions[i * 3] += particleData.velocities[i * 3];
        positions[i * 3 + 1] += particleData.velocities[i * 3 + 1];
        positions[i * 3 + 2] += particleData.velocities[i * 3 + 2];
        
        // Wrap around boundaries
        if (Math.abs(positions[i * 3]) > 40) {
          particleData.velocities[i * 3] *= -1;
        }
        if (Math.abs(positions[i * 3 + 1]) > 30) {
          particleData.velocities[i * 3 + 1] *= -1;
        }
        if (Math.abs(positions[i * 3 + 2]) > 40) {
          particleData.velocities[i * 3 + 2] *= -1;
        }
      }
      
      pointsRef.current.geometry.attributes.position.needsUpdate = true;
    }
  });
  
  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particles.count}
          array={particleData.positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={particles.size}
        color={particles.color}
        transparent
        opacity={particles.opacity}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

export default ThemedParticles;
