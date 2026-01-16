import { useRef, useMemo, useCallback, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Float, Line, Billboard, ContactShadows } from '@react-three/drei';
import { DistantNebula } from '@/components/three/DistantNebula';
import { useTheme } from '@/contexts/ThemeContext';
import { 
  ThemedGrid, 
  ThemedLighting,
  GradientBackground 
} from '@/components/three/ThemedComponents';
import { ThemedStars } from '@/components/three/ThemedStars';
import { VolumetricHaze } from '@/components/three/VolumetricHaze';
import { Theme } from '@/themes/types';
import * as THREE from 'three';
import { 
  Initiative, 
  InitiativePerspective, 
  initiatives,
  getInitiativesByAwardType,
  awardTypeInfo,
} from '@/data/initiativeData';
import { entities as allEntities } from '@/data/assessmentData';
import { InitiativeLens } from '@/components/ui/InitiativeLensSwitcher';

interface InitiativeSceneProps {
  perspective: InitiativePerspective;
  onPerspectiveChange: (perspective: InitiativePerspective) => void;
  onInitiativeSelect: (initiative: Initiative | null) => void;
  selectedInitiative: Initiative | null;
  cameraTarget: { position: [number, number, number]; lookAt: [number, number, number] } | null;
  lens?: InitiativeLens;
  onHoverInitiative?: (initiative: Initiative | null) => void;
}

const CATEGORIES: InitiativePerspective[] = ['strategic-impact', 'digital-ai', 'community-family'];

// Carousel positions - selected in front, others in back with depth
function getCategoryTransform(
  category: InitiativePerspective,
  selectedCategory: InitiativePerspective
): { position: [number, number, number]; scale: number; opacity: number } {
  const selectedIndex = CATEGORIES.indexOf(selectedCategory);
  const categoryIndex = CATEGORIES.indexOf(category);
  const relativePosition = (categoryIndex - selectedIndex + 3) % 3;
  
  // Active category at front with full opacity, background categories recessed but visible
  const transforms = {
    0: { position: [0, 0, 0] as [number, number, number], scale: 1.0, opacity: 1.0 },
    1: { position: [25, 0, -30] as [number, number, number], scale: 0.5, opacity: 0.45 },
    2: { position: [-25, 0, -30] as [number, number, number], scale: 0.5, opacity: 0.45 },
  };
  
  return transforms[relativePosition as 0 | 1 | 2];
}

// Get position for initiative node within its category cluster
// Reduced radius and vertical spread for tighter clustering
function getInitiativePosition(index: number, totalInCategory: number): [number, number, number] {
  const angle = (index / totalInCategory) * Math.PI * 2;
  const radius = 10; // Increased for spacing
  return [
    Math.cos(angle) * radius,
    Math.sin(index * 1.5) * 3.5, // Increased vertical spread
    Math.sin(angle) * radius,
  ];
}

// Parse budget string to numeric value
function parseBudget(budget: string): number {
  const match = budget.match(/AED\s*([\d.]+)\s*(Million|Billion)?/i);
  if (!match) return 50;
  const value = parseFloat(match[1]);
  const unit = match[2]?.toLowerCase();
  if (unit === 'billion') return value * 1000;
  return value;
}

// Get node scale based on lens
function getNodeScale(initiative: Initiative, lens: InitiativeLens): number {
  switch (lens) {
    case 'budget': {
      const budgetValue = parseBudget(initiative.budget);
      return 0.8 + Math.min(budgetValue / 300, 1) * 0.7;
    }
    case 'impact': {
      const impactScales: Record<string, number> = { 
        Small: 0.7, Medium: 0.9, Large: 1.1, Transformational: 1.4 
      };
      return impactScales[initiative.impactSize] || 1.0;
    }
    case 'team-size': {
      const teamSize = 1 + initiative.collaboratingEntities.length;
      return 0.7 + Math.min(teamSize / 6, 1) * 0.7;
    }
    default:
      return 0.8 + (initiative.overallScore / 100) * 0.6;
  }
}

// =============================================================================
// THEME A: ORBITAL SPHERE SYSTEM (Space Theme)
// Large pearlescent core sphere with orbiting satellite entities
// Award-type-specific colors and texturing
// =============================================================================

