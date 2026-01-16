/**
 * Distant Nebula Component - PANORAMIC SPHERE VERSION
 * 
 * Theme-aware nebula using spherical geometry for immersive 3D effect.
 * Creates an expansive galactic backdrop without visible edges.
 * 
 * Per spec:
 * - Uses sphereGeometry with BackSide rendering for infinite sky dome
 * - Multiple layered domes at different scales for depth
 * - Soft feathered edges through alpha gradients
 * - No sharp edges or rectangular appearance
 */

import { useMemo } from 'react';
import * as THREE from 'three';
import { Theme } from '@/themes/types';

interface DistantNebulaProps {
  theme?: Theme;
}

export function DistantNebula({ theme }: DistantNebulaProps) {
  const isSpace = theme?.id === 'space';
  
  // Create panoramic nebula texture with soft edges
  const nebulaTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;
    
    // Clear with very dark base
    ctx.fillStyle = 'rgba(8, 12, 24, 0.3)';
    ctx.fillRect(0, 0, 2048, 1024);
    
    if (isSpace) {
      // Create multiple nebula clouds across the dome
      const clouds = [
        { cx: 512, cy: 400, rx: 600, ry: 300, intensity: 0.35 },
        { cx: 1400, cy: 350, rx: 500, ry: 250, intensity: 0.28 },
        { cx: 1024, cy: 550, rx: 700, ry: 350, intensity: 0.32 },
        { cx: 300, cy: 650, rx: 450, ry: 220, intensity: 0.22 },
        { cx: 1700, cy: 600, rx: 400, ry: 200, intensity: 0.25 },
      ];
      
      clouds.forEach(cloud => {
        const gradient = ctx.createRadialGradient(
          cloud.cx, cloud.cy, 0,
          cloud.cx, cloud.cy, cloud.rx
        );
        gradient.addColorStop(0, `rgba(55, 85, 140, ${cloud.intensity})`);
        gradient.addColorStop(0.3, `rgba(45, 70, 120, ${cloud.intensity * 0.7})`);
        gradient.addColorStop(0.5, `rgba(35, 55, 100, ${cloud.intensity * 0.5})`);
        gradient.addColorStop(0.75, `rgba(25, 40, 75, ${cloud.intensity * 0.25})`);
        gradient.addColorStop(1, 'rgba(15, 25, 50, 0)');
        
        ctx.save();
        ctx.translate(cloud.cx, cloud.cy);
        ctx.scale(1, cloud.ry / cloud.rx);
        ctx.beginPath();
        ctx.arc(0, 0, cloud.rx, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.restore();
      });
      
      // Add dust particles throughout
      for (let i = 0; i < 800; i++) {
        const x = Math.random() * 2048;
        const y = Math.random() * 1024;
        const radius = Math.random() * 40 + 15;
        const opacity = Math.random() * 0.12 + 0.02;
        
        const dustGradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        dustGradient.addColorStop(0, `rgba(70, 100, 160, ${opacity})`);
        dustGradient.addColorStop(0.5, `rgba(55, 80, 130, ${opacity * 0.5})`);
        dustGradient.addColorStop(1, 'rgba(40, 60, 100, 0)');
        ctx.fillStyle = dustGradient;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
    } else {
      // Theme B: Very subtle hints
      for (let i = 0; i < 100; i++) {
        const x = Math.random() * 2048;
        const y = Math.random() * 1024;
        const radius = Math.random() * 60 + 30;
        const opacity = Math.random() * 0.04 + 0.01;
        
        const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `rgba(30, 50, 70, ${opacity})`);
        gradient.addColorStop(1, 'rgba(20, 35, 55, 0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
      }
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.needsUpdate = true;
    return texture;
  }, [isSpace]);
  
  // Secondary layer for depth
  const secondaryTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    
    ctx.clearRect(0, 0, 1024, 512);
    
    if (isSpace) {
      // Wispy clouds at different positions
      const wisps = [
        { x: 200, y: 256, rx: 250, ry: 150 },
        { x: 600, y: 180, rx: 300, ry: 120 },
        { x: 850, y: 320, rx: 220, ry: 140 },
      ];
      
      wisps.forEach(wisp => {
        const gradient = ctx.createRadialGradient(wisp.x, wisp.y, 0, wisp.x, wisp.y, wisp.rx);
        gradient.addColorStop(0, 'rgba(60, 90, 150, 0.25)');
        gradient.addColorStop(0.4, 'rgba(45, 70, 120, 0.15)');
        gradient.addColorStop(1, 'rgba(30, 50, 90, 0)');
        
        ctx.save();
        ctx.translate(wisp.x, wisp.y);
        ctx.scale(1, wisp.ry / wisp.rx);
        ctx.beginPath();
        ctx.arc(0, 0, wisp.rx, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();
        ctx.restore();
      });
    }
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.needsUpdate = true;
    return texture;
  }, [isSpace]);
  
  // Theme-aware opacity
  const primaryOpacity = isSpace ? 0.55 : 0.06;
  const secondaryOpacity = isSpace ? 0.35 : 0.03;
  
  if (!isSpace) {
    // Theme B doesn't need the nebula dome
    return null;
  }
  
  return (
    <group>
      {/* Primary nebula dome - large sphere surrounding the scene */}
      <mesh scale={[-450, 450, 450]} rotation={[0, 0.3, 0.1]}>
        <sphereGeometry args={[1, 64, 32]} />
        <meshBasicMaterial
          map={nebulaTexture}
          transparent
          opacity={primaryOpacity}
          depthWrite={false}
          toneMapped={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      
      {/* Secondary layer - slightly different rotation for depth */}
      <mesh scale={[-400, 400, 400]} rotation={[0.15, -0.2, 0.05]}>
        <sphereGeometry args={[1, 48, 24]} />
        <meshBasicMaterial
          map={secondaryTexture}
          transparent
          opacity={secondaryOpacity}
          depthWrite={false}
          toneMapped={false}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      
      {/* Tertiary subtle color wash for overall ambiance */}
      <mesh scale={[-500, 500, 500]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial
          color="#1a2a45"
          transparent
          opacity={0.08}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>
    </group>
  );
}

export default DistantNebula;
