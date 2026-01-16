// Theme A: Space (Cinematic Refined)
// Cinematic, spatial data environment suitable for Grand Jury presentation
// "Immersive, visually rich, controlled and elegant - NOT playful or game-like"

import { Theme } from './types';

export const spaceTheme: Theme = {
  id: 'space',
  name: 'Space',
  
  // Background - bluer space gradient (matching reference image)
  background: {
    type: 'gradient',
    baseColor: '#030610',
    gradientColors: ['#0d1a35', '#080f25', '#030610'], // Bluer tones like reference
    gradientDirection: 'to-bottom',
  },
  
  // Stars - denser, more visible for cinematic space feel
  stars: {
    enabled: true,
    count: 2200,              // Much more visible
    opacity: 0.95,            // High visibility
    size: 0.18,               // Larger for prominence
    color: '#ffffff',
    fadeWithDistance: true,
  },
  
  // Particles - near invisible
  particles: {
    count: 80,
    opacity: 0.02,
    size: 0.03,
    color: '#606878',
  },
  
  // Grid - disabled
  grid: {
    visible: false,
    opacity: 0,
    primaryColor: '#1b2645',
    secondaryColor: '#141922',
    fadeOnApproach: true,
  },
  
  // Entities - unified material properties per spec
  entities: {
    geometry: 'icosahedron',
    baseRoughness: 0.55,         // Per spec
    metalness: 0.40,             // Per spec
    emissiveIntensityBase: 0.4,
    emissiveIntensityHover: 0.6,
    emissiveIntensityHighlight: 0.8,
    clearcoat: 0.30,             // Per spec
    ringOpacity: 0.0,
    ringOpacityHover: 0.0,
    showEquatorialRingOnSelect: false,
    rotationSpeed: 0.0015,
    floatIntensity: 0.0,
  },
  
  // Performance level colors - Gold/Silver/Bronze/Copper hierarchy
  tierColors: {
    emerging: '#B87333',    // Copper (L1)
    progressing: '#CD7F32', // Bronze (L2)
    advanced: '#C0C0C0',    // Silver (L3)
    leading: '#FFD700',     // Gold (L4)
    top: '#FFD700',         // Gold
    high: '#C0C0C0',        // Silver
    medium: '#CD7F32',      // Bronze
    low: '#B87333',         // Copper
  },
  
  // Sector colors (muted)
  sectorColors: {
    'Government': '#1E7F6D',
    'Healthcare': '#3A8FA7',
    'Education': '#4A7A6B',
    'Infrastructure': '#6A6A5A',
    'Finance': '#8A7A4A',
    'Technology': '#5A5A7A',
    'default': '#4a5568',
  },
  
  // Maturity colors - Gold/Silver/Bronze/Copper hierarchy
  maturityColors: {
    'L1': '#B87333',   // Copper (lowest tier)
    'L2': '#CD7F32',   // Bronze
    'L3': '#C0C0C0',   // Silver
    'L4': '#FFD700',   // Gold (highest tier)
  },
  
  // Lighting config (used by ThemedLighting)
  lighting: {
    ambient: {
      color: '#9fb3d8',      // Per spec
      intensity: 0.35,       // Per spec
    },
    hemisphere: {
      skyColor: '#283040',
      groundColor: '#0A0E16',
      intensity: 0.20,
    },
    directional: {
      color: '#FFFFFF',      // Per spec
      intensity: 1.8,        // Per spec
      position: [18, 22, 14],
    },
    pointLights: [],
  },
  
  // Interaction states - subtle per spec
  interactions: {
    hover: {
      brightnessLift: 0.06,    // +6% per spec
      scaleMultiplier: 1.02,   // Subtle
    },
    selection: {
      intensification: 1.08,   // Restrained
      showHighlightRing: true, // Thin outline
      ringColor: '#ffffff',
      ringOpacity: 0.15,       // Restrained
    },
    comparison: {
      outlineGlow: true,
      glowColor: '#3a9cb2',
      glowOpacity: 0.2,
    },
  },
  
  // Post-processing - very subtle bloom per spec
  postProcessing: {
    bloom: {
      intensity: 0.15,             // Very low per spec
      luminanceThreshold: 0.85,    // High threshold
      luminanceSmoothing: 0.7,
      radius: 0.3,                 // Small radius
    },
    depthOfField: {
      enabled: false,
      focusDistance: 0.02,
      focalLength: 0.015,
      bokehScale: 2,
    },
  },
  
  // Initiatives - consistent with entities
  initiatives: {
    geometry: 'octahedron',
    baseColor: '#d6b15a',
    orbiterLineWidth: 1,
    orbiterOpacity: 0.3,
    rotationSpeed: 0.001,
    floatIntensity: 0.0,
  },
  
  // Typography - Inter, precise
  typography: {
    headingFont: 'Inter',
    bodyFont: 'Inter',
    textColor: '#E6EAF2',
    accentColor: '#d6b15a',
    mutedColor: '#8A93A8',
  },
  
  // Panels - dark, institutional
  panels: {
    background: 'rgba(10, 15, 25, 0.85)',
    border: 'rgba(42, 54, 72, 0.4)',
    backdropBlur: 16,
  },
  
  // Accent colors
  accent: {
    primary: '#d6b15a',
    secondary: '#3a9cb2',
  },
};
