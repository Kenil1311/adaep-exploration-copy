import { useRef, useMemo, useState, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ScrollControls, useScroll, Float, Text, Ring, Environment } from "@react-three/drei";
import { AdeoLogoSVG } from "@/components/three/AdeoLogoSVG";
import { EffectComposer, Bloom, DepthOfField } from "@react-three/postprocessing";
import * as THREE from "three";
import { initiatives, awardTypeInfo } from "@/data/initiativeData";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";

// Section Z positions - removed criteria section
const SECTION_POSITIONS = {
  hero: 35,
  vision: 5,
  stats: -40,
  categories: -100,
  portal: -160, // Moved from -210 since we removed criteria
};

// Calculate opacity with a "sweet spot" zone at full opacity
function calculateSectionOpacity(
  cameraZ: number,
  sectionZ: number,
  sweetSpot: number = 15,
  fadeDistance: number = 40,
): number {
  const distance = Math.abs(cameraZ - sectionZ);

  if (distance <= sweetSpot) {
    return 1;
  } else if (distance <= fadeDistance) {
    const fadeProgress = (distance - sweetSpot) / (fadeDistance - sweetSpot);
    return 1 - fadeProgress;
  }
  return 0;
}

// Camera that flies INTO the screen as you scroll
function DepthCamera() {
  const { camera } = useThree();
  const scroll = useScroll();

  useFrame(() => {
    const offset = scroll.offset;
    // Adjusted range since we removed one section
    camera.position.z = 60 - offset * 240;
    camera.position.y = 2 + Math.sin(offset * Math.PI * 2) * 3;
    camera.position.x = Math.sin(offset * Math.PI * 4) * 5;
  });

  return null;
}

// Tunnel rings with proximity fade
function DepthTunnel() {
  const groupRef = useRef<THREE.Group>(null);
  const scroll = useScroll();
  const materialsRef = useRef<THREE.MeshBasicMaterial[]>([]);

  const rings = useMemo(() => {
    return Array.from({ length: 80 }, (_, i) => ({
      z: 50 - i * 4,
      radius: 20 + Math.sin(i * 0.3) * 5,
      rotation: i * 0.15,
      baseOpacity: 0.06 + (i % 3) * 0.015,
    }));
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = state.clock.elapsedTime * 0.02;
    }

    const cameraZ = 60 - scroll.offset * 240;
    materialsRef.current.forEach((mat, i) => {
      if (mat) {
        const ringZ = rings[i].z;
        const distance = Math.abs(cameraZ - ringZ);
        const targetOpacity = distance < 40 ? rings[i].baseOpacity * (1 - distance / 60) : 0;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, 0.1);
      }
    });
  });

  return (
    <group ref={groupRef}>
      {rings.map((ring, i) => (
        <Ring
          key={i}
          args={[ring.radius - 0.15, ring.radius, 6]}
          position={[0, 0, ring.z]}
          rotation={[0, 0, ring.rotation]}
        >
          <meshBasicMaterial
            ref={(el) => {
              if (el) materialsRef.current[i] = el;
            }}
            color="#a855f7"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
          />
        </Ring>
      ))}
    </group>
  );
}

// Floating particles
function DepthParticles() {
  const count = 2000;
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 60;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 60;
      pos[i * 3 + 2] = 60 - Math.random() * 260;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.z = state.clock.elapsedTime * 0.01;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.12} color="#a855f7" transparent opacity={0.25} sizeAttenuation />
    </points>
  );
}

