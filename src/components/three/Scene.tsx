import { useRef, useMemo, useState, useCallback, Suspense } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Float, Stars, Environment, MeshDistortMaterial, Sphere, Billboard } from '@react-three/drei';
import * as THREE from 'three';
import { entities, criteria, tierDescriptions, Entity, Criterion } from '@/data/assessmentData';

interface SceneProps {
  onEntitySelect: (entity: Entity | null) => void;
  onCriterionSelect: (criterion: Criterion | null) => void;
  currentView: 'galaxy' | 'entity' | 'criteria';
  selectedEntity: Entity | null;
  selectedCriterion: Criterion | null;
}

// Floating particle field for depth
function ParticleField() {
  const count = 500;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 100;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 100;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 100;
    }
    return pos;
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.1} color="#c9a227" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
}

// Entity node in 3D space
function EntityNode({ 
  entity, 
  position, 
  onClick,
  isSelected 
}: { 
  entity: Entity; 
  position: [number, number, number]; 
  onClick: () => void;
  isSelected: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const tierColors = {
    top: '#22c55e',
    high: '#14b8a6',
    medium: '#eab308',
    low: '#f97316',
  };

  const scale = 0.3 + (entity.overallScore / 100) * 0.5;
  const color = tierColors[entity.tier];

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
      if (hovered || isSelected) {
        meshRef.current.scale.lerp(new THREE.Vector3(scale * 1.3, scale * 1.3, scale * 1.3), 0.1);
      } else {
        meshRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
      }
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <group position={position}>
        <mesh
          ref={meshRef}
          onClick={onClick}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <icosahedronGeometry args={[1, 1]} />
          <MeshDistortMaterial
            color={color}
            emissive={color}
            emissiveIntensity={hovered || isSelected ? 0.8 : 0.3}
            roughness={0.2}
            metalness={0.8}
            distort={0.2}
            speed={2}
          />
        </mesh>
        
        {/* Glow ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.2, 1.4, 32]} />
          <meshBasicMaterial 
            color={color} 
            transparent 
            opacity={hovered || isSelected ? 0.8 : 0.3}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Entity label */}
        {(hovered || isSelected) && (
          <Text
            position={[0, 2, 0]}
            fontSize={0.4}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            font="/fonts/Inter-Bold.woff"
          >
            {entity.name.length > 25 ? entity.name.substring(0, 25) + '...' : entity.name}
          </Text>
        )}
        
        {/* Score display */}
        {(hovered || isSelected) && (
          <Text
            position={[0, 1.5, 0]}
            fontSize={0.6}
            color={color}
            anchorX="center"
            anchorY="middle"
          >
            {entity.overallScore.toFixed(1)}
          </Text>
        )}
      </group>
    </Float>
  );
}

// Criterion orbital ring
function CriterionOrbit({ 
  criterion, 
  index, 
  total,
  onClick,
  isSelected
}: { 
  criterion: Criterion; 
  index: number; 
  total: number;
  onClick: () => void;
  isSelected: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  
  const angle = (index / total) * Math.PI * 2;
  const radius = 15;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1 + angle;
    }
  });

  return (
    <group ref={groupRef}>
      <Float speed={1.5} rotationIntensity={0.3} floatIntensity={0.3}>
        <group 
          position={[x, 0, z]}
          onClick={onClick}
          onPointerOver={() => setHovered(true)}
          onPointerOut={() => setHovered(false)}
        >
          <mesh>
            <octahedronGeometry args={[0.8, 0]} />
            <MeshDistortMaterial
              color="#c9a227"
              emissive="#c9a227"
              emissiveIntensity={hovered || isSelected ? 1 : 0.4}
              roughness={0.1}
              metalness={0.9}
              distort={0.1}
              speed={3}
            />
          </mesh>

          {(hovered || isSelected) && (
            <Text
              position={[0, 1.5, 0]}
              fontSize={0.35}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
            >
              {criterion.name}
            </Text>
          )}
        </group>
      </Float>
    </group>
  );
}

// Central hub sphere
function CentralHub({ currentView }: { currentView: string }) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.002;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <group>
      <Sphere ref={meshRef} args={[3, 64, 64]}>
        <MeshDistortMaterial
          color="#0a1628"
          emissive="#c9a227"
          emissiveIntensity={0.15}
          roughness={0.3}
          metalness={0.7}
          distort={0.3}
          speed={1.5}
          transparent
          opacity={0.9}
        />
      </Sphere>
      
      {/* Inner glow */}
      <Sphere args={[2.8, 32, 32]}>
        <meshBasicMaterial color="#c9a227" transparent opacity={0.1} />
      </Sphere>

      {/* Orbital rings */}
      {[4, 5, 6].map((radius, i) => (
        <mesh key={i} rotation={[Math.PI / 2 + i * 0.2, 0, i * 0.3]}>
          <ringGeometry args={[radius - 0.02, radius + 0.02, 64]} />
          <meshBasicMaterial color="#c9a227" transparent opacity={0.2} side={THREE.DoubleSide} />
        </mesh>
      ))}

      {/* Title */}
      <Billboard follow={true}>
        <Text
          position={[0, 0, 3.5]}
          fontSize={0.5}
          color="#c9a227"
          anchorX="center"
          anchorY="middle"
        >
          ADEO
        </Text>
        <Text
          position={[0, -0.6, 3.5]}
          fontSize={0.25}
          color="#ffffff"
          anchorX="center"
          anchorY="middle"
        >
          Excellence Assessment
        </Text>
      </Billboard>
    </group>
  );
}

