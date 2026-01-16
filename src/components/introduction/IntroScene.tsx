import { useRef, useMemo, Suspense, useState, useCallback, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ScrollControls,
  useScroll,
  Text,
  Sphere,
  Environment,
  Billboard,
  ContactShadows,
  Float,
  Ring,
} from "@react-three/drei";
import { AdeoLogoSVG } from "@/components/three/AdeoLogoSVG";
import * as THREE from "three";
import { entities, pillars, categories, criteria, introContent } from "@/data/assessmentData";
import { motion } from "framer-motion";
import { ArrowDown } from "lucide-react";

// Renderer configuration for proper tone mapping and exposure
function IntroRendererConfig() {
  const { gl, scene } = useThree();
  
  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.15;
    gl.outputColorSpace = THREE.SRGBColorSpace;
    // Subtle fog for depth separation
    scene.fog = new THREE.FogExp2('#050a15', 0.012);
    return () => { scene.fog = null; };
  }, [gl, scene]);
  
  return null;
}

// Entity abbreviations - handles all 38 entity names
function getEntityAbbreviation(name: string): string {
  // Specific mappings for clarity
  const abbreviations: Record<string, string> = {
    "Rabdan Academy": "RA",
    "Sorbonne University Abu Dhabi": "SUAD",
    "Khalifa University": "KU",
    "Mohamed Bin Zayed University for Humanities": "MBZUH",
    "Department of Government Enablement": "DGE",
    "Emergencies Crises and Disasters Management Center": "ECDMC",
    "Abu Dhabi Public Health Center": "ADPHC",
    "Abu Dhabi Arabic Language Center": "ADALC",
    "Institute of Applied Technology": "IAT",
    "Abu Dhabi Vocational Education and Training Institute": "ADVETI",
    "Family Care Authority": "FCA",
    "Authority Of Social Contribution - Ma'an": "MAAN",
    "Abu Dhabi Civil Defense Authority": "ADCDA",
    "Department of Community Development": "DCD",
    "Department of Education and Knowledge": "ADEK",
    "Department of Municipalities and Transport": "DMT",
    "Department of Economic Development": "DED",
    "Department of Health": "DOH",
    "Department of Culture and Tourism": "DCT",
    "Abu Dhabi Police": "ADP",
    "Department of Energy": "DOE",
    "Abu Dhabi Housing Authority": "ADHA",
    "Abu Dhabi Sports Council": "ADSC",
    "Abu Dhabi Centre for Technical and Vocational Education and Training": "ACTVET",
    "Abu Dhabi City Municipality": "ADCM",
    "Al Ain City Municipality": "AACM",
    "Al Dhafra Region Municipality": "ADRM",
    "Integrated Transport Center": "ITC",
    "Abu Dhabi Quality and Conformity Council": "ADQCC",
    "Khalifa Fund For Enterprise Development": "KFED",
    "Statistics Centre Abu Dhabi": "SCAD",
    "Environment Agency Abu Dhabi": "EAD",
    "The Zoo & Aquarium Public Institution in Al Ain": "ZAPI",
    "Abu Dhabi Social Support Authority": "ADSSA",
    "Abu Dhabi Investment Office": "ADIO",
    "Abu Dhabi Agriculture and Food Safety Authority": "ADFSA",
    "Abu Dhabi Early Childhood Authority": "ADECA",
    "General Administration of Customs": "GAC",
  };

  if (abbreviations[name]) {
    return abbreviations[name];
  }

  // Fallback for any unmapped names
  const words = name.split(" ").filter((w) => !["Abu", "Dhabi", "of", "and", "the", "for", "in"].includes(w));
  return words
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .substring(0, 5);
}

