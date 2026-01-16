import { useEffect, useMemo, useRef } from "react";
import { Clone, useAnimations, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface FalconModelProps {
  isHovered?: boolean;
  isActive?: boolean;
  /** Extra multiplier applied after auto-fit scaling */
  scale?: number;
  /** Token to force animation restart when changed */
  playToken?: number;
}

export function FalconModel({ isHovered = false, isActive = false, scale = 1, playToken = 0 }: FalconModelProps) {
  const group = useRef<THREE.Group>(null);
  const modelRoot = useRef<THREE.Group>(null);

  const { scene, animations } = useGLTF("/models/falcon_fly_embedded.gltf");
  const { actions, mixer, names } = useAnimations(animations, group);

  const fit = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;

    return {
      center,
      maxDim,
      // Fit the model into ~2 world units so it reads well inside a small avatar canvas.
      baseScale: 2 / maxDim,
    };
  }, [scene]);

  useEffect(() => {
    if (!modelRoot.current) return;

    // Center the model without mutating the cached GLTF scene.
    modelRoot.current.position.set(-fit.center.x, -fit.center.y, -fit.center.z);

    // Common GLTF orientation fix: face the camera.
    modelRoot.current.rotation.set(0, Math.PI, 0);
  }, [fit.center.x, fit.center.y, fit.center.z]);

  useEffect(() => {
    if (!group.current) return;
    group.current.scale.setScalar(fit.baseScale * scale);
  }, [fit.baseScale, scale]);

  // Play first animation clip if available - re-run when playToken changes
  useEffect(() => {
    const clipName = names[0];
    const action = clipName ? actions[clipName] : undefined;

    if (action) {
      // Full reset and play to ensure animation starts
      action.reset();
      action.enabled = true;
      action.paused = false;
      action.setLoop(THREE.LoopRepeat, Infinity);
      // Slow down animation: 0.25 = 4x slower (10 frames → feels like 40 frames)
      action.setEffectiveTimeScale(0.25);
      action.setEffectiveWeight(1);
      action.fadeIn(0.25).play();
      
      // Ensure mixer is running
      if (mixer) {
        mixer.timeScale = 1;
      }
    }

    // Don't fade out on cleanup - keep animation running
    return () => {};
  }, [actions, names, mixer, playToken]);
  
  // Keep animation playing continuously (prevents freeze on click)
  useEffect(() => {
    const clipName = names[0];
    const action = clipName ? actions[clipName] : undefined;
    
    if (action && !action.isRunning()) {
      action.play();
    }
  }, [actions, names, isHovered, isActive]);

  useFrame((state, delta) => {
    // Update animation mixer for animation playback
    if (mixer) mixer.update(delta);

    if (!group.current) return;

    // Subtle float
    group.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.08;

    // Turntable rotation - continuous slow spin
    const turntableSpeed = 0.3; // radians per second
    group.current.rotation.y += delta * turntableSpeed;
    
    // Add subtle wobble on hover
    if (isHovered) {
      group.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.8) * 0.1;
    } else {
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0, 0.1);
    }

    // Hover scale (auto-fit already applied)
    const targetScale = fit.baseScale * scale * (isHovered ? 1.12 : 1);
    group.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);

    // Optional active emphasis (kept subtle)
    if (isActive) {
      group.current.position.y += Math.sin(state.clock.elapsedTime * 6) * 0.01;
    }
  });

  return (
    <group ref={group} dispose={null}>
      <group ref={modelRoot}>
        <Clone object={scene} />
      </group>
    </group>
  );
}

useGLTF.preload("/models/falcon_fly_embedded.gltf");