// Tier cluster grouping
function TierCluster({ 
  tier, 
  entities: tierEntities, 
  position, 
  onEntitySelect,
  selectedEntity
}: { 
  tier: 'top' | 'high' | 'medium' | 'low';
  entities: Entity[];
  position: [number, number, number];
  onEntitySelect: (entity: Entity) => void;
  selectedEntity: Entity | null;
}) {
  const tierColors = {
    top: '#22c55e',
    high: '#14b8a6',
    medium: '#eab308',
    low: '#f97316',
  };

  return (
    <group position={position}>
      {/* Tier label */}
      <Billboard follow={true}>
        <Text
          position={[0, 5, 0]}
          fontSize={0.6}
          color={tierColors[tier]}
          anchorX="center"
          anchorY="middle"
        >
          {tierDescriptions[tier].title}
        </Text>
        <Text
          position={[0, 4.3, 0]}
          fontSize={0.3}
          color="#888888"
          anchorX="center"
          anchorY="middle"
        >
          {tierEntities.length} entities • {tierDescriptions[tier].range}
        </Text>
      </Billboard>

      {/* Entity nodes in cluster */}
      {tierEntities.map((entity, i) => {
        const clusterRadius = 3;
        const angle = (i / tierEntities.length) * Math.PI * 2;
        const row = Math.floor(i / 8);
        const x = Math.cos(angle) * (clusterRadius - row * 0.5);
        const z = Math.sin(angle) * (clusterRadius - row * 0.5);
        const y = row * 1.5 - 1;

        return (
          <EntityNode
            key={entity.id}
            entity={entity}
            position={[x, y, z]}
            onClick={() => onEntitySelect(entity)}
            isSelected={selectedEntity?.id === entity.id}
          />
        );
      })}
    </group>
  );
}

// Camera controller for smooth transitions
function CameraController({ 
  currentView, 
  selectedEntity,
  selectedCriterion 
}: { 
  currentView: string;
  selectedEntity: Entity | null;
  selectedCriterion: Criterion | null;
}) {
  const { camera } = useThree();
  const targetPosition = useRef(new THREE.Vector3(0, 10, 30));

  useFrame(() => {
    if (currentView === 'galaxy') {
      targetPosition.current.set(0, 15, 40);
    } else if (selectedEntity) {
      // Zoom to entity
      targetPosition.current.set(0, 5, 15);
    } else if (selectedCriterion) {
      targetPosition.current.set(0, 5, 20);
    }

    camera.position.lerp(targetPosition.current, 0.02);
  });

  return null;
}

// Main 3D scene component
function Scene3D({ 
  onEntitySelect, 
  onCriterionSelect,
  currentView,
  selectedEntity,
  selectedCriterion
}: SceneProps) {
  const tierGroups = useMemo(() => {
    return {
      top: entities.filter(e => e.tier === 'top'),
      high: entities.filter(e => e.tier === 'high'),
      medium: entities.filter(e => e.tier === 'medium'),
      low: entities.filter(e => e.tier === 'low'),
    };
  }, []);

  return (
    <>
      <CameraController 
        currentView={currentView}
        selectedEntity={selectedEntity}
        selectedCriterion={selectedCriterion}
      />
      
      {/* Lighting */}
      <ambientLight intensity={0.3} />
      <pointLight position={[10, 10, 10]} intensity={1} color="#c9a227" />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#14b8a6" />
      <spotLight position={[0, 20, 0]} intensity={0.8} color="#ffffff" angle={0.3} />

      {/* Background */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <ParticleField />

      {/* Central hub */}
      <CentralHub currentView={currentView} />

      {/* Tier clusters positioned around the hub */}
      <TierCluster 
        tier="top" 
        entities={tierGroups.top} 
        position={[0, 8, 0]}
        onEntitySelect={onEntitySelect}
        selectedEntity={selectedEntity}
      />
      <TierCluster 
        tier="high" 
        entities={tierGroups.high} 
        position={[15, 0, 0]}
        onEntitySelect={onEntitySelect}
        selectedEntity={selectedEntity}
      />
      <TierCluster 
        tier="medium" 
        entities={tierGroups.medium} 
        position={[-15, 0, 0]}
        onEntitySelect={onEntitySelect}
        selectedEntity={selectedEntity}
      />
      <TierCluster 
        tier="low" 
        entities={tierGroups.low} 
        position={[0, -8, 0]}
        onEntitySelect={onEntitySelect}
        selectedEntity={selectedEntity}
      />

      {/* Criteria orbiting rings */}
      {criteria.map((criterion, i) => (
        <CriterionOrbit
          key={criterion.id}
          criterion={criterion}
          index={i}
          total={criteria.length}
          onClick={() => onCriterionSelect(criterion)}
          isSelected={selectedCriterion?.id === criterion.id}
        />
      ))}
    </>
  );
}

// Fallback loading component
function LoadingFallback() {
  return (
    <mesh>
      <sphereGeometry args={[1, 32, 32]} />
      <meshBasicMaterial color="#c9a227" wireframe />
    </mesh>
  );
}

export default function ThreeScene(props: SceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 15, 40], fov: 60 }}
      style={{ background: 'transparent' }}
      gl={{ antialias: true, alpha: true }}
    >
      <Suspense fallback={<LoadingFallback />}>
        <Scene3D {...props} />
      </Suspense>
      <OrbitControls 
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={10}
        maxDistance={80}
        autoRotate
        autoRotateSpeed={0.3}
        dampingFactor={0.05}
        enableDamping
      />
    </Canvas>
  );
}
