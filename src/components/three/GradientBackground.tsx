/**
 * Gradient Background Component
 * 
 * Creates a 3-stop gradient for depth contrast.
 * Reads colors from theme configuration.
 * 
 * FIXED: Uses sRGB colorspace and disables tone mapping
 * to ensure gradient is visible regardless of renderer settings.
 */

import { useMemo } from 'react';
import * as THREE from "three";

interface GradientBackgroundProps {
  gradientColors?: [string, string, string];  // [top, mid, bottom]
}

export function GradientBackground({ 
  gradientColors = ['#0b1530', '#060b1f', '#030610'] 
}: GradientBackgroundProps) {
  const [topColor, midColor, bottomColor] = gradientColors;
  
  // Create gradient texture for background
  const gradientTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    
    // Gradient: top → mid → bottom
    const gradient = ctx.createLinearGradient(0, 0, 0, 512);
    gradient.addColorStop(0, topColor);
    gradient.addColorStop(0.5, midColor);
    gradient.addColorStop(1, bottomColor);
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 2, 512);
    
    const texture = new THREE.CanvasTexture(canvas);
    // CRITICAL: Use sRGB to preserve colors through tone mapping
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return texture;
  }, [topColor, midColor, bottomColor]);
  
  return (
    <mesh scale={500} renderOrder={-1000}>
      <sphereGeometry args={[1, 64, 64]} />
      <meshBasicMaterial
        side={THREE.BackSide}
        map={gradientTexture}
        depthWrite={false}
        // CRITICAL: Disable tone mapping so gradient isn't darkened
        toneMapped={false}
      />
    </mesh>
  );
}

export default GradientBackground;
