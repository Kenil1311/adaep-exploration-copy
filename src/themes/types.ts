// Theme Engine Type Definitions
// All visual styling is configuration-driven through these interfaces

export interface BackgroundConfig {
  type: 'solid' | 'gradient' | 'layered';
  baseColor: string;
  gradientColors?: string[];
  gradientDirection?: string;
}

export interface StarsConfig {
  enabled: boolean;  // Toggle stars on/off
  count: number;
  opacity: number;
  size: number;
  color: string;
  fadeWithDistance: boolean;
}

export interface ParticlesConfig {
  count: number;
  opacity: number;
  size: number;
  color: string;
}

export interface GridConfig {
  visible: boolean;
  opacity: number;
  primaryColor: string;
  secondaryColor: string;
  fadeOnApproach: boolean;
}

export interface EntityConfig {
  geometry: 'icosahedron' | 'sphere' | 'abstract-core' | 'capsule';
  baseRoughness: number;
  metalness: number;
  emissiveIntensityBase: number;
  emissiveIntensityHover: number;
  emissiveIntensityHighlight: number;
  clearcoat: number;
  clearcoatRoughness?: number;  // NEW: Per Theme B spec
  envMapIntensity?: number;     // NEW: Per Theme B spec
  ringOpacity: number;
  ringOpacityHover: number;
  showEquatorialRingOnSelect: boolean;
  rotationSpeed: number;
  floatIntensity: number;
  // Capsule-specific
  baseGlowEnabled?: boolean;
  baseGlowIntensity?: number;
  baseGlowRadius?: number;
}

// Nebula configuration for distant space effect
export interface NebulaConfig {
  enabled: boolean;
  opacity: number;
  color: string;
  position: [number, number, number];
  rotation: number;  // Diagonal angle
  scale: [number, number];
}

// Volumetric haze configuration for cinematic atmosphere
export interface VolumetricHazeConfig {
  enabled: boolean;
  color: string;
  opacity: number;
}

export interface TierColors {
  emerging: string;
  progressing: string;
  advanced: string;
  leading: string;
  top: string;
  high: string;
  medium: string;
  low: string;
}

export interface AmbientLightConfig {
  color: string;
  intensity: number;
}

export interface HemisphereLightConfig {
  skyColor: string;
  groundColor: string;
  intensity: number;
}

export interface DirectionalLightConfig {
  color: string;
  intensity: number;
  position: [number, number, number];
}

export interface PointLightConfig {
  color: string;
  intensity: number;
  position: [number, number, number];
}

export interface LightingConfig {
  ambient: AmbientLightConfig;
  hemisphere: HemisphereLightConfig;
  directional: DirectionalLightConfig;
  pointLights: PointLightConfig[];
}

export interface HoverInteraction {
  brightnessLift: number;
  scaleMultiplier: number;
}

export interface SelectionInteraction {
  intensification: number;
  showHighlightRing: boolean;
  ringColor: string;
  ringOpacity: number;
}

export interface ComparisonInteraction {
  outlineGlow: boolean;
  glowColor: string;
  glowOpacity: number;
}

export interface InteractionsConfig {
  hover: HoverInteraction;
  selection: SelectionInteraction;
  comparison: ComparisonInteraction;
}

export interface BloomConfig {
  intensity: number;
  luminanceThreshold: number;
  luminanceSmoothing: number;
  radius: number;
}

export interface DepthOfFieldConfig {
  enabled: boolean;
  focusDistance: number;
  focalLength: number;
  bokehScale: number;
}

export interface PostProcessingConfig {
  bloom: BloomConfig;
  depthOfField: DepthOfFieldConfig;
}

export interface InitiativesConfig {
  geometry: 'octahedron' | 'abstract-poly';
  baseColor: string;
  orbiterLineWidth: number;
  orbiterOpacity: number;
  rotationSpeed: number;
  floatIntensity: number;
}

export interface TypographyConfig {
  headingFont: string;
  bodyFont: string;
  textColor: string;
  accentColor: string;
  mutedColor: string;
}

export interface PanelsConfig {
  background: string;
  border: string;
  backdropBlur: number;
}

export interface AccentConfig {
  primary: string;
  secondary: string;
}

export interface Theme {
  id: string;
  name: string;
  
  // Background & Space
  background: BackgroundConfig;
  
  // Stars & Particles
  stars: StarsConfig;
  particles: ParticlesConfig;
  
  // Grid / Spatial Plane
  grid: GridConfig;
  
  // Entity Representation
  entities: EntityConfig;
  
  // Excellence-Led Color Palette
  tierColors: TierColors;
  
  // Sector Colors
  sectorColors: Record<string, string>;
  
  // Maturity Colors
  maturityColors: Record<string, string>;
  
  // Lighting
  lighting: LightingConfig;
  
  // Interaction States
  interactions: InteractionsConfig;
  
  // Post-Processing
  postProcessing: PostProcessingConfig;
  
  // Initiative Styling
  initiatives: InitiativesConfig;
  
  // Typography
  typography: TypographyConfig;
  
  // UI Panels
  panels: PanelsConfig;
  
  // Accent Colors
  accent: AccentConfig;
  
  // Nebula (optional)
  nebula?: NebulaConfig;
  
  // Volumetric Haze (optional - Theme B cinematic)
  volumetricHaze?: VolumetricHazeConfig;
}

// Deep merge utility for theme overrides
export function deepMerge<T extends Record<string, any>>(target: T, source: Partial<T>): T {
  const result = { ...target };
  
  for (const key in source) {
    if (source[key] !== undefined) {
      if (
        typeof source[key] === 'object' &&
        source[key] !== null &&
        !Array.isArray(source[key]) &&
        typeof result[key] === 'object' &&
        result[key] !== null
      ) {
        result[key] = deepMerge(result[key], source[key] as any);
      } else {
        result[key] = source[key] as any;
      }
    }
  }
  
  return result;
}
