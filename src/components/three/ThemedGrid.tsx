/**
 * Ground Grid Component
 * 
 * Theme-aware spatial reference grid with distance-based fade.
 * Theme A: #1b2645 at near, fading to transparent at far.
 * Theme B (Cinematic): Larger grid, softer lines, dark blue-gray.
 * 
 * Receives theme values as props (R3F Canvas has separate context tree).
 */

import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface ThemedGridProps {
  primaryColor?: string;
  opacity?: number;
  isCinematic?: boolean;
}

export function ThemedGrid({ 
  primaryColor = '#1b2645', 
  opacity = 0.07,
  isCinematic = false
}: ThemedGridProps) {
  const materialRef = useRef<THREE.LineBasicMaterial>(null);
  const { camera } = useThree();
  
  // Fade grid based on camera distance
  useFrame(() => {
    if (materialRef.current) {
      const distance = camera.position.length();
      // Fade from full opacity at distance 30 to 0 at distance 100
      const fade = Math.max(0, Math.min(1, 1 - (distance - 30) / 70));
      materialRef.current.opacity = opacity * fade;
    }
  });
  
  // Cinematic theme uses larger grid with more lines for exhibition hall feel
  const gridSize = isCinematic ? 300 : 200;
  const gridDivisions = isCinematic ? 60 : 40;
  
  return (
    <gridHelper
      args={[gridSize, gridDivisions, primaryColor, primaryColor]}
      position={[0, -15, 0]}
    >
      <lineBasicMaterial
        ref={materialRef}
        color={primaryColor}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </gridHelper>
  );
}

export default ThemedGrid;
