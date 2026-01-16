import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

// Constants matching the reference implementation
const COUNT = 500;
const XY_BOUNDS = 40;
const Z_BOUNDS = 20;
const MAX_SPEED_FACTOR = 2;
const MAX_SCALE_FACTOR = 50;
const CHROMATIC_ABERRATION_OFFSET = 0.007;

// Reusable objects for performance
const tempObject = new THREE.Object3D();
const tempMatrix = new THREE.Matrix4();
const tempPosition = new THREE.Vector3();
const tempColor = new THREE.Color();

interface WarpStarsProps {
  isActive: boolean;
  onComplete?: () => void;
}

function WarpStars({ isActive, onComplete }: WarpStarsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const effectsRef = useRef<any>(null);
  const startTimeRef = useRef<number | null>(null);
  const hasCompletedRef = useRef(false);
  const wasActiveRef = useRef(false);

  // Initialize star positions
  const initialPositions = useMemo(() => {
    const positions: THREE.Vector3[] = [];
    for (let i = 0; i < COUNT; i++) {
      positions.push(new THREE.Vector3(
        (Math.random() - 0.5) * XY_BOUNDS,
        (Math.random() - 0.5) * XY_BOUNDS,
        (Math.random() - 0.5) * Z_BOUNDS
      ));
    }
    return positions;
  }, []);

  // Set up initial instance matrices
  useEffect(() => {
    if (!meshRef.current) return;
    
    for (let i = 0; i < COUNT; i++) {
      tempObject.position.copy(initialPositions[i]);
      tempObject.scale.set(1, 1, 1);
      tempObject.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObject.matrix);
      
      // Initialize colors
      tempColor.setRGB(1, 1, 1);
      meshRef.current.setColorAt(i, tempColor);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }
  }, [initialPositions]);

  // Reset when becoming active
  useEffect(() => {
    if (isActive && !wasActiveRef.current) {
      startTimeRef.current = null;
      hasCompletedRef.current = false;
      
      // Reset positions
      if (meshRef.current) {
        for (let i = 0; i < COUNT; i++) {
          tempObject.position.copy(initialPositions[i]);
          tempObject.scale.set(1, 1, 1);
          tempObject.updateMatrix();
          meshRef.current.setMatrixAt(i, tempObject.matrix);
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
      }
    }
    wasActiveRef.current = isActive;
  }, [isActive, initialPositions]);

  useFrame((state, delta) => {
    if (!meshRef.current || !isActive) return;

    // Initialize start time
    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - startTimeRef.current;
    
    // The magic velocity curve from reference: 1/(x^x)
    // Starts at 1 and rapidly decays toward 0
    const t = elapsed + 1;
    const velocity = 1 / Math.pow(t, t);

    // Check for completion (velocity essentially zero)
    if (velocity < 0.001 && !hasCompletedRef.current) {
      hasCompletedRef.current = true;
      onComplete?.();
    }

    // Update each star instance
    for (let i = 0; i < COUNT; i++) {
      meshRef.current.getMatrixAt(i, tempMatrix);
      tempPosition.setFromMatrixPosition(tempMatrix);

      // Move stars toward camera (positive Z)
      const zSpeed = Math.max(delta, velocity * MAX_SPEED_FACTOR);
      tempPosition.z += zSpeed;

      // Wrap around when passing camera
      if (tempPosition.z > Z_BOUNDS / 2) {
        tempPosition.z = -Z_BOUNDS / 2;
        // Randomize XY on wrap for variety
        tempPosition.x = (Math.random() - 0.5) * XY_BOUNDS;
        tempPosition.y = (Math.random() - 0.5) * XY_BOUNDS;
      }

      // Scale: stretch on Z axis based on velocity
      const stretchZ = Math.max(1, velocity * MAX_SCALE_FACTOR);
      tempObject.position.copy(tempPosition);
      tempObject.scale.set(1, 1, stretchZ);
      tempObject.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObject.matrix);

      // Color: bright white when in front (z > 0), fade to dark when behind
      if (tempPosition.z > 0) {
        tempColor.setRGB(1.5, 1.5, 1.5); // Bright white (HDR)
      } else {
        const brightness = 1 - (tempPosition.z / (-Z_BOUNDS / 2));
        tempColor.setRGB(brightness * 1.5, brightness * 1.5, brightness * 1.5);
      }
      meshRef.current.setColorAt(i, tempColor);
    }

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true;
    }

    // Update chromatic aberration with exponential decay
    if (effectsRef.current) {
      const caOffset = Math.max(0, Math.pow(0.5, elapsed) * CHROMATIC_ABERRATION_OFFSET);
      effectsRef.current.offset.set(caOffset, caOffset);
    }
  });

  return (
    <>
      <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshBasicMaterial color={[1.5, 1.5, 1.5]} toneMapped={false} />
      </instancedMesh>
      <EffectComposer>
        <Bloom 
          luminanceThreshold={0.2} 
          luminanceSmoothing={0.9}
          intensity={2}
          mipmapBlur 
        />
        <ChromaticAberration
          ref={effectsRef}
          blendFunction={BlendFunction.NORMAL}
          offset={new THREE.Vector2(CHROMATIC_ABERRATION_OFFSET, CHROMATIC_ABERRATION_OFFSET)}
          radialModulation={false}
          modulationOffset={0}
        />
      </EffectComposer>
    </>
  );
}

interface WarpTransitionProps {
  isActive: boolean;
  onMidpoint?: () => void;
  onComplete?: () => void;
}

export function WarpTransition({ isActive, onMidpoint, onComplete }: WarpTransitionProps) {
  const midpointCalledRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive) {
      midpointCalledRef.current = false;
      startTimeRef.current = null;
    }
  }, [isActive]);

  // Handle midpoint callback
  useFrame((state) => {
    if (!isActive || midpointCalledRef.current) return;
    
    if (startTimeRef.current === null) {
      startTimeRef.current = state.clock.elapsedTime;
    }
    
    const elapsed = state.clock.elapsedTime - startTimeRef.current;
    
    // Call midpoint at ~40% through the warp (around 1 second)
    if (elapsed > 1.0 && !midpointCalledRef.current) {
      midpointCalledRef.current = true;
      onMidpoint?.();
    }
  });

  if (!isActive) return null;

  return (
    <group>
      {/* Dark background */}
      <color attach="background" args={['#000000']} />
      
      {/* Ambient lighting */}
      <ambientLight intensity={0.1} />
      
      {/* Warp stars */}
      <WarpStars isActive={isActive} onComplete={onComplete} />
    </group>
  );
}

export default WarpTransition;
