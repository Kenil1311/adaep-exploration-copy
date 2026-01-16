/**
 * Volumetric Haze Component - HIGHLY VISIBLE VERSION
 * 
 * Creates visible wispy smoke/mist effect for Theme B.
 * Uses much lighter colors, higher opacity, and closer positioning.
 * 
 * Per spec:
 * - Should appear like wisps of smoke moving in background
 * - Much lighter color for visibility against dark background
 * - Higher base opacity (0.4-0.6)
 * - Positioned closer to camera (Z -10 to -25)
 * - Uses AdditiveBlending for ethereal glow
 */

import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface VolumetricHazeProps {
  enabled?: boolean;
  color?: string;
  opacity?: number;
}

interface WispConfig {
  position: [number, number, number];
  scale: [number, number];
  opacity: number;
  speed: number;
  phase: number;
  rotationSpeed: number;
}

export function VolumetricHaze({ 
  enabled = true, 
  color = '#5A8A9A', // Much lighter blue-gray
  opacity = 0.45 // Higher base opacity
}: VolumetricHazeProps) {
  const groupRef = useRef<THREE.Group>(null);
  
  // Multiple wisp configurations - CLOSER to camera, HIGHER opacity
  const wisps: WispConfig[] = useMemo(() => [
    { position: [0, 5, -18], scale: [100, 45], opacity: 0.55, speed: 0.008, phase: 0, rotationSpeed: 0.001 },
    { position: [-35, 0, -15], scale: [80, 38], opacity: 0.48, speed: 0.006, phase: Math.PI / 3, rotationSpeed: -0.0008 },
    { position: [30, -3, -12], scale: [70, 35], opacity: 0.52, speed: 0.007, phase: Math.PI / 2, rotationSpeed: 0.0012 },
    { position: [-15, 10, -22], scale: [90, 42], opacity: 0.42, speed: 0.005, phase: Math.PI, rotationSpeed: -0.0006 },
    { position: [20, 8, -20], scale: [75, 36], opacity: 0.50, speed: 0.009, phase: Math.PI * 1.5, rotationSpeed: 0.0009 },
    { position: [0, -6, -10], scale: [110, 40], opacity: 0.38, speed: 0.006, phase: Math.PI / 4, rotationSpeed: -0.001 },
    { position: [-45, 3, -25], scale: [85, 40], opacity: 0.35, speed: 0.004, phase: Math.PI * 0.75, rotationSpeed: 0.0007 },
    { position: [40, -2, -16], scale: [65, 32], opacity: 0.46, speed: 0.008, phase: Math.PI * 1.25, rotationSpeed: -0.0011 },
  ], []);

  // Create wispy smoke textures with LIGHTER colors
  const wispTextures = useMemo(() => {
    return wisps.map((_, index) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 256;
      const ctx = canvas.getContext('2d')!;
      
      // Clear
      ctx.clearRect(0, 0, 512, 256);
      
      // Use variation of lighter blue-gray colors
      const colors = [
        { inner: 'rgba(120, 160, 180, 0.6)', mid: 'rgba(100, 140, 160, 0.4)', outer: 'rgba(80, 120, 140, 0)' },
        { inner: 'rgba(130, 170, 190, 0.55)', mid: 'rgba(110, 150, 170, 0.35)', outer: 'rgba(90, 130, 150, 0)' },
        { inner: 'rgba(115, 155, 175, 0.58)', mid: 'rgba(95, 135, 155, 0.38)', outer: 'rgba(75, 115, 135, 0)' },
      ];
      const colorSet = colors[index % 3];
      
      // Seed for this wisp
      const seed = index * 137;
      const blobCount = 12 + (seed % 8);
      
      for (let i = 0; i < blobCount; i++) {
        const x = 50 + ((seed + i * 73) % 412);
        const y = 60 + ((seed + i * 47) % 136);
        const radiusX = 100 + ((seed + i * 31) % 120);
        const radiusY = 50 + ((seed + i * 23) % 60);
        
        // Create elliptical gradient for wispy look
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(radiusX / 100, radiusY / 100);
        
        const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 100);
        gradient.addColorStop(0, colorSet.inner);
        gradient.addColorStop(0.4, colorSet.mid);
        gradient.addColorStop(1, colorSet.outer);
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(0, 0, 100, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      
      // Add horizontal streaks for smoke-like layering
      for (let i = 0; i < 6; i++) {
        const y = 40 + ((seed + i * 89) % 176);
        
        const streakGradient = ctx.createLinearGradient(0, y - 40, 0, y + 40);
        streakGradient.addColorStop(0, 'rgba(100, 140, 160, 0)');
        streakGradient.addColorStop(0.3, 'rgba(110, 150, 170, 0.25)');
        streakGradient.addColorStop(0.5, 'rgba(120, 160, 180, 0.35)');
        streakGradient.addColorStop(0.7, 'rgba(110, 150, 170, 0.25)');
        streakGradient.addColorStop(1, 'rgba(100, 140, 160, 0)');
        
        ctx.fillStyle = streakGradient;
        ctx.fillRect(0, y - 40, 512, 80);
      }
      
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    });
  }, [wisps]);

  // Refs for each wisp mesh
  const wispRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Animate wisps with slow organic drift
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    
    wispRefs.current.forEach((mesh, index) => {
      if (mesh) {
        const config = wisps[index];
        const basePos = config.position;
        
        // Slow drifting motion - more pronounced
        mesh.position.x = basePos[0] + Math.sin(time * config.speed + config.phase) * 12;
        mesh.position.y = basePos[1] + Math.cos(time * config.speed * 0.7 + config.phase) * 5;
        mesh.position.z = basePos[2] + Math.sin(time * config.speed * 0.5 + config.phase * 1.3) * 6;
        
        // Slow rotation for organic feel
        mesh.rotation.z += config.rotationSpeed;
        
        // Subtle scale breathing
        const breathe = 1 + Math.sin(time * 0.3 + config.phase) * 0.05;
        mesh.scale.set(breathe, breathe, 1);
      }
    });
  });

  if (!enabled) return null;

  return (
    <group ref={groupRef}>
      {wisps.map((wisp, index) => (
        <mesh
          key={index}
          ref={(el) => { wispRefs.current[index] = el; }}
          position={wisp.position}
          rotation={[0.05, 0, 0]}
        >
          <planeGeometry args={[wisp.scale[0], wisp.scale[1]]} />
          <meshBasicMaterial
            map={wispTextures[index]}
            transparent
            opacity={opacity * wisp.opacity}
            depthWrite={false}
            toneMapped={false}
            blending={THREE.AdditiveBlending}
            color={color}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      
      {/* Additional foreground mist layer - very close */}
      <mesh position={[0, -4, -8]} rotation={[-0.15, 0, 0]}>
        <planeGeometry args={[180, 60]} />
        <meshBasicMaterial
          map={wispTextures[0]}
          transparent
          opacity={opacity * 0.35}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          color={color}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Background ambient haze layer */}
      <mesh position={[0, 0, -30]} rotation={[0, 0, 0.1]}>
        <planeGeometry args={[250, 120]} />
        <meshBasicMaterial
          map={wispTextures[2]}
          transparent
          opacity={opacity * 0.25}
          depthWrite={false}
          toneMapped={false}
          blending={THREE.AdditiveBlending}
          color="#6A9AAA"
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export default VolumetricHaze;
