import { useRef, useMemo, useState, Suspense, useCallback, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Text, Line, Billboard, ContactShadows } from "@react-three/drei";
import { useTheme } from "@/contexts/ThemeContext";
import { 
  ThemedGrid, 
  ThemedLighting,
  RendererConfig,
  GradientBackground
} from "@/components/three/ThemedComponents";
import { EntityBaseGlow } from "@/components/three/EntityBaseGlow";
import { ThemedStars } from "@/components/three/ThemedStars";
import { DistantNebula } from "@/components/three/DistantNebula";
import { VolumetricHaze } from "@/components/three/VolumetricHaze";
import { GlassmorphicShadow } from "@/components/three/GlassmorphicShadow";
import { Theme } from "@/themes/types";
import * as THREE from "three";
import { useSmoothCameraControls } from "@/components/ui/CameraControls";
import {
  entities,
  criteria,
  pillars,
  categories,
  tierDescriptions,
  Entity,
  Criterion,
  Pillar,
  Category,
} from "@/data/assessmentData";

export type ExplorationPerspective = "overview" | "sectors" | "maturity";

// Maturity level definitions - Excellence Maturity Continuum
export const maturityLevels = ['L1', 'L2', 'L3', 'L4'] as const;
export type MaturityLevel = typeof maturityLevels[number];

export const maturityRanges: Record<MaturityLevel, { min: number; max: number }> = {
  L1: { min: -10, max: 20 },
  L2: { min: 20, max: 60 },
  L3: { min: 60, max: 80 },
  L4: { min: 80, max: 100 },
};

export const maturityDescriptions: Record<MaturityLevel, { title: string; description: string; range: string }> = {
  L1: { 
    title: 'Level 1', 
    description: 'Not yet started journey to excellence. Planning, implementation, measurement and delivery of positive outcomes are not yet consistent.',
    range: '-10 to 20'
  },
  L2: { 
    title: 'Level 2', 
    description: 'Started journey to excellence. Establishing foundations, building capabilities, and maturing in many areas to create positive impact.',
    range: '20 to 60'
  },
  L3: { 
    title: 'Level 3', 
    description: 'Well advanced on journey to excellence. Strong maturity with comprehensive, integrated human-centric strategy. Recognized regionally to internationally.',
    range: '60 to 80'
  },
  L4: { 
    title: 'Level 4', 
    description: 'At the forefront of excellence. Leading, highly adaptable, innovative role models among the best globally, creating significant public value.',
    range: '80 to 100'
  },
};

export const maturityPositions: Record<MaturityLevel, [number, number, number]> = {
  L1: [-35, 0, 0],
  L2: [-12, 8, 0],
  L3: [12, 8, 0],
  L4: [35, 0, 0],
};

// Maturity colors - Gold/Silver/Bronze/Copper hierarchy
export const maturityColors: Record<MaturityLevel, string> = {
  L1: '#B87333', // Copper (lowest tier)
  L2: '#CD7F32', // Bronze
  L3: '#C0C0C0', // Silver
  L4: '#FFD700', // Gold (highest tier)
};

// Assign maturity level based on Excellence Maturity Continuum ranges
export function getEntityMaturityLevel(entity: Entity): MaturityLevel {
  const score = entity.overallScore;
  if (score >= 80) return 'L4';
  if (score >= 60) return 'L3';
  if (score >= 20) return 'L2';
  return 'L1';
}

// Sector definitions with their entities
export const sectorDefinitions: Record<string, { name: string; entities: string[] }> = {
  'economic-development': {
    name: 'Economic Development and Investment',
    entities: [
      'Department of Economic Development',
      'Abu Dhabi Investment Office',
      'Abu Dhabi Quality and Conformity Council',
      'Statistics Centre Abu Dhabi',
      'Khalifa Fund For Enterprise Development',
    ],
  },
  'finance': {
    name: 'Finance, Budgeting and Procurement',
    entities: ['General Administration of Customs'],
  },
  'health': {
    name: 'Health and Wellbeing',
    entities: ['Department of Health', 'Abu Dhabi Public Health Center'],
  },
  'education': {
    name: 'Education, Knowledge and Human Capital',
    entities: [
      'Department of Education and Knowledge',
      'Abu Dhabi Centre for Technical and Vocational Education and Training',
      'Abu Dhabi Vocational Education and Training Institute',
      'Institute of Applied Technology',
      'Khalifa University',
      'Sorbonne University Abu Dhabi',
      'Mohamed Bin Zayed University for Humanities',
      'Rabdan Academy',
    ],
  },
  'community': {
    name: 'Community Development and Social Protection',
    entities: [
      'Department of Community Development',
      'Abu Dhabi Housing Authority',
      'Abu Dhabi Social Support Authority',
      'Abu Dhabi Early Childhood Authority',
      'Family Care Authority',
      "Authority Of Social Contribution - Ma'an",
      'Abu Dhabi Sports Council',
    ],
  },
  'infrastructure': {
    name: 'Infrastructure, Transport and Municipal Services',
    entities: [
      'Department of Municipalities and Transport',
      'Abu Dhabi City Municipality',
      'Al Ain City Municipality',
      'Al Dhafra Region Municipality',
      'Integrated Transport Center',
    ],
  },
  'energy': {
    name: 'Energy, Environment and Sustainability',
    entities: [
      'Department of Energy',
      'Environment Agency Abu Dhabi',
      'Abu Dhabi Agriculture and Food Safety Authority',
    ],
  },
  'culture': {
    name: 'Culture, Tourism and Creative Economy',
    entities: [
      'Department of Culture and Tourism',
      'Abu Dhabi Arabic Language Center',
      'The Zoo & Aquarium Public Institution in Al Ain',
    ],
  },
  'safety': {
    name: 'Public Safety, Justice and Security',
    entities: [
      'Abu Dhabi Police',
      'Abu Dhabi Civil Defense Authority',
      'Emergencies Crises and Disasters Management Center',
    ],
  },
  'government-enablement': {
    name: 'Government Enablement & Digital',
    entities: ['Department of Government Enablement'],
  },
};