// Award type color palettes for core spheres
const awardCoreColors: Record<string, { base: string; emissive: string; rim: string }> = {
  'strategic-impact': { base: '#FFF8E8', emissive: '#D4AF37', rim: '#FFD700' },
  'digital-ai': { base: '#E0F4FF', emissive: '#00A8E8', rim: '#4DD0E1' },
  'community-family': { base: '#FFF0E8', emissive: '#E07020', rim: '#FFB74D' },
};

function OrbitalInitiativeNode({ 
  initiative, 
  position, 
  isSelected, 
  isHighlighted,
  onClick,
  lens = 'score',
  groupScale = 1,
  groupOpacity = 1,
  theme,
  onHover,
}: { 
  initiative: Initiative;
  position: [number, number, number];
  isSelected: boolean;
  isHighlighted: boolean;
  onClick: () => void;
  lens?: InitiativeLens;
  groupScale?: number;
  groupOpacity?: number;
  theme: Theme;
  onHover?: (initiative: Initiative | null) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  // Award-type-specific colors
  const awardColors = awardCoreColors[initiative.awardType] || awardCoreColors['strategic-impact'];
  const color = awardTypeInfo[initiative.awardType].color;
  const baseScale = getNodeScale(initiative, lens);
  const scale = baseScale * groupScale;
  const coreRadius = scale * 1.2;
  // Base (per-category) opacity. Category-level fade is applied by the parent group.
  const opacity = isHighlighted ? 1 : 0.3;

  // Random phase for this initiative (consistent based on id)
  const randomPhase = useMemo(() => {
    let hash = 0;
    for (let i = 0; i < initiative.id.length; i++) {
      hash = ((hash << 5) - hash) + initiative.id.charCodeAt(i);
    }
    return (hash % 1000) / 1000 * Math.PI * 2;
  }, [initiative.id]);

  useFrame((state) => {
    if (meshRef.current) {
      // Unique rotation speed based on initiative
      const rotationSpeed = 0.0008 + (randomPhase * 0.0004);
      meshRef.current.rotation.y += rotationSpeed;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2 + randomPhase) * 0.05;
      
      if (hovered || isSelected) {
        const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.5 + randomPhase) * 0.025;
        meshRef.current.scale.setScalar(coreRadius * pulse);
      }
    }
  });

  return (
    <group position={position}>
      {/* Core Sphere - Award-type colored, pearlescent */}
      <mesh
        ref={meshRef}
        scale={coreRadius}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); onHover?.(initiative); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); onHover?.(null); document.body.style.cursor = 'auto'; }}
      >
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial
          color={awardColors.base}
          emissive={awardColors.emissive}
          emissiveIntensity={hovered || isSelected ? 0.35 : 0.22}
          transparent
          opacity={opacity}
          roughness={0.22}
          metalness={0.18}
          clearcoat={0.5}
          clearcoatRoughness={0.08}
          envMapIntensity={0.5}
        />
      </mesh>

      {/* Subtle internal glow - award color */}
      <mesh scale={coreRadius * 0.92}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color={awardColors.emissive}
          transparent
          opacity={opacity * 0.18}
          side={THREE.BackSide}
        />
      </mesh>
      
      {/* Outer rim glow for highlight */}
      {(isHighlighted || hovered) && (
        <mesh scale={coreRadius * 1.08}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial
            color={awardColors.rim}
            transparent
            opacity={opacity * 0.12}
            side={THREE.BackSide}
          />
        </mesh>
      )}

      {/* Orbit rings with random tilt */}
      <OrbitalRings 
        initiative={initiative} 
        coreRadius={coreRadius} 
        opacity={opacity}
        color={color}
        randomPhase={randomPhase}
      />

      {/* Orbiting entity satellites with random speeds */}
      <OrbitalSatellites 
        initiative={initiative} 
        coreRadius={coreRadius} 
        opacity={opacity}
        color={color}
        randomPhase={randomPhase}
      />

      {/* Labels - Billboard ensures always facing camera */}
      {(hovered || isSelected) && groupOpacity > 0.5 && (
        <Billboard follow={true}>
          <Float speed={1.5} rotationIntensity={0} floatIntensity={0.15}>
            <Text
              position={[0, coreRadius + 2.2, 0]}
              fontSize={0.45}
              color="#E6E8EC"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.05}
              outlineColor="#000000"
              maxWidth={10}
              textAlign="center"
            >
              {initiative.name}
            </Text>
            <Text
              position={[0, coreRadius + 1.2, 0]}
              fontSize={0.35}
              color={color}
              anchorX="center"
              anchorY="middle"
            >
              {`Score: ${initiative.overallScore}`}
            </Text>
          </Float>
        </Billboard>
      )}
    </group>
  );
}

