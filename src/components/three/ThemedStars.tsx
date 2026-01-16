/**
 * Themed Stars Component
 * 
 * Sparse, static, non-animated star field for Theme A.
 * Stars are: small, low contrast, evenly distributed.
 * NO animation, NO parallax, NO twinkling.
 */

import { useMemo } from 'react';
import * as THREE from 'three';
import { Theme } from '@/themes/types';

interface ThemedStarsProps {
  theme: Theme;
}

export function ThemedStars({ theme }: ThemedStarsProps) {
  const { stars } = theme;
  
  const starData = useMemo(() => {
    const positions = new Float32Array(stars.count * 3);
    const colors = new Float32Array(stars.count * 3);
    const sizes = new Float32Array(stars.count);
    
    const color = new THREE.Color(stars.color);
    
    for (let i = 0; i < stars.count; i++) {
      // Evenly distributed in a large sphere
      const radius = 100 + Math.random() * 100;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
      
      // Low contrast brightness variation (0.7-1.0 per spec)
      const brightness = 0.7 + Math.random() * 0.3;
      colors[i * 3] = color.r * brightness;
      colors[i * 3 + 1] = color.g * brightness;
      colors[i * 3 + 2] = color.b * brightness;
      
      sizes[i] = stars.size * (0.8 + Math.random() * 0.2);
    }
    
    return { positions, colors, sizes };
  }, [stars.count, stars.color, stars.size]);
  
  // NO useFrame - stars are STATIC per spec
  
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={stars.count}
          array={starData.positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={stars.count}
          array={starData.colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={stars.size}
        transparent
        opacity={stars.opacity}
        vertexColors
        sizeAttenuation={true}
        depthWrite={false}
      />
    </points>
  );
}

export default ThemedStars;