// Section 1: Hero - Initiative Awards Title
function HeroSection() {
  const groupRef = useRef<THREE.Group>(null);
  const scroll = useScroll();
  const materialsRef = useRef<(THREE.MeshBasicMaterial | THREE.MeshStandardMaterial | THREE.SpriteMaterial)[]>([]);
  const sectionZ = SECTION_POSITIONS.hero;

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }

    const cameraZ = 60 - scroll.offset * 240;
    const targetOpacity = calculateSectionOpacity(cameraZ, sectionZ, 15, 45);

    materialsRef.current.forEach((mat) => {
      if (mat) {
        const baseOpacity = (mat as any).baseOpacity ?? 1;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity * baseOpacity, 0.12);
      }
    });
  });

  return (
    <group ref={groupRef} position={[0, 0, sectionZ]}>
      {/* ADEO Logo */}
      <AdeoLogoSVG
        position={[0, 6, 0]}
        scale={6}
        materialRef={(mat) => {
          if (mat) {
            materialsRef.current[0] = mat;
            (mat as any).baseOpacity = 1;
          }
        }}
      />

      <Text
        position={[0, 1, 0]}
        fontSize={1.0}
        color="#a855f7"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.05}
        maxWidth={30}
        textAlign="center"
      >
        Abu Dhabi Collaborative
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[1] = el;
              (el as any).baseOpacity = 1;
            }
          }}
          transparent
          opacity={0}
        />
      </Text>

      <Text
        position={[0, -0.5, 0]}
        fontSize={1.0}
        color="#a855f7"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.05}
        maxWidth={30}
        textAlign="center"
      >
        Initiative Awards
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[2] = el;
              (el as any).baseOpacity = 1;
            }
          }}
          transparent
          opacity={0}
        />
      </Text>

      <Text position={[0, -2.5, 0]} fontSize={0.6} color="#888888" anchorX="center" anchorY="middle">
        2024
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[3] = el;
              (el as any).baseOpacity = 1;
            }
          }}
          transparent
          opacity={0}
        />
      </Text>

      {[8, 10, 12].map((radius, i) => (
        <Float key={i} speed={1 + i * 0.3} rotationIntensity={0.2}>
          <Ring args={[radius - 0.05, radius, 64]} rotation={[Math.PI / 2, 0, i * 0.5]}>
            <meshBasicMaterial
              ref={(el) => {
                if (el) {
                  materialsRef.current[4 + i] = el;
                  (el as any).baseOpacity = 0.15 - i * 0.03;
                }
              }}
              color="#a855f7"
              transparent
              opacity={0}
              side={THREE.DoubleSide}
            />
          </Ring>
        </Float>
      ))}
    </group>
  );
}

// Section 2: Vision statement
function VisionSection() {
  const scroll = useScroll();
  const materialsRef = useRef<(THREE.MeshBasicMaterial | THREE.MeshStandardMaterial)[]>([]);
  const sectionZ = SECTION_POSITIONS.vision;

  useFrame(() => {
    const cameraZ = 60 - scroll.offset * 240;
    const targetOpacity = calculateSectionOpacity(cameraZ, sectionZ, 12, 40);

    materialsRef.current.forEach((mat) => {
      if (mat) {
        const baseOpacity = (mat as any).baseOpacity ?? 1;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity * baseOpacity, 0.12);
      }
    });
  });

  return (
    <group position={[0, 0, sectionZ]}>
      <Text position={[0, 3, 0]} fontSize={1.2} color="#a855f7" anchorX="center">
        The Mission
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[0] = el;
              (el as any).baseOpacity = 1;
            }
          }}
          transparent
          opacity={0}
        />
      </Text>

      <Text
        position={[0, 0, 0]}
        fontSize={0.5}
        color="#ffffff"
        anchorX="center"
        maxWidth={25}
        textAlign="center"
        lineHeight={1.5}
      >
        {`Recognizing groundbreaking initiatives\nthat unite government entities`}
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[1] = el;
              (el as any).baseOpacity = 1;
            }
          }}
          transparent
          opacity={0}
        />
      </Text>

      <Text
        position={[0, -3, 0]}
        fontSize={0.35}
        color="#888888"
        anchorX="center"
        maxWidth={20}
        textAlign="center"
        lineHeight={1.4}
      >
        {`Celebrating innovation, collaboration,\nand transformational impact`}
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[2] = el;
              (el as any).baseOpacity = 1;
            }
          }}
          transparent
          opacity={0}
        />
      </Text>

      <Float speed={1.5} position={[-10, 2, 0]}>
        <mesh castShadow receiveShadow>
          <octahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial
            ref={(el) => {
              if (el) {
                materialsRef.current[3] = el;
                (el as any).baseOpacity = 0.8;
              }
            }}
            color="#c9a227"
            emissive="#c9a227"
            emissiveIntensity={1.2}
            roughness={0.3}
            metalness={0.5}
            clearcoat={0.8}
            clearcoatRoughness={0.2}
            envMapIntensity={0.5}
            transparent
            opacity={0}
            toneMapped={false}
          />
        </mesh>
      </Float>

      <Float speed={2} position={[10, -1, 0]}>
        <mesh castShadow receiveShadow>
          <icosahedronGeometry args={[0.8, 0]} />
          <meshPhysicalMaterial
            ref={(el) => {
              if (el) {
                materialsRef.current[4] = el;
                (el as any).baseOpacity = 0.8;
              }
            }}
            color="#14b8a6"
            emissive="#14b8a6"
            emissiveIntensity={1.2}
            roughness={0.3}
            metalness={0.5}
            clearcoat={0.8}
            clearcoatRoughness={0.2}
            envMapIntensity={0.5}
            transparent
            opacity={0}
            toneMapped={false}
          />
        </mesh>
      </Float>
    </group>
  );
}