// Visible orbit rings around the core sphere with random tilt
function OrbitalRings({ 
  initiative, 
  coreRadius, 
  opacity,
  color,
  randomPhase = 0,
}: { 
  initiative: Initiative;
  coreRadius: number;
  opacity: number;
  color: string;
  randomPhase?: number;
}) {
  const entityCount = 1 + initiative.collaboratingEntities.length;
  const ring1Radius = coreRadius * 2.2;  // Increased spacing
  const ring2Radius = coreRadius * 3.8;  // Increased spacing
  
  // Random tilt variations based on initiative
  const tiltX = Math.PI / 2.5 + (randomPhase * 0.15 - 0.075);
  const tiltZ = (randomPhase * 0.2 - 0.1);
  
  return (
    <group rotation={[tiltX, 0, tiltZ]}>
      {/* Inner ring (lead entity) */}
      <mesh>
        <ringGeometry args={[ring1Radius - 0.02, ring1Radius + 0.02, 64]} />
        <meshBasicMaterial 
          color="#E8D5A8" 
          transparent 
          opacity={opacity * 0.28} 
          side={THREE.DoubleSide} 
        />
      </mesh>
      
      {/* Outer ring(s) for collaborating entities */}
      {entityCount > 1 && (
        <mesh rotation={[0.1, 0, randomPhase * 0.1]}>
          <ringGeometry args={[ring2Radius - 0.02, ring2Radius + 0.02, 64]} />
          <meshBasicMaterial 
            color={color} 
            transparent 
            opacity={opacity * 0.18} 
            side={THREE.DoubleSide} 
          />
        </mesh>
      )}
    </group>
  );
}