// Section Z positions - adjusted for better spacing
const SECTION_POSITIONS = {
  hero: 35,
  vision: 5, // Reduced distance from hero (was -10)
  stats: -40, // Assessment scope
  entities: -100, // Increased distance from stats (was -75)
  framework: -170, // Increased distance from entities (was -105)
  portal: -210,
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

// Camera that flies INTO the screen as you scroll with smooth lerping
function DepthCamera() {
  const { camera } = useThree();
  const scroll = useScroll();
  const targetZ = useRef(60);
  const targetY = useRef(2);
  const targetX = useRef(0);

  useFrame(() => {
    const offset = scroll.offset;
    // Calculate targets
    targetZ.current = 60 - offset * 280;
    targetY.current = 2 + Math.sin(offset * Math.PI * 2) * 3;
    targetX.current = Math.sin(offset * Math.PI * 4) * 5;
    
    // Smooth lerp to targets for fluid transitions
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ.current, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY.current, 0.08);
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX.current, 0.08);
  });

  return null;
}

// Subtle geometric depth cue - simple lines, no particles
function DepthLines() {
  const groupRef = useRef<THREE.Group>(null);
  const scroll = useScroll();

  const lines = useMemo(() => {
    return Array.from({ length: 30 }, (_, i) => ({
      z: 50 - i * 8,
      radius: 25 + Math.sin(i * 0.3) * 3,
      rotation: i * 0.2,
    }));
  }, []);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.z = state.clock.elapsedTime * 0.015;
    }
  });

  return (
    <group ref={groupRef}>
      {lines.map((line, i) => (
        <mesh key={i} position={[0, 0, line.z]} rotation={[0, 0, line.rotation]}>
          <torusGeometry args={[line.radius, 0.02, 4, 64]} />
          <meshStandardMaterial
            color="#1a2540"
            roughness={0.9}
            metalness={0}
            transparent
            opacity={0.15}
          />
        </mesh>
      ))}
    </group>
  );
}

// Section 1: Hero - ADEO Title
function HeroSection() {
  const groupRef = useRef<THREE.Group>(null);
  const scroll = useScroll();
  const materialsRef = useRef<(THREE.MeshBasicMaterial | THREE.MeshStandardMaterial | THREE.SpriteMaterial)[]>([]);
  const sectionZ = SECTION_POSITIONS.hero;

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }

    const cameraZ = 60 - scroll.offset * 280;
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
        color="#c9a227"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.05}
        maxWidth={30}
        textAlign="center"
      >
        Abu Dhabi Awards for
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
        color="#c9a227"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.05}
        maxWidth={30}
        textAlign="center"
      >
        Excellence in Government Performance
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
        {introContent.hero.year}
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
              color="#c9a227"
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
    const cameraZ = 60 - scroll.offset * 280;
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
      <Text position={[0, 3, 0]} fontSize={1.2} color="#c9a227" anchorX="center">
        The Vision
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
        {`Establishing excellence across\nAbu Dhabi government entities`}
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
        {`Driving innovation, efficiency, and\ncitizen-centric service delivery`}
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
            color="#14b8a6"
            emissive="#14b8a6"
            emissiveIntensity={1.2}
            roughness={0.8}
            metalness={0.2}
            clearcoat={0.8}
            clearcoatRoughness={0.2}
            envMapIntensity={0.2}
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
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={1.2}
            roughness={0.8}
            metalness={0.2}
            clearcoat={0.8}
            clearcoatRoughness={0.2}
            envMapIntensity={0.2}
            transparent
            opacity={0}
            toneMapped={false}
          />
        </mesh>
      </Float>
    </group>
  );
}

