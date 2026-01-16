/**
 * Renderer Configuration Component
 * 
 * Sets up proper tone mapping, exposure, color space for
 * museum-quality rendering. NO shadows, NO fog per Theme A spec.
 * Theme B uses exposure 1.3 for cinematic look.
 * 
 * Must be placed inside Canvas component.
 * Receives isCinematic as prop since Canvas has separate context tree.
 */

import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import * as THREE from "three";

interface RendererConfigProps {
  isCinematic?: boolean;
}

export function RendererConfig({ isCinematic = false }: RendererConfigProps) {
  const { gl, scene } = useThree();
  
  useEffect(() => {
    // Scene & Renderer Configuration - EXACT SPEC
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    // Theme B: 1.3 for cinematic depth, Theme A: 1.35
    gl.toneMappingExposure = isCinematic ? 1.3 : 1.35;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    
    // NO SHADOWS - per spec
    gl.shadowMap.enabled = false;
    
    // NO FOG - per spec (volumetric haze used instead for Theme B)
    scene.fog = null;
    
    return () => {};
  }, [gl, scene, isCinematic]);
  
  return null;
}

export default RendererConfig;