// Section 3: Stats - Initiative scope
function StatsSection() {
  const scroll = useScroll();
  const materialsRef = useRef<THREE.MeshBasicMaterial[]>([]);
  const sectionZ = SECTION_POSITIONS.stats;

  // Calculate real stats from data
  const calculatedStats = useMemo(() => {
    const uniqueEntities = new Set<string>();
    initiatives.forEach(i => {
      uniqueEntities.add(i.leadEntity);
      i.collaboratingEntities.forEach(e => uniqueEntities.add(e));
    });
    
    return {
      totalInitiatives: initiatives.length,
      participatingEntities: uniqueEntities.size,
      awardCategories: 3,
    };
  }, []);

  const stats = [
    { value: String(calculatedStats.totalInitiatives), label: "Initiatives Submitted", x: -8, y: 2 },
    { value: String(calculatedStats.participatingEntities) + "+", label: "Participating Entities", x: 8, y: 2 },
    { value: String(calculatedStats.awardCategories), label: "Award Categories", x: 0, y: -3 },
  ];

  useFrame(() => {
    const cameraZ = 60 - scroll.offset * 240;
    const targetOpacity = calculateSectionOpacity(cameraZ, sectionZ, 12, 40);

    materialsRef.current.forEach((mat) => {
      if (mat) {
        const baseOpacity = (mat as any).baseOpacity ?? 1;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity * baseOpacity, 0.12);
      }
    });
  });

  return (
    <group position={[0, 0, sectionZ]}>
      <Text position={[0, 6, 0]} fontSize={0.8} color="#a855f7" anchorX="center">
        Initiative Scope
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[0] = el;
              (el as any).baseOpacity = 1;
            }
          }}
          transparent
          opacity={0}
        />
      </Text>

      {stats.map((stat, i) => (
        <Float key={i} speed={1.5} floatIntensity={0.5}>
          <group position={[stat.x, stat.y, i * -2]}>
            <Text position={[0, 0.5, 0.1]} fontSize={1.5} color="#a855f7" anchorX="center">
              {stat.value}
              <meshBasicMaterial
                ref={(el) => {
                  if (el) {
                    materialsRef.current[1 + i * 2] = el;
                    (el as any).baseOpacity = 1;
                  }
                }}
                transparent
                opacity={0}
              />
            </Text>
            <Text position={[0, -0.8, 0.1]} fontSize={0.35} color="#888888" anchorX="center">
              {stat.label}
              <meshBasicMaterial
                ref={(el) => {
                  if (el) {
                    materialsRef.current[2 + i * 2] = el;
                    (el as any).baseOpacity = 1;
                  }
                }}
                transparent
                opacity={0}
              />
            </Text>
          </group>
        </Float>
      ))}
    </group>
  );
}