// Section 3: Assessment Scope Statistics
function StatsSection() {
  const scroll = useScroll();
  const materialsRef = useRef<THREE.MeshBasicMaterial[]>([]);
  const sectionZ = SECTION_POSITIONS.stats;

  const stats = [
    { value: "39", label: "Entities", x: -8, y: 3 },
    { value: "13", label: "Criteria", x: 8, y: 2 },
    { value: "3", label: "Pillars", x: -6, y: -2 },
    { value: "4", label: "Categories", x: 7, y: -3 },
  ];

  useFrame(() => {
    const cameraZ = 60 - scroll.offset * 280;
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
      <Text position={[0, 6, 0]} fontSize={0.8} color="#c9a227" anchorX="center">
        Assessment Scope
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
            <Text position={[0, 0.5, 0.1]} fontSize={1.5} color="#c9a227" anchorX="center">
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
            <Text position={[0, -1, 0.1]} fontSize={0.4} color="#888888" anchorX="center">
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

// Section 4: Entities constellation - spread out with abbreviations
function EntitiesPreview() {
  const groupRef = useRef<THREE.Group>(null);
  const scroll = useScroll();
  const materialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const textMaterialsRef = useRef<THREE.MeshBasicMaterial[]>([]);
  const sectionZ = SECTION_POSITIONS.entities;
  const rotationStarted = useRef(false);
  const rotationOffset = useRef(0);

  // Spread entities in a wider area
  const positions = useMemo(() => {
    // 39 entities in a 8x5 grid (last row has 7)
    return entities.slice(0, 39).map((_, i) => {
      const row = Math.floor(i / 8);
      const col = i % 8;
      const x = (col - 3.5) * 5;
      const y = (row - 2) * 4;
      const z = Math.sin(i * 0.5) * 3;
      return [x, y, z] as [number, number, number];
    });
  }, []);

  const tierColors: Record<string, string> = {
    top: "#22c55e",
    high: "#14b8a6",
    medium: "#eab308",
    low: "#f97316",
  };

  useFrame((state) => {
    const cameraZ = 60 - scroll.offset * 280;
    const distanceToSection = Math.abs(cameraZ - sectionZ);

    // Start rotation only when section comes into view
    if (distanceToSection < 30 && !rotationStarted.current) {
      rotationStarted.current = true;
      rotationOffset.current = state.clock.elapsedTime;
    }

    if (groupRef.current && rotationStarted.current) {
      const elapsed = state.clock.elapsedTime - rotationOffset.current;
      // Teetering animation - oscillate between -25 and +25 degrees
      groupRef.current.rotation.y = Math.sin(elapsed * 0.3) * 0.45;
    }

    const targetOpacity = calculateSectionOpacity(cameraZ, sectionZ, 20, 50);

    materialsRef.current.forEach((mat) => {
      if (mat) {
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, 0.12);
      }
    });

    textMaterialsRef.current.forEach((mat) => {
      if (mat) {
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, 0.12);
      }
    });
  });

  return (
    <group position={[0, 0, sectionZ]}>
      <Text position={[0, 14, 0]} fontSize={0.96} color="#c9a227" anchorX="center">
        39 Government Entities
        <meshBasicMaterial
          ref={(el) => {
            if (el) textMaterialsRef.current[0] = el;
          }}
          transparent
          opacity={0}
        />
      </Text>
      <Text position={[0, 12.5, 0]} fontSize={0.48} color="#888888" anchorX="center">
        Evaluated for Excellence
        <meshBasicMaterial
          ref={(el) => {
            if (el) textMaterialsRef.current[1] = el;
          }}
          transparent
          opacity={0}
        />
      </Text>

      <group ref={groupRef}>
        {entities.slice(0, 39).map((entity, i) => {
          const abbr = getEntityAbbreviation(entity.name);
          const size = 0.8 + entity.overallScore / 200;

          return (
            <Float key={entity.id} speed={1 + Math.random() * 0.5} floatIntensity={0.2}>
              <group position={positions[i]}>
                <Sphere args={[size, 16, 16]} castShadow receiveShadow>
                  <meshPhysicalMaterial
                    ref={(el) => {
                      if (el) materialsRef.current[i] = el;
                    }}
                    color={tierColors[entity.tier]}
                    emissive={tierColors[entity.tier]}
                    emissiveIntensity={0.5}
                    roughness={0.8}
                    metalness={0.2}
                    clearcoat={0.8}
                    clearcoatRoughness={0.2}
                    envMapIntensity={0.2}
                    transparent
                    opacity={0}
                    toneMapped={false}
                  />
                </Sphere>
                <Billboard follow={true}>
                  <Text position={[0, 0, size + 0.1]} fontSize={0.42} color="#ffffff" anchorX="center" anchorY="middle">
                    {abbr}
                    <meshBasicMaterial
                      ref={(el) => {
                        if (el) textMaterialsRef.current[2 + i] = el;
                      }}
                      transparent
                      opacity={0}
                    />
                  </Text>
                </Billboard>
              </group>
            </Float>
          );
        })}
      </group>
    </group>
  );
}

// Drivers pillar categories with their criteria
const driversCategories = [
  {
    name: "Vision Realisation",
    criteria: [
      "Human-Centric Strategy",
      "Future Readiness & Strategic Alignment",
      "Human Capability",
      "Digital Capability",
      "Service Delivery",
    ],
  },
  {
    name: "Operational Excellence",
    criteria: [
      "Governance",
      "Collaboration",
      "Organisational Learning",
      "Communications",
      "Risk Management",
      "Financial and Asset Management",
    ],
  },
];

// Section 5: Framework pillars - diametric view with labels and categories
function FrameworkPreview() {
  const groupRef = useRef<THREE.Group>(null);
  const scroll = useScroll();
  const materialsRef = useRef<(THREE.MeshBasicMaterial | THREE.MeshStandardMaterial)[]>([]);
  const sectionZ = SECTION_POSITIONS.framework;
  const rotationStarted = useRef(false);
  const rotationOffset = useRef(0);

  const pillarColors = ["#c9a227", "#14b8a6", "#22c55e"];
  // Diametric arrangement - pillars spread horizontally with more space
  const pillarPositions: [number, number, number][] = [
    [-14, 0, -5],
    [0, 0, 0],
    [14, 0, -5],
  ];

  useFrame((state) => {
    const cameraZ = 60 - scroll.offset * 280;
    const distanceToSection = Math.abs(cameraZ - sectionZ);

    // Start rotation only when section comes into view
    if (distanceToSection < 35 && !rotationStarted.current) {
      rotationStarted.current = true;
      rotationOffset.current = state.clock.elapsedTime;
    }

    if (groupRef.current && rotationStarted.current) {
      const elapsed = state.clock.elapsedTime - rotationOffset.current;
      // Slow, subtle rotation
      groupRef.current.rotation.y = Math.sin(elapsed * 0.1) * 0.15;
    }

    const targetOpacity = calculateSectionOpacity(cameraZ, sectionZ, 20, 55);

    materialsRef.current.forEach((mat) => {
      if (mat) {
        const baseOpacity = (mat as any).baseOpacity ?? 1;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity * baseOpacity, 0.12);
      }
    });
  });

  // Render criteria for Drivers pillar (with categories)
  const renderDriversCriteria = (pillarColor: string, materialOffset: number) => {
    let yOffset = 7; // Start higher for more room
    const elements: JSX.Element[] = [];
    let materialIdx = 0;

    driversCategories.forEach((category, catIdx) => {
      // Category header - moved further right and forward, with depth override
      elements.push(
        <group key={`cat-${catIdx}`} position={[6, yOffset, 4]}>
          <mesh position={[0, 0, 0.02]} renderOrder={10}>
            <planeGeometry args={[5.5, 0.5]} />
            <meshBasicMaterial
              ref={(el) => {
                if (el) {
                  materialsRef.current[materialOffset + materialIdx] = el;
                  (el as any).baseOpacity = 1;
                }
              }}
              color={pillarColor}
              transparent
              opacity={0}
              depthTest={false}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
          <Text
            position={[0, 0, 0.15]}
            fontSize={0.26}
            color="#000000"
            anchorX="center"
            anchorY="middle"
            fontWeight="bold"
            renderOrder={11}
          >
            {category.name}
            <meshBasicMaterial
              ref={(el) => {
                if (el) {
                  materialsRef.current[materialOffset + materialIdx + 1] = el;
                  (el as any).baseOpacity = 1;
                }
              }}
              transparent
              opacity={0}
              depthTest={false}
              depthWrite={false}
            />
          </Text>
        </group>,
      );
      materialIdx += 2;

      yOffset -= 0.55;

      // Criteria under this category - moved further right and forward, with depth override
      category.criteria.forEach((critName) => {
        elements.push(
          <group key={`crit-${catIdx}-${critName}`} position={[6, yOffset, 4]}>
            <mesh position={[0, 0, 0.02]} renderOrder={10}>
              <planeGeometry args={[5.5, 0.42]} />
              <meshBasicMaterial
                ref={(el) => {
                  if (el) {
                    materialsRef.current[materialOffset + materialIdx] = el;
                    (el as any).baseOpacity = 0.9;
                  }
                }}
                color="#1a1a2e"
                transparent
                opacity={0}
                depthTest={false}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh position={[-2.55, 0, 0.05]} renderOrder={10}>
              <planeGeometry args={[0.1, 0.35]} />
              <meshBasicMaterial
                ref={(el) => {
                  if (el) {
                    materialsRef.current[materialOffset + materialIdx + 1] = el;
                    (el as any).baseOpacity = 1;
                  }
                }}
                color={pillarColor}
                transparent
                opacity={0}
                depthTest={false}
                depthWrite={false}
                side={THREE.DoubleSide}
              />
            </mesh>
            <Text
              position={[0.1, 0, 0.15]}
              fontSize={0.19}
              color="#ffffff"
              anchorX="center"
              anchorY="middle"
              maxWidth={5}
              renderOrder={11}
            >
              {critName}
              <meshBasicMaterial
                ref={(el) => {
                  if (el) {
                    materialsRef.current[materialOffset + materialIdx + 2] = el;
                    (el as any).baseOpacity = 1;
                  }
                }}
                transparent
                opacity={0}
                depthTest={false}
                depthWrite={false}
              />
            </Text>
          </group>,
        );
        materialIdx += 3;
        yOffset -= 0.45;
      });

      yOffset -= 0.25; // Extra space between categories
    });

    return elements;
  };

  // Render simple criteria list for other pillars
  const renderSimpleCriteria = (
    criteriaList: { id: string; name: string }[],
    pillarColor: string,
    materialOffset: number,
  ) => {
    const count = criteriaList.length;
    const topY = count === 1 ? 0 : 2;
    const spacing = count === 1 ? 0 : 4;

    return criteriaList.map((crit, critIdx) => {
      const yPos = topY - critIdx * spacing;

      return (
        <group key={crit.id} position={[5.5, yPos, 2]}>
          <mesh position={[0, 0, 0.02]}>
            <planeGeometry args={[5.5, 0.7]} />
            <meshBasicMaterial
              ref={(el) => {
                if (el) {
                  materialsRef.current[materialOffset + critIdx * 3] = el;
                  (el as any).baseOpacity = 0.9;
                }
              }}
              color="#1a1a2e"
              transparent
              opacity={0}
            />
          </mesh>
          <mesh position={[-2.55, 0, 0.05]}>
            <planeGeometry args={[0.1, 0.55]} />
            <meshBasicMaterial
              ref={(el) => {
                if (el) {
                  materialsRef.current[materialOffset + critIdx * 3 + 1] = el;
                  (el as any).baseOpacity = 1;
                }
              }}
              color={pillarColor}
              transparent
              opacity={0}
            />
          </mesh>
          <Text
            position={[0.1, 0, 0.15]}
            fontSize={0.28}
            color="#ffffff"
            anchorX="center"
            anchorY="middle"
            maxWidth={5}
          >
            {crit.name}
            <meshBasicMaterial
              ref={(el) => {
                if (el) {
                  materialsRef.current[materialOffset + critIdx * 3 + 2] = el;
                  (el as any).baseOpacity = 1;
                }
              }}
              transparent
              opacity={0}
            />
          </Text>
        </group>
      );
    });
  };

  return (
    <group position={[0, 0, sectionZ]}>
      <Text position={[0, 12, 0]} fontSize={0.9} color="#c9a227" anchorX="center">
        Assessment Framework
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
      <Text position={[0, 10.5, 0]} fontSize={0.45} color="#888888" anchorX="center">
        3 Pillars of Excellence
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

      <group ref={groupRef}>
        {pillars.map((pillar, i) => {
          const pillarCriteria = criteria.filter((c) => c.pillarId === pillar.id);
          const isDrivers = pillar.name === "Drivers";

          return (
            <group key={pillar.id} position={pillarPositions[i]}>
              {/* Main pillar cylinder */}
              <mesh rotation={[0.2, 0, 0]}>
                <cylinderGeometry args={[2, 2.5, 10, 32]} />
                <meshPhysicalMaterial
                  ref={(el) => {
                    if (el) {
                      materialsRef.current[2 + i * 50] = el;
                      (el as any).baseOpacity = 0.75;
                    }
                  }}
                  color={pillarColors[i]}
                  roughness={0.62}
                  metalness={0.0}
                  clearcoat={0.35}
                  clearcoatRoughness={0.55}
                  envMapIntensity={0.25}
                  transparent
                  opacity={0}
                />
              </mesh>

              {/* Pillar name - larger and prominent */}
              <Text position={[0, 8, 0]} fontSize={0.8} color={pillarColors[i]} anchorX="center" fontWeight="bold">
                {pillar.name}
                <meshBasicMaterial
                  ref={(el) => {
                    if (el) {
                      materialsRef.current[3 + i * 50] = el;
                      (el as any).baseOpacity = 1;
                    }
                  }}
                  transparent
                  opacity={0}
                />
              </Text>

              {/* Criteria count */}
              <Text position={[0, 6.8, 0]} fontSize={0.35} color="#888888" anchorX="center">
                {pillarCriteria.length} Criteria
                <meshBasicMaterial
                  ref={(el) => {
                    if (el) {
                      materialsRef.current[4 + i * 50] = el;
                      (el as any).baseOpacity = 1;
                    }
                  }}
                  transparent
                  opacity={0}
                />
              </Text>

              {/* Criteria list positioned to the right of the pillar */}
              {isDrivers
                ? renderDriversCriteria(pillarColors[i], 5 + i * 50)
                : renderSimpleCriteria(pillarCriteria, pillarColors[i], 5 + i * 50)}

              {/* Base ring */}
              <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -6, 0]}>
                <ringGeometry args={[4, 4.3, 32]} />
                <meshBasicMaterial
                  ref={(el) => {
                    if (el) {
                      materialsRef.current[49 + i * 50] = el;
                      (el as any).baseOpacity = 0.4;
                    }
                  }}
                  color={pillarColors[i]}
                  transparent
                  opacity={0}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

// Section 6: Enter portal
function EnterPortal({ onComplete }: { onComplete: () => void }) {
  const scroll = useScroll();
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Group>(null);
  const materialsRef = useRef<THREE.MeshBasicMaterial[]>([]);
  const distortMaterialRef = useRef<any>(null);
  const sectionZ = SECTION_POSITIONS.portal;
  const animationStarted = useRef(false);
  const animationOffset = useRef(0);

  useFrame((state) => {
    const cameraZ = 60 - scroll.offset * 280;
    const distanceToSection = Math.abs(cameraZ - sectionZ);

    // Start animation only when section comes into view
    if (distanceToSection < 30 && !animationStarted.current) {
      animationStarted.current = true;
      animationOffset.current = state.clock.elapsedTime;
    }

    if (animationStarted.current) {
      const elapsed = state.clock.elapsedTime - animationOffset.current;

      if (meshRef.current) {
        meshRef.current.rotation.z = elapsed * 0.5;
        const scale = 1 + Math.sin(elapsed * 2) * 0.1;
        meshRef.current.scale.setScalar(scale);
      }
      if (ringRef.current) {
        ringRef.current.rotation.z = -elapsed * 0.3;
      }
    }

    const targetOpacity = calculateSectionOpacity(cameraZ, sectionZ, 15, 50);

    materialsRef.current.forEach((mat) => {
      if (mat) {
        const baseOpacity = (mat as any).baseOpacity ?? 1;
        mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity * baseOpacity, 0.12);
      }
    });

    if (distortMaterialRef.current) {
      distortMaterialRef.current.opacity = THREE.MathUtils.lerp(
        distortMaterialRef.current.opacity,
        targetOpacity * 0.85,
        0.12,
      );
    }

    if (scroll.offset > 0.97) {
      onComplete();
    }
  });

  return (
    <group position={[0, 0, sectionZ]}>
      <Text position={[0, 8, 0]} fontSize={1} color="#c9a227" anchorX="center">
        Begin Exploration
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
      <Text position={[0, 6, 0]} fontSize={0.4} color="#888888" anchorX="center">
        Enter the 3D Assessment Universe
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

      <group ref={ringRef}>
        {[6, 8, 10, 12].map((radius, i) => (
          <Ring key={i} args={[radius - 0.1, radius, 64]} rotation={[0, 0, i * 0.3]}>
            <meshBasicMaterial
              ref={(el) => {
                if (el) {
                  materialsRef.current[2 + i] = el;
                  (el as any).baseOpacity = 0.3 - i * 0.05;
                }
              }}
              color="#c9a227"
              transparent
              opacity={0}
              side={THREE.DoubleSide}
            />
          </Ring>
        ))}
      </group>

      <mesh ref={meshRef}>
        <circleGeometry args={[5, 64]} />
        <meshBasicMaterial
          ref={(el) => {
            if (el) {
              materialsRef.current[6] = el;
              (el as any).baseOpacity = 0.2;
            }
          }}
          color="#c9a227"
          transparent
          opacity={0}
        />
      </mesh>

      <Sphere args={[2, 32, 32]}>
        <meshPhysicalMaterial
          ref={distortMaterialRef}
          color="#c9a227"
          roughness={0.62}
          metalness={0.0}
          clearcoat={0.35}
          clearcoatRoughness={0.55}
          envMapIntensity={0.25}
          transparent
          opacity={0}
        />
      </Sphere>
    </group>
  );
}

// Main 3D scene
function Scene3D({ onComplete }: { onComplete: () => void }) {
  return (
    <>
      <DepthCamera />

      {/* Museum-grade lighting - NO colored point lights */}
      <ambientLight intensity={0.35} color="#404858" />
      
      {/* Primary key light */}
      <directionalLight
        position={[12, 18, 8]}
        intensity={1.15}
        color="#F4F6FF"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-radius={4}
        shadow-bias={-0.00012}
        shadow-camera-far={100}
        shadow-camera-near={0.1}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />
      
      {/* Secondary fill light - cool tint */}
      <directionalLight
        position={[-10, 6, -12]}
        intensity={0.35}
        color="#C7D2FE"
      />
      
      {/* Hemisphere for atmospheric depth */}
      <hemisphereLight
        intensity={0.25}
        color="#0B1B3A"
        groundColor="#020409"
      />

      {/* Subtle depth lines instead of stars/particles */}
      <DepthLines />

      <HeroSection />
      <VisionSection />
      <StatsSection />
      <EntitiesPreview />
      <FrameworkPreview />
      <EnterPortal onComplete={onComplete} />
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

function ScrollIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 2 }}
      className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-2"
    >
      <span className="text-sm text-muted-foreground">Scroll to journey forward</span>
      <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
        <ArrowDown className="w-5 h-5 text-primary" />
      </motion.div>
    </motion.div>
  );
}

export default function IntroScene({ onComplete }: { onComplete: () => void }) {
  return (
    <div className="fixed inset-0 bg-transparent">
      <Canvas
        shadows
        camera={{ position: [0, 2, 60], fov: 70 }}
        style={{ background: "#050a15" }}
        gl={{ antialias: true, alpha: true }}
      >
        <IntroRendererConfig />
        <Suspense fallback={<LoadingFallback />}>
          <ScrollControls pages={6} damping={0.3}>
            <Scene3D onComplete={onComplete} />
          </ScrollControls>
        </Suspense>
        {/* NO EffectComposer - Bloom/DepthOfField forbidden */}
      </Canvas>

      <ScrollIndicator />

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        onClick={onComplete}
        className="fixed top-6 right-6 z-50 px-4 py-2 rounded-lg bg-secondary/50 hover:bg-secondary border border-border text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        Skip Intro
      </motion.button>
    </div>
  );
}