// Sector positions in 3D space (arranged in a grid)
const sectorPositions: Record<string, [number, number, number]> = {
  'economic-development': [-40, 15, -20],
  'finance': [-20, 15, -20],
  'health': [0, 15, -20],
  'education': [20, 15, -20],
  'community': [40, 15, -20],
  'infrastructure': [-40, 0, 0],
  'energy': [-20, 0, 0],
  'culture': [0, 0, 0],
  'safety': [20, 0, 0],
  'government-enablement': [40, 0, 0],
};

// Sector colors
const sectorColors: Record<string, string> = {
  'economic-development': '#c9a227',
  'finance': '#14b8a6',
  'health': '#22c55e',
  'education': '#3b82f6',
  'community': '#a855f7',
  'infrastructure': '#f97316',
  'energy': '#10b981',
  'culture': '#ec4899',
  'safety': '#ef4444',
  'government-enablement': '#6366f1',
};

// Helper to find entity's sector
export function getEntitySector(entityName: string): string | null {
  for (const [sectorId, sector] of Object.entries(sectorDefinitions)) {
    if (sector.entities.some(name => name === entityName)) {
      return sectorId;
    }
  }
  return null;
}

interface ExplorationSceneProps {
  perspective: ExplorationPerspective;
  onPerspectiveChange: (perspective: ExplorationPerspective) => void;
  onEntitySelect: (entity: Entity | null) => void;
  onCriterionSelect: (criterion: Criterion | null) => void;
  onPillarSelect?: (pillar: Pillar | null) => void;
  onMaturityLevelSelect?: (level: MaturityLevel | null) => void;
  selectedEntity: Entity | null;
  selectedCriterion: Criterion | null;
  selectedPillar?: Pillar | null;
  selectedMaturityLevel?: MaturityLevel | null;
  cameraTarget?: { position: [number, number, number]; lookAt: [number, number, number] } | null;
  // AI Navigation props
  compareEntities?: string[];
  highlightedSector?: string | null;
  fadeOthers?: boolean;
  // External ref for camera controls
  controlsRef?: React.RefObject<any>;
  // AI Panel state - shifts camera when open
  aiPanelOpen?: boolean;
  // Visualization Panel state - shifts camera when open (right side)
  visualizationPanelOpen?: boolean;
  // Hover callback for HUD display
  onHoverEntity?: (entity: Entity | null) => void;
}

// ParticleField removed - now using ThemedParticles component

// Tier position constants
const tierPositions: Record<string, [number, number, number]> = {
  top: [0, 15, 0],
  high: [25, 5, 0],
  medium: [-25, 5, 0],
  low: [0, -10, 0],
};

// Pillar position constants
const pillarPositions: Record<string, [number, number, number]> = {
  drivers: [-30, 0, 0],
  accelerators: [0, 0, 0],
  outcomes: [30, 0, 0],
};

// Tier colors - Gold/Silver/Bronze/Copper hierarchy
const tierColorsLegacy: Record<string, string> = {
  top: "#FFD700",    // Gold (leading - L4)
  high: "#C0C0C0",   // Silver (L3)
  medium: "#CD7F32", // Bronze (L2)
  low: "#B87333",    // Copper (emerging - L1)
};

