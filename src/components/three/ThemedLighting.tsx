/**
 * Theme-Aware Museum-Grade Lighting Rig
 * 
 * Reads lighting configuration from theme.
 * NON-NEGOTIABLE: NO SHADOWS on directional lights.
 * 
 * Default (per spec):
 * - Ambient base (0.35, #9fb3d8)
 * - Key directional (1.8, #FFFFFF, NO shadows)
 * - Fill directional (0.7, #cad7ff)
 * - Rim directional (0.9, #bfd3ff)
 * - Environment studio map for reflections (0.1 intensity)
 */

import { Environment } from "@react-three/drei";
import { Theme } from "@/themes/types";

interface ThemedLightingProps {
  theme?: Theme;
}

export function ThemedLighting({ theme }: ThemedLightingProps) {
  const lighting = theme?.lighting;
  
  return (
    <>
      {/* AMBIENT BASE - from theme or default */}
      <ambientLight 
        intensity={lighting?.ambient.intensity ?? 0.35}
        color={lighting?.ambient.color ?? "#9fb3d8"}
      />
      
      {/* KEY LIGHT - from theme or default (NO shadows) */}
      <directionalLight
        position={lighting?.directional.position ?? [18, 22, 14]}
        intensity={lighting?.directional.intensity ?? 1.8}
        color={lighting?.directional.color ?? "#FFFFFF"}
        castShadow={false}
      />
      
      {/* FILL LIGHT - per spec */}
      <directionalLight
        position={[-14, 10, -12]}
        intensity={0.7}
        color="#cad7ff"
      />
      
      {/* RIM LIGHT - per spec */}
      <directionalLight
        position={[0, 12, -22]}
        intensity={0.9}
        color="#bfd3ff"
      />
      
      {/* ENVIRONMENT MAP - Subtle reflections */}
      <Environment preset="studio" environmentIntensity={0.1} />
    </>
  );
}

export default ThemedLighting;