// Orbiting satellite spheres for entities with random speeds and directions
function OrbitalSatellites({ 
  initiative, 
  coreRadius, 
  opacity,
  color,
  randomPhase = 0,
}: { 
  initiative: Initiative;
  coreRadius: number;
  opacity: number;
  color: string;
  randomPhase?: number;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const allEntities = [initiative.leadEntity, ...initiative.collaboratingEntities];
  const entityCount = allEntities.length;
  
  // Generate random speeds and directions for each satellite
  const satelliteConfigs = useMemo(() => {
    return allEntities.map((_, index) => ({
      speed: 0.08 + (((randomPhase * 1000 + index * 137) % 100) / 100) * 0.12,
      direction: index % 2 === 0 ? 1 : -1,
      // Small phase offset (max π/6 = 30°) to prevent angular overlap while maintaining separation
      phaseOffset: ((randomPhase * 1000 + index * 73) % 100) / 100 * (Math.PI / 6),
      verticalOscillation: 0.2 + (((randomPhase * 1000 + index * 47) % 100) / 100) * 0.3,
    }));
  }, [allEntities.length, randomPhase]);

  useFrame((state) => {
    if (groupRef.current) {
      // Main rotation with random direction
      const direction = randomPhase > Math.PI ? -1 : 1;
      const speed = 0.1 + (randomPhase * 0.05);
      groupRef.current.rotation.y += speed * 0.015 * direction;
    }
  });

  return (
    <group ref={groupRef} rotation={[Math.PI / 8 + randomPhase * 0.1, randomPhase * 0.15, 0]}>
      {allEntities.map((entityId, index) => {
        const config = satelliteConfigs[index];
        const isLead = entityId === initiative.leadEntity;
        const orbitRadius = isLead ? coreRadius * 2.2 : coreRadius * (3.5 + (index * 0.5));  // Increased spacing
        const baseAngle = isLead ? 0 : ((index - 1) / Math.max(entityCount - 1, 1)) * Math.PI * 2;
        const satelliteSize = isLead ? 0.5 : 0.28;
        
        // Dynamic position based on config
        const animatedAngle = baseAngle + config.phaseOffset;
        const satellitePos: [number, number, number] = [
          Math.cos(animatedAngle) * orbitRadius,
          Math.sin(index * 0.5 + config.phaseOffset) * config.verticalOscillation,
          Math.sin(animatedAngle) * orbitRadius,
        ];

        return (
          <group key={entityId}>
            {/* Connection line */}
            <Line
              points={[[0, 0, 0], satellitePos]}
              color={isLead ? '#E8D5A8' : color}
              opacity={opacity * (isLead ? 0.4 : 0.2)}
              transparent
              lineWidth={isLead ? 1.5 : 1}
            />
            
            {/* Satellite sphere */}
            <mesh position={satellitePos}>
              <sphereGeometry args={[satelliteSize, 32, 32]} />
              <meshPhysicalMaterial
                color={isLead ? '#E8D5A8' : '#8FBCCC'}
                emissive={isLead ? '#E8D5A8' : color}
                emissiveIntensity={isLead ? 0.4 : 0.2}
                transparent
                opacity={opacity}
                roughness={0.3}
                metalness={0.2}
                clearcoat={0.3}
              />
            </mesh>
            
            {/* Lead entity rim light */}
            {isLead && (
              <mesh position={satellitePos} rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[satelliteSize * 1.2, satelliteSize * 1.5, 24]} />
                <meshBasicMaterial 
                  color="#E8D5A8" 
                  transparent 
                  opacity={opacity * 0.25} 
                  side={THREE.DoubleSide} 
                />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

// Award platform colors - golden/metallic tones matching reference
const platformColors: Record<string, { base: string; glow: string; ring: string }> = {
  'strategic-impact': { base: '#C9A227', glow: '#FFD700', ring: '#F4D03F' },
  'digital-ai': { base: '#2E8BC0', glow: '#00D4FF', ring: '#4DD0E1' },
  'community-family': { base: '#C07020', glow: '#FF9800', ring: '#FFB74D' },
};

function PlatformInitiativeNode({ 
  initiative, 
  position, 
  isSelected, 
  isHighlighted,
  onClick,
  lens = 'score',
  groupScale = 1,
  groupOpacity = 1,
  theme,
}: { 
  initiative: Initiative;
  position: [number, number, number];
  isSelected: boolean;
  isHighlighted: boolean;
  onClick: () => void;
  lens?: InitiativeLens;
  groupScale?: number;
  groupOpacity?: number;
  theme: Theme;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pillarRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  
  const awardColor = awardTypeInfo[initiative.awardType].color;
  const platColors = platformColors[initiative.awardType] || platformColors['strategic-impact'];
  const baseScale = getNodeScale(initiative, lens);
  const scale = baseScale * groupScale;
  const platformRadius = scale * 1.8;
  const pillarHeight = scale * 6;
  // Base (per-category) opacity. Category-level fade is applied by the parent group.
  const opacity = isHighlighted ? 1 : 0.35;

  // Get entity list - lead first, then collaborating
  const allEntityIds = [initiative.leadEntity, ...initiative.collaboratingEntities];
  const entityCount = allEntityIds.length;
  
  // Entity marker placement radius (grounded around platform)
  const markerRadius = platformRadius * 2.5;

  // Create radial halo texture for platform
  const haloTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    
    ctx.clearRect(0, 0, 256, 256);
    
    // Radial gradient: solid at center, fading to transparent
    const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, `${platColors.glow}40`);
    gradient.addColorStop(0.3, `${platColors.glow}30`);
    gradient.addColorStop(0.5, `${platColors.glow}18`);
    gradient.addColorStop(0.75, `${platColors.glow}08`);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 256, 256);
    
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }, [platColors.glow]);

  useFrame((state) => {
    if (pillarRef.current) {
      // Subtle upward energy pulse
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.03;
      pillarRef.current.scale.y = pulse;
    }
  });

  return (
    <group position={position} ref={groupRef}>
      {/* ===== RADIAL HALO with fadeout ===== */}
      <mesh position={[0, -0.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[platformRadius * 6, platformRadius * 6]} />
        <meshBasicMaterial
          map={haloTexture}
          transparent
          opacity={opacity * 0.6}
          depthWrite={false}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      
      {/* ===== MAIN PLATFORM - Golden metallic disc ===== */}
      <mesh
        position={[0, 0, 0]}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto'; }}
      >
        <cylinderGeometry args={[platformRadius, platformRadius * 1.15, 0.25, 48]} />
        <meshPhysicalMaterial
          color={platColors.base}
          emissive={platColors.glow}
          emissiveIntensity={hovered || isSelected ? 0.45 : 0.28}
          transparent
          opacity={opacity * 0.95}
          roughness={0.25}
          metalness={0.75}
          clearcoat={0.3}
        />
      </mesh>
      
      {/* Inner platform disk - raised slightly */}
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[platformRadius * 0.65, platformRadius * 0.7, 0.12, 36]} />
        <meshPhysicalMaterial
          color={platColors.base}
          emissive={platColors.glow}
          emissiveIntensity={0.38}
          transparent
          opacity={opacity * 0.92}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Platform edge glow ring */}
      <mesh position={[0, 0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[platformRadius * 0.92, platformRadius * 1.03, 64]} />
        <meshBasicMaterial
          color={platColors.glow}
          transparent
          opacity={opacity * 0.55}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ===== CENTRAL LIGHT PILLAR (Impact Pillar) ===== */}
      <mesh ref={pillarRef} position={[0, pillarHeight / 2 + 0.2, 0]}>
        <cylinderGeometry args={[0.12, 0.22, pillarHeight, 16]} />
        <meshBasicMaterial
          color={platColors.glow}
          transparent
          opacity={opacity * 0.75}
        />
      </mesh>

      {/* Pillar inner core (brighter) */}
      <mesh position={[0, pillarHeight / 2 + 0.2, 0]}>
        <cylinderGeometry args={[0.06, 0.12, pillarHeight * 0.95, 12]} />
        <meshBasicMaterial
          color="#FFFFFF"
          transparent
          opacity={opacity * 0.5}
        />
      </mesh>

      {/* Pillar top glow sphere */}
      <mesh position={[0, pillarHeight + 0.4, 0]}>
        <sphereGeometry args={[0.5, 20, 20]} />
        <meshBasicMaterial
          color={platColors.glow}
          transparent
          opacity={opacity * 0.7}
        />
      </mesh>
      
      {/* Pillar halo ring at top */}
      <mesh position={[0, pillarHeight + 0.4, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.95, 32]} />
        <meshBasicMaterial
          color={platColors.glow}
          transparent
          opacity={opacity * 0.35}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ===== GROUNDED ENTITY MARKERS (No orbiting!) ===== */}
      {allEntityIds.map((entityId, index) => {
        const isLead = entityId === initiative.leadEntity;
        // Position entities in an arc around the platform
        const angle = (index / entityCount) * Math.PI * 2 - Math.PI / 2; // Start from front
        const markerDist = isLead ? markerRadius * 0.8 : markerRadius;
        const markerHeight = isLead ? 2.0 : 1.2;
        const markerX = Math.cos(angle) * markerDist;
        const markerZ = Math.sin(angle) * markerDist;
        const sphereSize = isLead ? 0.4 : 0.25;
        
        return (
          <group key={entityId}>
            {/* Ground connection line from platform to marker base */}
            <Line
              points={[
                [platformRadius * 0.9 * Math.cos(angle), 0, platformRadius * 0.9 * Math.sin(angle)],
                [markerX, 0, markerZ],
              ]}
              color={isLead ? platColors.glow : platColors.ring}
              opacity={opacity * (isLead ? 0.5 : 0.3)}
              transparent
              lineWidth={isLead ? 2 : 1}
            />
            
            {/* Vertical marker cylinder (grounded pillar) */}
            <mesh position={[markerX, markerHeight / 2, markerZ]}>
              <cylinderGeometry args={[0.08, 0.1, markerHeight, 12]} />
              <meshPhysicalMaterial
                color={isLead ? platColors.glow : platColors.ring}
                emissive={isLead ? platColors.glow : platColors.ring}
                emissiveIntensity={isLead ? 0.4 : 0.2}
                transparent
                opacity={opacity * 0.8}
                roughness={0.3}
                metalness={0.5}
              />
            </mesh>
            
            {/* Entity sphere on top of marker */}
            <mesh position={[markerX, markerHeight + sphereSize + 0.1, markerZ]}>
              <sphereGeometry args={[sphereSize, 20, 20]} />
              <meshPhysicalMaterial
                color={isLead ? '#FFD700' : '#8FBCCC'}
                emissive={isLead ? '#FFD700' : platColors.ring}
                emissiveIntensity={isLead ? 0.5 : 0.25}
                transparent
                opacity={opacity}
                roughness={0.25}
                metalness={0.4}
                clearcoat={0.3}
              />
            </mesh>
            
            {/* Lead entity gets an extra glow ring */}
            {isLead && (
              <mesh position={[markerX, markerHeight + sphereSize + 0.1, markerZ]} rotation={[Math.PI / 2, 0, 0]}>
                <ringGeometry args={[sphereSize * 1.4, sphereSize * 1.8, 24]} />
                <meshBasicMaterial
                  color="#FFD700"
                  transparent
                  opacity={opacity * 0.35}
                  side={THREE.DoubleSide}
                />
              </mesh>
            )}
            
            {/* Marker base glow */}
            <mesh position={[markerX, 0.02, markerZ]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[isLead ? 0.5 : 0.3, 24]} />
              <meshBasicMaterial
                color={isLead ? platColors.glow : platColors.ring}
                transparent
                opacity={opacity * 0.25}
                side={THREE.DoubleSide}
              />
            </mesh>
          </group>
        );
      })}
      
      {/* Entity count label below platform */}
      <Text
        position={[0, -1.2, 0]}
        fontSize={0.26}
        color={platColors.ring}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000000"
      >
        {entityCount} {entityCount === 1 ? 'Entity' : 'Entities'}
      </Text>

      {/* Labels on hover */}
      {(hovered || isSelected) && groupOpacity > 0.5 && (
        <Float speed={1.5} rotationIntensity={0} floatIntensity={0.1}>
          <Text
            position={[0, pillarHeight + 2.5, 0]}
            fontSize={0.45}
            color="#E6E8EC"
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.05}
            outlineColor="#000000"
            maxWidth={10}
            textAlign="center"
          >
            {initiative.name}
          </Text>
          <Text
            position={[0, pillarHeight + 1.6, 0]}
            fontSize={0.35}
            color={awardColor}
            anchorX="center"
            anchorY="middle"
          >
            {`Score: ${initiative.overallScore}`}
          </Text>
        </Float>
      )}
    </group>
  );
}

// =============================================================================
// CATEGORY GROUP - Selects between Orbital (Theme A) and Platform (Theme B)
// =============================================================================

function CategoryGroup({
  category,
  selectedCategory,
  selectedInitiative,
  onInitiativeClick,
  lens,
  theme,
  onHoverInitiative,
}: {
  category: InitiativePerspective;
  selectedCategory: InitiativePerspective;
  selectedInitiative: Initiative | null;
  onInitiativeClick: (initiative: Initiative) => void;
  lens: InitiativeLens;
  theme: Theme;
  onHoverInitiative?: (initiative: Initiative | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const categoryInitiatives = useMemo(() => getInitiativesByAwardType(category), [category]);
  const transform = getCategoryTransform(category, selectedCategory);
  const info = awardTypeInfo[category];
  const isActive = category === selectedCategory;
  const isCinematic = theme.id === 'corporate';
  const wasActive = useRef(isActive);
  
  // Animated position/scale
  const currentPos = useRef(new THREE.Vector3(...transform.position));
  const currentScale = useRef(transform.scale);
  const currentOpacity = useRef(transform.opacity);

  // Force immediate opacity reset when becoming active - clear baseOpacity cache
  useEffect(() => {
    if (isActive && !wasActive.current) {
      // Just became active - snap to full opacity immediately
      currentOpacity.current = 1.0;
      
      // Clear baseOpacity cache so materials recapture their full authored opacity
      if (groupRef.current) {
        groupRef.current.traverse((obj) => {
          const material = (obj as any).material;
          if (!material) return;
          const materials = Array.isArray(material) ? material : [material];
          for (const m of materials) {
            if (m?.userData) {
              delete m.userData.baseOpacity;
            }
          }
        });
      }
    }
    wasActive.current = isActive;
  }, [isActive]);

  const lastAppliedOpacity = useRef<number | null>(null);

  useFrame(() => {
    if (groupRef.current) {
      currentPos.current.lerp(new THREE.Vector3(...transform.position), 0.04);
      groupRef.current.position.copy(currentPos.current);
      currentScale.current = THREE.MathUtils.lerp(currentScale.current, transform.scale, 0.04);
      groupRef.current.scale.setScalar(currentScale.current);

      // Smooth category fade (IMPORTANT: do this in r3f, not via React props)
      const targetOpacity = isActive ? 1.0 : transform.opacity;
      if (isActive && !wasActive.current) {
        // Snap immediately when a category becomes active (prevents "stuck dim" state)
        currentOpacity.current = 1.0;
      }
      currentOpacity.current = THREE.MathUtils.lerp(
        currentOpacity.current,
        targetOpacity,
        isActive ? 0.12 : 0.04
      );
      wasActive.current = isActive;

      // Apply opacity multiplier to all materials under this category group
      if (
        lastAppliedOpacity.current === null ||
        Math.abs(lastAppliedOpacity.current - currentOpacity.current) > 0.005
      ) {
        lastAppliedOpacity.current = currentOpacity.current;

        groupRef.current.traverse((obj) => {
          const material = (obj as any).material;
          if (!material) return;

          const materials = Array.isArray(material) ? material : [material];
          for (const m of materials) {
            if (!m || typeof m.opacity !== 'number') continue;
            m.userData = m.userData || {};
            if (m.userData.baseOpacity == null) {
              // Base opacity is whatever the component authored (highlight factor, etc.)
              m.userData.baseOpacity = m.opacity;
            }
            m.transparent = true;
            m.opacity = m.userData.baseOpacity * currentOpacity.current;
          }
        });
      }
    }
  });

  // Always use OrbitalInitiativeNode for both themes (consistent sphere representation)
  const NodeComponent = OrbitalInitiativeNode;

  return (
    <group ref={groupRef}>
      {/* Category label */}
      <Billboard follow={true}>
        <Text
          position={[0, 14, 0]}
          fontSize={isActive ? 1.2 : 0.8}
          color={info.color}
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#000000"
        >
          {info.shortName}
        </Text>
        <Text
          position={[0, 12.5, 0]}
          fontSize={0.5}
          color={info.color}
          anchorX="center"
          anchorY="middle"
        >
          {`${categoryInitiatives.length} Initiative${categoryInitiatives.length !== 1 ? 's' : ''}`}
        </Text>
      </Billboard>

      {/* Initiative nodes */}
      {categoryInitiatives.map((initiative, index) => {
        const position = getInitiativePosition(index, categoryInitiatives.length);
        
        return (
          <NodeComponent
            key={initiative.id}
            initiative={initiative}
            position={position}
            isSelected={selectedInitiative?.id === initiative.id}
            isHighlighted={isActive}
            onClick={() => onInitiativeClick(initiative)}
            lens={lens}
            groupScale={1}
            groupOpacity={transform.opacity}
            theme={theme}
            onHover={onHoverInitiative}
          />
        );
      })}
    </group>
  );
}

// =============================================================================
// CAMERA CONTROLLER
// =============================================================================

function CameraController({ 
  target, 
  perspective 
}: { 
  target: { position: [number, number, number]; lookAt: [number, number, number] } | null;
  perspective: InitiativePerspective;
}) {
  const { camera } = useThree();
  // More top-down view: higher Y, closer Z for better overview
  const targetPosition = useRef(new THREE.Vector3(0, 40, 30));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 5, 0));
  const isAnimating = useRef(false);
  const lastPerspective = useRef(perspective);
  const wasZoomedIn = useRef(false);

  useEffect(() => {
    if (perspective !== lastPerspective.current) {
      isAnimating.current = true;
      lastPerspective.current = perspective;
    }
  }, [perspective]);

  useEffect(() => {
    if (target) {
      wasZoomedIn.current = true;
      isAnimating.current = true;
      targetPosition.current.set(...target.position);
      targetLookAt.current.set(...target.lookAt);
    } else if (wasZoomedIn.current) {
      isAnimating.current = true;
      wasZoomedIn.current = false;
      targetPosition.current.set(0, 40, 30); // More top-down default
      targetLookAt.current.set(0, 0, 0);
    }
  }, [target]);

  useFrame(() => {
    if (!isAnimating.current) return;

    camera.position.lerp(targetPosition.current, 0.05);
    currentLookAt.current.lerp(targetLookAt.current, 0.08);
    camera.lookAt(currentLookAt.current);

    const distance = camera.position.distanceTo(targetPosition.current);
    if (distance < 0.5) {
      isAnimating.current = false;
    }
  });

  return null;
}

// =============================================================================
// MAIN SCENE CONTENT
// =============================================================================

function SceneContent({ 
  perspective,
  onInitiativeSelect,
  selectedInitiative,
  cameraTarget,
  lens = 'score',
  theme,
  onHoverInitiative,
}: Omit<InitiativeSceneProps, 'onPerspectiveChange'> & { theme: Theme }) {
  const handleInitiativeClick = useCallback((initiative: Initiative) => {
    onInitiativeSelect(initiative);
  }, [onInitiativeSelect]);

  const isCinematic = theme.id === 'corporate';

  return (
    <>
      <CameraController target={cameraTarget} perspective={perspective} />
      
      {/* Gradient background */}
      <GradientBackground gradientColors={theme.background.gradientColors as [string, string, string]} />
      
      {/* Theme-specific background elements */}
      {!isCinematic && theme.stars?.enabled && (
        <>
          <ThemedStars theme={theme} />
          <DistantNebula theme={theme} />
        </>
      )}
      
      {isCinematic && theme.volumetricHaze?.enabled && (
        <VolumetricHaze 
          enabled={true}
          color={theme.volumetricHaze.color}
          opacity={theme.volumetricHaze.opacity}
        />
      )}
      
      {/* Lighting */}
      <ThemedLighting />
      
      {/* Ground grid for cinematic theme */}
      {isCinematic && (
        <ThemedGrid primaryColor={theme.grid.primaryColor} opacity={theme.grid.opacity} />
      )}
      
      {/* ContactShadows for grounding entities */}
      <ContactShadows
        position={[0, -15.01, 0]}
        opacity={isCinematic ? 0.45 : 0.35}
        blur={isCinematic ? 4 : 3}
        far={6}
        resolution={1024}
      />
      
      {/* All three category groups in carousel formation */}
      {CATEGORIES.map((category) => (
        <CategoryGroup
          key={category}
          category={category}
          selectedCategory={perspective}
          selectedInitiative={selectedInitiative}
          onInitiativeClick={handleInitiativeClick}
          lens={lens}
          theme={theme}
          onHoverInitiative={onHoverInitiative}
        />
      ))}

      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={20}
        maxDistance={100}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.2}
        dampingFactor={0.05}
        enableDamping
        screenSpacePanning={true}
        zoomSpeed={0.5}
        panSpeed={0.8}
      />
    </>
  );
}

// =============================================================================
// EXPORTED COMPONENT
// =============================================================================

export default function InitiativeScene(props: InitiativeSceneProps) {
  const { computedTheme } = useTheme();
  
  return (
    <Canvas
      camera={{ position: [0, 40, 30], fov: 50 }}
      className="w-full h-full"
      gl={{ antialias: true }}
    >
      <SceneContent {...props} theme={computedTheme} />
    </Canvas>
  );
}
