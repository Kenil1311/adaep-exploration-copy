/**
 * Glassmorphic Shadow Component
 * 
 * Creates soft oval gradients beneath entities that reflect
 * background colors for a premium, floating feel.
 * 
 * Now positions shadow relative to entity Y position for
 * proper proximity (almost touching the entity base).
 */

import * as THREE from 'three';
import { useMemo } from 'react';

interface GlassmorphicShadowProps {
  position: [number, number, number];
  color: string;
  radius?: number;
  groundY?: number;
  /** If true, shadow is placed relative to entity (position[1] - offset) */
  relativeToEntity?: boolean;
  /** Offset below entity when relativeToEntity is true */
  entityOffset?: number;
}

export function GlassmorphicShadow({
  position,
  color,
  radius = 2.5,
  groundY = -15,
  relativeToEntity = true,
  entityOffset = 0.4, // Very close to entity base
}: GlassmorphicShadowProps) {
  const shadowTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    
    // Clear canvas
    ctx.clearRect(0, 0, 128, 128);
    
    // Radial gradient: entity color at center fading to transparent
    // Creates glassmorphism effect with color reflection
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, `${color}60`);  // 38% opacity at center (increased)
    gradient.addColorStop(0.25, `${color}45`);
    gradient.addColorStop(0.5, `${color}28`);
    gradient.addColorStop(0.75, `${color}12`);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [color]);
  
  // Calculate shadow Y position
  const shadowY = relativeToEntity 
    ? position[1] - entityOffset  // Just below the entity
    : groundY + 0.02; // Fixed ground position
  
  return (
    <mesh
      position={[position[0], shadowY, position[2] + 0.2]}  // Slight Z offset towards camera
      rotation={[-Math.PI / 2, 0, 0]}
    >
      <planeGeometry args={[radius * 2.2, radius * 1.6]} />
      <meshBasicMaterial
        map={shadowTexture}
        transparent
        opacity={0.45}
        depthWrite={false}
        toneMapped={false}
        blending={THREE.NormalBlending}
      />
    </mesh>
  );
}

export default GlassmorphicShadow;