// Calculate entity position based on perspective
export function getEntityPosition(
  entity: Entity,
  perspective: ExplorationPerspective = "overview",
): [number, number, number] {
  if (perspective === "sectors") {
    // Group by sector
    const entitySector = getEntitySector(entity.name);
    if (!entitySector) {
      return [0, 0, 0];
    }
    
    const sectorEntityNames = sectorDefinitions[entitySector].entities;
    const sectorEntities = entities.filter(e => sectorEntityNames.includes(e.name));
    const entityIndex = sectorEntities.findIndex(e => e.id === entity.id);
    
    const basePos = sectorPositions[entitySector] || [0, 0, 0];
    const clusterRadius = 4;
    const total = sectorEntities.length;
    
    if (total === 1) {
      return [basePos[0], basePos[1], basePos[2]];
    }
    
    const angle = (entityIndex / total) * Math.PI * 2;
    const row = Math.floor(entityIndex / 6);
    const x = basePos[0] + Math.cos(angle) * (clusterRadius - row * 0.3);
    const y = basePos[1] + row * 1.5;
    const z = basePos[2] + Math.sin(angle) * (clusterRadius - row * 0.3);
    
    return [x, y, z];
  } else if (perspective === "maturity") {
    // Group by maturity level (L1-L4)
    const maturityLevel = getEntityMaturityLevel(entity);
    const levelEntities = entities.filter(e => getEntityMaturityLevel(e) === maturityLevel);
    const entityIndex = levelEntities.findIndex(e => e.id === entity.id);
    
    const basePos = maturityPositions[maturityLevel];
    const clusterRadius = 6;
    const total = levelEntities.length;
    
    if (total === 1) {
      return [basePos[0], basePos[1], basePos[2]];
    }
    
    const angle = (entityIndex / total) * Math.PI * 2;
    const row = Math.floor(entityIndex / 8);
    const x = basePos[0] + Math.cos(angle) * (clusterRadius - row * 0.4);
    const y = basePos[1] + row * 2;
    const z = basePos[2] + Math.sin(angle) * (clusterRadius - row * 0.4);
    
    return [x, y, z];
  } else {
    // Overview (default) - spread entities in a dome around center
    const entityIndex = entities.findIndex((e) => e.id === entity.id);
    const total = entities.length;
    const phi = Math.acos(-1 + (2 * entityIndex) / total);
    const theta = Math.sqrt(total * Math.PI) * phi;
    const radius = 30 + (entity.overallScore / 100) * 5;

    const x = radius * Math.cos(theta) * Math.sin(phi);
    const y = radius * Math.sin(theta) * Math.sin(phi) * 0.5;
    const z = radius * Math.cos(phi);

    return [x, y, z];
  }
}