// Section 4: Award Categories Preview
function CategoriesSection() {
  const scroll = useScroll();
  const groupRef = useRef<THREE.Group>(null);
  const materialsRef = useRef<(THREE.MeshBasicMaterial | THREE.MeshPhysicalMaterial)[]>([]);
  const sectionZ = SECTION_POSITIONS.categories;

  const categories = [
    {
      name: awardTypeInfo['strategic-impact'].shortName,
      color: awardTypeInfo['strategic-impact'].color,
      geometry: 'octahedron' as const,
      x: -10,
    },
    {
      name: awardTypeInfo['digital-ai'].shortName,
      color: awardTypeInfo['digital-ai'].color,
      geometry: 'icosahedron' as const,
      x: 0,
    },
    {
      name: awardTypeInfo['community-family'].shortName,
      color: awardTypeInfo['community-family'].color,
      geometry: 'dodecahedron' as const,
      x: 10,
    },
  ];

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = state.clock.elapsedTime * 0.1;
    }

    const cameraZ = 60 - scroll.offset * 240;
    const targetOpacity = calculateSectionOpacity(cameraZ, sectionZ, 15, 45);

    materialsRef.current.forEach((mat) => {
      if (mat) {
        const baseOpacity = (mat as any).baseOpacity ?? 1;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity * baseOpacity, 0.12);
      }
    });
  });

  return (
    <group position={[0, 0, sectionZ]}>
      <Text position={[0, 6, 0]} fontSize={0.8} color="#a855f7" anchorX="center">
        Award Categories
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[0] = el;
              (el as any).baseOpacity = 1;
            }
          }}
          transparent
          opacity={0}
        />
      </Text>

      <group ref={groupRef}>
        {categories.map((cat, i) => (
          <Float key={i} speed={1.5} floatIntensity={0.3}>
            <group position={[cat.x, 0, 0]}>
              <mesh rotation={[0.3, 0, 0]}>
                {cat.geometry === 'octahedron' && <octahedronGeometry args={[1.5, 0]} />}
                {cat.geometry === 'icosahedron' && <icosahedronGeometry args={[1.5, 0]} />}
                {cat.geometry === 'dodecahedron' && <dodecahedronGeometry args={[1.5, 0]} />}
                <meshPhysicalMaterial
                  ref={(el) => {
                    if (el) {
                      materialsRef.current[1 + i] = el;
                      (el as any).baseOpacity = 0.9;
                    }
                  }}
                  color={cat.color}
                  emissive={cat.color}
                  emissiveIntensity={0.8}
                  roughness={0.3}
                  metalness={0.5}
                  clearcoat={0.5}
                  clearcoatRoughness={0.3}
                  envMapIntensity={0.5}
                  transparent
                  opacity={0}
                  toneMapped={false}
                />
              </mesh>

              <Text position={[0, -2.5, 0]} fontSize={0.4} color={cat.color} anchorX="center">
                {cat.name}
                <meshBasicMaterial
                  ref={(el) => {
                    if (el) {
                      materialsRef.current[4 + i] = el;
                      (el as any).baseOpacity = 1;
                    }
                  }}
                  transparent
                  opacity={0}
                />
              </Text>
            </group>
          </Float>
        ))}
      </group>
    </group>
  );
}

// Swirling particles for ethereal portal effect
function SwirlParticles({ opacity }: { opacity: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const pos = new Float32Array(400 * 3);
    for (let i = 0; i < 400; i++) {
      const angle = (i / 400) * Math.PI * 10;
      const radius = 2 + (i / 400) * 10;
      const height = Math.sin(i * 0.08) * 4;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = height;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.2;
      pointsRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.15) * 0.15;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={400} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.15} color="#c9a227" transparent opacity={opacity * 0.7} sizeAttenuation />
    </points>
  );
}