// Entity node component with AI highlighting support and theme-aware geometry
function EntityNode({
  entity,
  position,
  targetPosition,
  onClick,
  isSelected,
  perspective,
  isHighlighted,
  isFaded,
  isInComparison,
  highlightColor,
  showPersistentLabel,
  theme,
  onHover,
}: {
  entity: Entity;
  position: [number, number, number];
  targetPosition: [number, number, number];
  onClick: () => void;
  isSelected: boolean;
  perspective: ExplorationPerspective;
  isHighlighted?: boolean;
  isFaded?: boolean;
  isInComparison?: boolean;
  highlightColor?: string;
  showPersistentLabel?: boolean;
  theme: Theme;
  onHover?: (entity: Entity | null) => void;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const floatOffset = useRef(Math.random() * Math.PI * 2);

  // Theme-aware geometry and base glow settings
  const geometryType = theme.entities.geometry;
  const showBaseGlow = theme.entities.baseGlowEnabled ?? false;
  const baseGlowIntensity = theme.entities.baseGlowIntensity ?? 0.6;
  const baseGlowRadius = theme.entities.baseGlowRadius ?? 1.5;
  
  // Check if this is cinematic theme (Theme B)
  const isCinematic = theme.id === 'corporate';
  
  // Per-entity phase for ceremonial vertical bob
  const entityPhase = useMemo(() => entity.id.charCodeAt(0) * 0.1, [entity.id]);

  const scale = 0.5 + (entity.overallScore / 100) * 0.5;
  
  // For capsule geometry, calculate height based on score
  const capsuleHeight = 0.8 + (entity.overallScore / 100) * 1.2; // Height varies 0.8 to 2.0
  const capsuleRadius = 0.4;
  
  // Use maturity-based colors when in maturity perspective
  const maturityLevel = getEntityMaturityLevel(entity);
  const baseColor = highlightColor || (perspective === 'maturity' ? maturityColors[maturityLevel] : tierColorsLegacy[entity.tier]);
  
  // Adjust color based on highlight/fade state
  const color = isFaded ? '#4a5568' : baseColor; // Gray when faded
  
  // Theme-driven emissive intensities - formal, restrained
  const baseEmissive = 0.4;  // Subtle glow
  const highlightEmissive = isHighlighted || isInComparison ? 0.8 : baseEmissive; // Calm intensification
  const hoverEmissive = 0.6; // Gentle brightness lift
  
  // Calculate final emissive intensity
  const finalEmissive = isFaded ? 0.05 : (hovered || isSelected ? hoverEmissive : highlightEmissive);
  
  // Opacity based on fade state
  const opacity = isFaded ? 0.15 : 1;

  useFrame((state) => {
    if (groupRef.current) {
      // Smoothly animate to target position
      const target = new THREE.Vector3(...targetPosition);
      groupRef.current.position.lerp(target, 0.02);
      
      // Cinematic theme: ceremonial vertical bob (±0.02, per entity phase)
      if (isCinematic && !isFaded) {
        const bob = Math.sin(state.clock.elapsedTime * 0.5 + entityPhase) * 0.02;
        groupRef.current.position.y += bob;
      }
    }
    if (meshRef.current) {
      // Only rotate for non-capsule geometry (capsules stay upright)
      if (geometryType !== 'capsule') {
        meshRef.current.rotation.y += 0.0015; // Very slow rotation
      }
      // Scale effect for highlighted/comparison - subtle, no pulsing
      const pulseScale = isInComparison 
        ? scale * 1.15
        : isHighlighted 
        ? scale * 1.10 
        : scale;
      const targetScale = hovered || isSelected ? pulseScale * 1.04 : pulseScale;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  // Show label on hover, when selected, OR when entity has a persistent label (single/well-spaced highlight)
  const shouldShowLabel = (hovered || isSelected || showPersistentLabel) && !isFaded;

  // Selection brightness lift (no glow halo)
  // Hover: brightness multiply 1.08, envMapIntensity 0.32
  // Selected: subtle emissive 0.18
  const emissiveColor = useMemo(() => {
    if (isSelected) return new THREE.Color(0.05, 0.05, 0.05);
    if (hovered) return new THREE.Color(0.03, 0.03, 0.03);
    return new THREE.Color(0, 0, 0);
  }, [hovered, isSelected]);
  
  const emissiveIntensity = isSelected ? 0.18 : (hovered ? 0.1 : 0);
  
  // Hover brightness lift - multiply color by 1.08
  const displayColor = useMemo(() => {
    const base = new THREE.Color(color);
    if (hovered && !isFaded) {
      base.multiplyScalar(1.08);
    }
    return base;
  }, [color, hovered, isFaded]);
  
  // Dynamic envMapIntensity for hover state
  // Cinematic theme uses simpler values per spec
  const envMapIntensity = isCinematic 
    ? (hovered ? 0.12 : 0.10) 
    : (hovered ? 0.32 : 0.25);
  
  // Material properties differ by theme
  const materialProps = isCinematic ? {
    roughness: 0.35,
    metalness: 0.30,
    clearcoat: 0,
    clearcoatRoughness: 0,
    envMapIntensity: envMapIntensity,
  } : {
    roughness: 0.55,
    metalness: 0.40,
    clearcoat: 0.30,
    clearcoatRoughness: 0.45,
    envMapIntensity: envMapIntensity,
  };

  // Calculate label position based on geometry type
  const labelYOffset = geometryType === 'capsule' ? capsuleHeight + 1.5 : 2.5;
  const scoreLabelYOffset = geometryType === 'capsule' ? capsuleHeight + 0.9 : 1.9;

  return (
    <group ref={groupRef} position={position}>
      {/* Base glow for capsule theme */}
      {showBaseGlow && !isFaded && (
        <EntityBaseGlow
          position={targetPosition}
          color={color}
          radius={scale * baseGlowRadius}
          intensity={baseGlowIntensity * (hovered || isSelected ? 1.3 : 1)}
        />
      )}
      
      {/* NO Float component - formal, no bobbing */}
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          if (!isFaded) onClick();
        }}
        onPointerOver={() => { if (!isFaded) { setHovered(true); onHover?.(entity); } }}
        onPointerOut={() => { setHovered(false); onHover?.(null); }}
        castShadow
        receiveShadow
      >
        {/* Theme-aware geometry */}
        {geometryType === 'capsule' ? (
          <capsuleGeometry args={[capsuleRadius, capsuleHeight, 8, 16]} />
        ) : geometryType === 'sphere' ? (
          <sphereGeometry args={[1, 64, 64]} />
        ) : (
          <icosahedronGeometry args={[1, 3]} />
        )}
        {/* MeshPhysicalMaterial - theme-aware properties */}
        <meshPhysicalMaterial
          color={displayColor}
          emissive={emissiveColor}
          emissiveIntensity={isCinematic ? 0 : emissiveIntensity} // No emissive for cinematic
          roughness={materialProps.roughness}
          metalness={materialProps.metalness}
          clearcoat={materialProps.clearcoat}
          clearcoatRoughness={materialProps.clearcoatRoughness}
          envMapIntensity={materialProps.envMapIntensity}
          toneMapped={true}
          transparent={isFaded}
          opacity={opacity}
        />
      </mesh>
      
      {/* Glassmorphic shadow removed for consistency - both themes now use sphere geometry */}

      {/* Show labels on hover, when selected, OR when entity has persistent label - Billboard ensures always facing camera */}
      {shouldShowLabel && (
        <Billboard follow={true}>
          <Text 
            position={[0, labelYOffset, 0]} 
            fontSize={0.4} 
            color="#E6E8EC"
            anchorX="center"
            maxWidth={8}
            textAlign="center"
          >
            {entity.name}
          </Text>
          <Text position={[0, scoreLabelYOffset, 0]} fontSize={0.6} color={color} anchorX="center">
            {entity.overallScore.toFixed(1)}
          </Text>
        </Billboard>
      )}
    </group>
  );
}

// Tier labels for entities perspective
function TierLabels() {
  return (
    <group>
      {Object.entries(tierPositions).map(([tier, pos]) => {
        const tierEntities = entities.filter((e) => e.tier === tier);
        return (
          <group key={tier} position={[pos[0], pos[1] + 10, pos[2]]}>
            <Billboard follow={true}>
              <Text fontSize={1} color={tierColorsLegacy[tier]} anchorX="center">
                {tierDescriptions[tier as keyof typeof tierDescriptions].title}
              </Text>
              <Text position={[0, -1.2, 0]} fontSize={0.4} color="#888888" anchorX="center">
                {tierEntities.length} entities
              </Text>
            </Billboard>
          </group>
        );
      })}
    </group>
  );
}

// Pillar labels for framework perspective
function PillarLabels({ onPillarSelect, selectedPillar }: { onPillarSelect?: (pillar: Pillar | null) => void; selectedPillar?: Pillar | null }) {
  const [hoveredPillar, setHoveredPillar] = useState<string | null>(null);
  
  return (
    <group>
      {pillars.map((pillar) => {
        const pos = pillarPositions[pillar.id];
        const isHovered = hoveredPillar === pillar.id;
        const isSelected = selectedPillar?.id === pillar.id;
        const tierEntities = entities.filter((e) => {
          const pillarScores = pillars.map((p) => {
            const pillarCriteria = criteria.filter((c) => c.pillarId === p.id);
            return pillarCriteria.reduce((sum, crit) => sum + (e.criteriaScores[crit.id] || 0), 0) / pillarCriteria.length;
          });
          const maxIdx = pillarScores.indexOf(Math.max(...pillarScores));
          return pillars[maxIdx].id === pillar.id;
        });
        
        return (
          <group key={pillar.id} position={[pos[0], pos[1] + 10, pos[2]]}>
            <Billboard follow={true}>
              <Text 
                fontSize={isHovered || isSelected ? 1.4 : 1.2} 
                color={pillar.color} 
                anchorX="center"
              >
                {pillar.name}
              </Text>
              <Text position={[0, -1.2, 0]} fontSize={0.4} color={isHovered ? "#ffffff" : "#888888"} anchorX="center">
                {tierEntities.length} entities • Click to explore
              </Text>
            </Billboard>
            
            {/* Invisible hit target for clicking - separate from Billboard */}
            <mesh
              position={[0, -0.5, 0]}
              onClick={(e) => {
                e.stopPropagation();
                onPillarSelect?.(pillar);
              }}
              onPointerOver={() => setHoveredPillar(pillar.id)}
              onPointerOut={() => setHoveredPillar(null)}
            >
              <planeGeometry args={[8, 3]} />
              <meshBasicMaterial transparent opacity={0} />
            </mesh>
          </group>
        );
      })}

      {/* Pillar connection lines */}
      <Line
        points={[pillarPositions.drivers, [0, 0, 0], pillarPositions.accelerators]}
        color="#c9a227"
        opacity={0.15}
        transparent
        lineWidth={1}
      />
      <Line
        points={[pillarPositions.accelerators, [0, 0, 0], pillarPositions.outcomes]}
        color="#c9a227"
        opacity={0.15}
        transparent
        lineWidth={1}
      />
      <Line
        points={[pillarPositions.outcomes, [0, 0, 0], pillarPositions.drivers]}
        color="#c9a227"
        opacity={0.15}
        transparent
        lineWidth={1}
      />
    </group>
  );
}

// Overview labels - simplified without large orbs, pillars, and no click interactions
function OverviewLabels() {
  const overallAvg = useMemo(() => {
    return entities.reduce((sum, e) => sum + e.overallScore, 0) / entities.length;
  }, []);

  return (
    <group>
      <Billboard follow={true}>
        <Text position={[0, 20, 0]} fontSize={1.5} color="#c9a227" anchorX="center">
          Excellence Leaders
        </Text>
        <Text position={[0, 17, 0]} fontSize={0.6} color="#ffffff" anchorX="center">
          {entities.length} Entities • Average: {overallAvg.toFixed(1)}
        </Text>
      </Billboard>
    </group>
  );
}

// Maturity level labels for maturity perspective - Excellence Maturity Continuum
function MaturityLabels({ onLevelSelect }: { onLevelSelect?: (level: MaturityLevel) => void }) {
  const [hoveredLevel, setHoveredLevel] = useState<MaturityLevel | null>(null);
  
  return (
    <group>
      <Billboard follow={true}>
        <Text position={[0, 26, -5]} fontSize={1.5} color="#c9a227" anchorX="center">
          Excellence Maturity Continuum
        </Text>
        <Text position={[0, 23, -5]} fontSize={0.5} color="#888888" anchorX="center">
          L1 to L4 Progression
        </Text>
      </Billboard>
      
      {maturityLevels.map((level) => {
        const pos = maturityPositions[level];
        const color = maturityColors[level];
        const levelEntities = entities.filter(e => getEntityMaturityLevel(e) === level);
        const avgScore = levelEntities.length > 0 
          ? levelEntities.reduce((sum, e) => sum + e.overallScore, 0) / levelEntities.length 
          : 0;
        const { title, range } = maturityDescriptions[level];
        const isHovered = hoveredLevel === level;
        
        return (
          <group key={level} position={[pos[0], pos[1] + 14, pos[2]]}>
            <Billboard follow={true}>
              <Text 
                fontSize={isHovered ? 1.0 : 0.9} 
                color={color} 
                anchorX="center"
                onPointerOver={() => setHoveredLevel(level)}
                onPointerOut={() => setHoveredLevel(null)}
                onClick={() => onLevelSelect?.(level)}
              >
                {title}
              </Text>
              <Text position={[0, -1, 0]} fontSize={0.35} color="#aaaaaa" anchorX="center">
                Score Range: {range}
              </Text>
              <Text position={[0, -2.2, 0]} fontSize={0.4} color="#888888" anchorX="center">
                {levelEntities.length} entities • Avg: {avgScore.toFixed(1)}
              </Text>
              {isHovered && (
                <Text position={[0, -3.4, 0]} fontSize={0.3} color="#c9a227" anchorX="center">
                  Click to explore
                </Text>
              )}
            </Billboard>
          </group>
        );
      })}
      
    </group>
  );
}

// Sector labels for sectors perspective
function SectorLabels() {
  return (
    <group>
      <Billboard follow={true}>
        <Text position={[0, 30, -10]} fontSize={1.5} color="#c9a227" anchorX="center">
          ADGE Sectors
        </Text>
        <Text position={[0, 27, -10]} fontSize={0.5} color="#888888" anchorX="center">
          {Object.keys(sectorDefinitions).length} Executive Committees
        </Text>
      </Billboard>
      
      {Object.entries(sectorDefinitions).map(([sectorId, sector]) => {
        const pos = sectorPositions[sectorId];
        const color = sectorColors[sectorId];
        const sectorEntityNames = sector.entities;
        const sectorEntities = entities.filter(e => sectorEntityNames.includes(e.name));
        const avgScore = sectorEntities.length > 0 
          ? sectorEntities.reduce((sum, e) => sum + e.overallScore, 0) / sectorEntities.length 
          : 0;
        
        return (
          <group key={sectorId} position={[pos[0], pos[1] + 8, pos[2]]}>
            <Billboard follow={true}>
              <Text 
                fontSize={0.5} 
                color={color} 
                anchorX="center" 
                maxWidth={12}
                textAlign="center"
              >
                {sector.name}
              </Text>
              <Text position={[0, -1.5, 0]} fontSize={0.35} color="#888888" anchorX="center">
                {sectorEntities.length} entities • Avg: {avgScore.toFixed(1)}
              </Text>
            </Billboard>
          </group>
        );
      })}
    </group>
  );
}

// CentralHub REMOVED - used forbidden elements:
// - MeshDistortMaterial (not MeshStandardMaterial)
// - MeshBasicMaterial (unlit, forbidden)
// - ringGeometry (rings/orbits/halos forbidden)
// Note: Component was already commented out in UnifiedScene

// Camera controller
function CameraController({
  perspective,
  selectedEntity,
  selectedCriterion,
  cameraTarget,
  controlsRef,
  aiPanelOpen,
  visualizationPanelOpen,
}: {
  perspective: ExplorationPerspective;
  selectedEntity: Entity | null;
  selectedCriterion: Criterion | null;
  cameraTarget?: { position: [number, number, number]; lookAt: [number, number, number] } | null;
  controlsRef?: any;
  aiPanelOpen?: boolean;
  visualizationPanelOpen?: boolean;
}) {
  // Calculate X offset based on which panels are open
  // AI panel (left, 480px) shifts content RIGHT (negative offset)
  // Visualization panel (right, 400px) shifts content LEFT (positive offset)
  // When both are open, we center between them
  const panelXOffset = useMemo(() => {
    const leftOffset = aiPanelOpen ? -12 : 0;  // AI panel on left
    const rightOffset = visualizationPanelOpen ? 10 : 0;  // Viz panel on right
    return leftOffset + rightOffset;  // Net offset
  }, [aiPanelOpen, visualizationPanelOpen]);
  
  const { camera } = useThree();
  const targetPosition = useRef(new THREE.Vector3(0, 15, 50));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  // Start animating on mount to move from Canvas default to perspective target
  const isAnimating = useRef(true);
  const lastPerspective = useRef(perspective);
  const wasZoomedIn = useRef(false);
  const initialAnimationDone = useRef(false);

  // Trigger animation when perspective changes (after initial mount)
  useEffect(() => {
    if (initialAnimationDone.current && perspective !== lastPerspective.current) {
      isAnimating.current = true;
      lastPerspective.current = perspective;
    }
  }, [perspective]);

  // Trigger animation when any panel opens/closes
  useEffect(() => {
    if (initialAnimationDone.current) {
      isAnimating.current = true;
    }
  }, [aiPanelOpen, visualizationPanelOpen]);

  // Handle camera zoom to entity and reset when closing detail view
  useEffect(() => {
    if (cameraTarget) {
      // Zooming in to an entity
      wasZoomedIn.current = true;
      isAnimating.current = true;
    } else if (wasZoomedIn.current) {
      // Coming back from zoomed-in state - animate back to default position
      isAnimating.current = true;
      wasZoomedIn.current = false;
    }
  }, [cameraTarget]);

  useFrame(() => {
    if (!isAnimating.current) return; // Let OrbitControls handle camera

    if (cameraTarget) {
      // Apply offset to camera target positions when AI panel is open
      targetPosition.current.set(
        cameraTarget.position[0] + panelXOffset,
        cameraTarget.position[1],
        cameraTarget.position[2]
      );
      targetLookAt.current.set(
        cameraTarget.lookAt[0] + panelXOffset,
        cameraTarget.lookAt[1],
        cameraTarget.lookAt[2]
      );
    } else if (perspective === "sectors") {
      // Sectors view - closer and centered to fill the screen better
      targetPosition.current.set(panelXOffset, 18, 55);
      targetLookAt.current.set(panelXOffset, 8, -10);
    } else if (perspective === "maturity") {
      // Maturity view - closer and centered on the content
      targetPosition.current.set(panelXOffset, 12, 50);
      targetLookAt.current.set(panelXOffset, 5, 0);
    } else if (perspective === "overview") {
      // Whole of Gov / Overview - lower to center content vertically, reduce top space
      targetPosition.current.set(panelXOffset, 15, 50);
      targetLookAt.current.set(panelXOffset, -5, 0);
    } else {
      // Default fallback
      targetPosition.current.set(panelXOffset, 15, 50);
      targetLookAt.current.set(panelXOffset, 0, 0);
    }

    camera.position.lerp(targetPosition.current, 0.05);

    // Smoothly lerp the lookAt target for straight zoom
    currentLookAt.current.lerp(targetLookAt.current, 0.08);
    camera.lookAt(currentLookAt.current);

    // Keep OrbitControls target in sync (prevents "snap back" in non-origin lookAt perspectives)
    if (controlsRef?.current) {
      controlsRef.current.target.lerp(targetLookAt.current, 0.08);
      controlsRef.current.update();
    }

    // Stop animating when close enough to target
    const distance = camera.position.distanceTo(targetPosition.current);
    if (distance < 0.5) {
      isAnimating.current = false;
      initialAnimationDone.current = true;
      lastPerspective.current = perspective; // Sync on completion

      if (controlsRef?.current) {
        controlsRef.current.target.copy(targetLookAt.current);
        controlsRef.current.update();
      }
    }
  });

  return null;
}

// Main unified scene with AI navigation support
function UnifiedScene({
  perspective,
  onEntitySelect,
  onCriterionSelect,
  onPillarSelect,
  onMaturityLevelSelect,
  selectedEntity,
  selectedCriterion,
  selectedPillar,
  selectedMaturityLevel,
  cameraTarget,
  controlsRef,
  compareEntities,
  highlightedSector,
  fadeOthers,
  aiPanelOpen,
  visualizationPanelOpen,
  theme,
  onHoverEntity,
}: Omit<ExplorationSceneProps, "onPerspectiveChange"> & { controlsRef: any; theme: Theme }) {
  // Memoize entity positions to animate between them
  const entityPositions = useMemo(() => {
    return entities.map((entity) => ({
      entity,
      current: getEntityPosition(entity, "overview"),
      target: getEntityPosition(entity, perspective),
    }));
  }, [perspective]);

  // Compute which highlighted entities should show persistent labels (not overlapping)
  const highlightedEntityIds = useMemo(() => {
    if (highlightedSector) {
      return entities.filter(e => getEntitySector(e.name) === highlightedSector).map(e => e.id);
    }
    return compareEntities || [];
  }, [highlightedSector, compareEntities]);

  // Check if highlighted entities are well-spaced (labels won't overlap)
  const areHighlightedEntitiesWellSpaced = useMemo(() => {
    if (highlightedEntityIds.length <= 1) return true; // Single entity is always well-spaced
    
    const highlightedEntities = entities.filter(e => highlightedEntityIds.includes(e.id));
    const positions = highlightedEntities.map(e => getEntityPosition(e, perspective));
    const PROXIMITY_THRESHOLD = 10; // Units in 3D space
    
    // Check if any two entities are too close
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const dx = positions[i][0] - positions[j][0];
        const dy = positions[i][1] - positions[j][1];
        const dz = positions[i][2] - positions[j][2];
        const distance = Math.sqrt(dx*dx + dy*dy + dz*dz);
        if (distance < PROXIMITY_THRESHOLD) return false; // Labels would overlap
      }
    }
    return true;
  }, [highlightedEntityIds, perspective]);

  // Compute highlight state for each entity based on AI navigation
  const getEntityHighlightState = useCallback((entity: Entity) => {
    const isInCompareList = compareEntities && compareEntities.includes(entity.id);
    const isInHighlightedSector = highlightedSector && getEntitySector(entity.name) === highlightedSector;
    const isHighlighted = isInCompareList || isInHighlightedSector;
    const hasActiveHighlights = (compareEntities && compareEntities.length > 0) || highlightedSector;
    const isFaded = fadeOthers && hasActiveHighlights && !isHighlighted;
    const isInComparison = isInCompareList && compareEntities && compareEntities.length > 1;
    
    // Show persistent label if this entity is highlighted AND labels won't overlap
    const showPersistentLabel = isHighlighted && areHighlightedEntitiesWellSpaced;
    
    // Sector highlight gets amber color
    const highlightColor = isInHighlightedSector && highlightedSector ? '#f59e0b' : undefined;
    
    return { isHighlighted, isFaded, isInComparison, highlightColor, showPersistentLabel };
  }, [compareEntities, highlightedSector, fadeOthers, areHighlightedEntitiesWellSpaced]);

  return (
    <>
      <CameraController
        perspective={perspective}
        selectedEntity={selectedEntity}
        selectedCriterion={selectedCriterion}
        cameraTarget={cameraTarget}
        controlsRef={controlsRef}
        aiPanelOpen={aiPanelOpen}
        visualizationPanelOpen={visualizationPanelOpen}
      />

      {/* Theme-aware lighting */}
      <ThemedLighting theme={theme} />

      {/* Stars and nebula - only for themes with stars.enabled (Theme A) */}
      {theme.stars.enabled && (
        <>
          <ThemedStars theme={theme} />
          <DistantNebula theme={theme} />
        </>
      )}
      
      {/* Volumetric Haze - cinematic atmosphere for Theme B */}
      {theme.volumetricHaze?.enabled && (
        <VolumetricHaze 
          enabled={true}
          color={theme.volumetricHaze.color}
          opacity={theme.volumetricHaze.opacity}
        />
      )}
      
      {/* Ground grid - only render if visible in theme */}
      {theme.grid.visible && (
        <ThemedGrid 
          primaryColor={theme.grid.primaryColor} 
          opacity={theme.grid.opacity}
          isCinematic={theme.id === 'corporate'}
        />
      )}
      
      {/* ContactShadows - only for Theme B (cinematic) - Theme A has space environment */}
      {theme.id === 'corporate' && (
        <ContactShadows
          position={[0, -15.01, 0]}
          opacity={0.25}
          blur={3}
          far={8}
          resolution={1024}
          color="#000000"
        />
      )}

      {/* Central hub removed to avoid overlapping labels */}

      {/* Perspective-specific labels */}
      {perspective === "overview" && <OverviewLabels />}
      {perspective === "sectors" && <SectorLabels />}
      {perspective === "maturity" && <MaturityLabels onLevelSelect={onMaturityLevelSelect} />}

      {/* All entities - always rendered with AI highlight state */}
      {entityPositions.map(({ entity, current, target }) => {
        const highlightState = getEntityHighlightState(entity);
        return (
          <EntityNode
            key={entity.id}
            entity={entity}
            position={current}
            targetPosition={target}
            onClick={() => onEntitySelect(entity)}
            isSelected={selectedEntity?.id === entity.id}
            perspective={perspective}
            isHighlighted={highlightState.isHighlighted}
            isFaded={highlightState.isFaded}
            isInComparison={highlightState.isInComparison}
            highlightColor={highlightState.highlightColor}
            showPersistentLabel={highlightState.showPersistentLabel}
            theme={theme}
            onHover={onHoverEntity}
          />
        );
      })}
    </>
  );
}

function LoadingFallback() {
  return (
    <mesh>
      <sphereGeometry args={[1, 32, 32]} />
      <meshBasicMaterial color="#c9a227" wireframe />
    </mesh>
  );
}

// Component to enable smooth camera animations inside Canvas
function SmoothCameraAnimator({ controlsRef }: { controlsRef: React.RefObject<any> }) {
  useSmoothCameraControls(controlsRef);
  return null;
}

export default function ExplorationScene(props: ExplorationSceneProps) {
  const internalControlsRef = useRef<any>(null);
  const { computedTheme } = useTheme();
  
  // Use effect to sync external ref with internal ref
  useEffect(() => {
    if (props.controlsRef && internalControlsRef.current) {
      (props.controlsRef as any).current = internalControlsRef.current;
    }
  });

  return (
    <Canvas
      shadows
      camera={{ position: [0, 20, 55], fov: 60 }}
      style={{ background: "transparent" }}
      gl={{ antialias: true, alpha: false }}
    >
      {/* Renderer config for exposure, tone mapping, fog - pass theme info as prop */}
      <RendererConfig isCinematic={computedTheme.id === 'corporate'} />
      {/* Gradient background for depth contrast - reads from theme */}
      <GradientBackground gradientColors={computedTheme.background.gradientColors as [string, string, string]} />
      <Suspense fallback={<LoadingFallback />}>
        <UnifiedScene {...props} controlsRef={internalControlsRef} theme={computedTheme} />
      </Suspense>
      <SmoothCameraAnimator controlsRef={internalControlsRef} />
      {/* NO post-processing - Bloom creates glow effects (forbidden) */}
      <OrbitControls
        ref={internalControlsRef}
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={20}
        maxDistance={120}
        dampingFactor={0.05}
        enableDamping
        screenSpacePanning={true}
        zoomSpeed={0.5}
        panSpeed={0.8}
      />
    </Canvas>
  );
}