// Light rays emanating from portal
function LightRays({ opacity }: { opacity: number }) {
  const raysRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (raysRef.current) {
      raysRef.current.rotation.z = state.clock.elapsedTime * 0.08;
    }
  });

  return (
    <group ref={raysRef}>
      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 7, Math.sin(angle) * 7, -3]}
            rotation={[0, 0, angle + Math.PI / 2]}
          >
            <planeGeometry args={[0.08, 10]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? "#a855f7" : "#c9a227"}
              transparent
              opacity={opacity * (0.12 - (i % 4) * 0.02)}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}
    </group>
  );
}

// Section 5: Ethereal Portal - Abstract nebula effect
function PortalSection({ onEnter }: { onEnter: () => void }) {
  const scroll = useScroll();
  const coreRef = useRef<THREE.Mesh>(null);
  const materialsRef = useRef<(THREE.MeshBasicMaterial | THREE.MeshPhysicalMaterial)[]>([]);
  const sectionZ = SECTION_POSITIONS.portal;
  const opacityRef = useRef(0);

  useFrame((state) => {
    const cameraZ = 60 - scroll.offset * 240;
    const targetOpacity = calculateSectionOpacity(cameraZ, sectionZ, 15, 45);
    opacityRef.current = THREE.MathUtils.lerp(opacityRef.current, targetOpacity, 0.12);

    materialsRef.current.forEach((mat) => {
      if (mat) {
        const baseOpacity = (mat as any).baseOpacity ?? 1;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity * baseOpacity, 0.12);
      }
    });

    if (coreRef.current) {
      coreRef.current.rotation.y = state.clock.elapsedTime * 0.3;
      coreRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 0.4) * 0.15;
      // Pulsing scale
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.5) * 0.08;
      coreRef.current.scale.setScalar(pulse);
    }

    // Auto-enter when fully visible
    if (targetOpacity > 0.95) {
      setTimeout(onEnter, 800);
    }
  });

  return (
    <group position={[0, 0, sectionZ]}>
      {/* Ethereal text */}
      <Text position={[0, 7, 0]} fontSize={0.6} color="#a855f7" anchorX="center">
        Journey Beyond
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[0] = el;
              (el as any).baseOpacity = 1;
            }
          }}
          transparent
          opacity={0}
        />
      </Text>

      {/* Glowing nebula core */}
      <mesh ref={coreRef}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshPhysicalMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[1] = el;
              (el as any).baseOpacity = 0.5;
            }
          }}
          color="#a855f7"
          emissive="#a855f7"
          emissiveIntensity={4}
          transparent
          opacity={0}
          roughness={1}
          toneMapped={false}
        />
      </mesh>

      {/* Inner golden glow */}
      <mesh>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[2] = el;
              (el as any).baseOpacity = 0.7;
            }
          }}
          color="#c9a227"
          transparent
          opacity={0}
          toneMapped={false}
        />
      </mesh>

      {/* Swirling particle cloud */}
      <SwirlParticles opacity={opacityRef.current} />

      {/* Light rays */}
      <LightRays opacity={opacityRef.current} />

      {/* Asymmetric organic rings */}
      {[4, 5.5, 7.5, 10].map((radius, i) => (
        <Float key={i} speed={0.6 + i * 0.15} floatIntensity={0.25}>
          <Ring
            args={[radius - 0.1, radius, 64]}
            rotation={[Math.PI * 0.12 * i, Math.sin(i * 0.8) * 0.4, i * 0.5]}
          >
            <meshBasicMaterial
              ref={(el) => {
                if (el) {
                  materialsRef.current[3 + i] = el;
                  (el as any).baseOpacity = 0.25 - i * 0.05;
                }
              }}
              color={i % 2 === 0 ? "#a855f7" : "#c9a227"}
              transparent
              opacity={0}
              side={THREE.DoubleSide}
            />
          </Ring>
        </Float>
      ))}

      {/* Floating particles around portal */}
      {Array.from({ length: 60 }).map((_, i) => {
        const angle = (i / 60) * Math.PI * 2;
        const radius = 6 + Math.random() * 6;
        const y = (Math.random() - 0.5) * 8;
        return (
          <Float key={i} speed={1 + Math.random()} floatIntensity={0.6}>
            <mesh position={[Math.cos(angle) * radius, y, Math.sin(angle) * radius]}>
              <sphereGeometry args={[0.06 + Math.random() * 0.06]} />
              <meshBasicMaterial
                color={Math.random() > 0.5 ? "#a855f7" : "#c9a227"}
                transparent
                opacity={opacityRef.current * (0.5 + Math.random() * 0.4)}
              />
            </mesh>
          </Float>
        );
      })}
    </group>
  );
}

// Main scene content
function SceneContent({ onComplete }: { onComplete: () => void }) {
  return (
    <>
      <color attach="background" args={["#030014"]} />
      <fog attach="fog" args={["#030014", 30, 120]} />

      {/* Simple ambient lighting instead of Environment to avoid HDR loading issues */}
      <ambientLight intensity={0.3} />

      {/* Enhanced Lighting - matching Entity intro exactly */}
      <hemisphereLight args={["#a855f7", "#0a1628", 0.4]} />
      <ambientLight intensity={0.15} />
      <directionalLight
        position={[20, 40, 20]}
        intensity={1.2}
        color="#ffffff"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-far={100}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />
      <pointLight position={[0, 0, 50]} intensity={1.2} color="#a855f7" distance={100} />
      <pointLight position={[0, 0, -80]} intensity={0.8} color="#c9a227" distance={100} />
      <pointLight position={[0, 0, -150]} intensity={0.8} color="#14b8a6" distance={100} />

      <DepthCamera />
      <DepthTunnel />
      <DepthParticles />

      <HeroSection />
      <VisionSection />
      <StatsSection />
      <CategoriesSection />
      <PortalSection onEnter={onComplete} />

      <EffectComposer>
        <DepthOfField focusDistance={0.015} focusRange={1.0} focalLength={0.008} bokehScale={0.2} />
        <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} intensity={1.2} mipmapBlur />
      </EffectComposer>
    </>
  );
}

// Scroll progress dots
function ScrollDots({ pages }: { pages: number }) {
  const scroll = useScroll();
  const [activeIndex, setActiveIndex] = useState(0);

  useFrame(() => {
    const newIndex = Math.round(scroll.offset * (pages - 1));
    if (newIndex !== activeIndex) {
      setActiveIndex(newIndex);
    }
  });

  return null;
}

// Main component - adjusted to 4 pages since we removed criteria
export default function InitiativeIntroScene({ onComplete }: { onComplete: () => void }) {
  const [hasEntered, setHasEntered] = useState(false);

  const handleComplete = () => {
    if (!hasEntered) {
      setHasEntered(true);
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 bg-transparent">
      <Canvas shadows camera={{ position: [0, 0, 60], fov: 50 }}>
        <ScrollControls pages={4} damping={0.25}>
          <SceneContent onComplete={handleComplete} />
          <ScrollDots pages={4} />
        </ScrollControls>
      </Canvas>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="fixed bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground"
      >
        <span className="text-xs uppercase tracking-widest">Scroll to explore</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <ArrowDown className="w-5 h-5" />
        </motion.div>
      </motion.div>

      {/* Skip button */}
      <button
        onClick={handleComplete}
        className="fixed top-6 right-6 px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors bg-background/50 backdrop-blur-sm rounded-lg border border-border/30"
      >
        Skip →
      </button>
    </div>
  );
}
