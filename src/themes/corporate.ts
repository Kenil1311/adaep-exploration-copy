// Theme B: Cinematic Capsule
// Premium cinematic 3D environment with depth, atmosphere, and presence
// Deep blue-teal gradient, volumetric haze, glassmorphism shadows

import { Theme } from './types';

export const corporateTheme: Theme = {
  id: 'corporate',
  name: 'Cinematic',
  
  // Background - deep blue-teal gradient (not black)
  // Per spec: feels like a large, dark hall filled with atmosphere
  background: {
    type: 'gradient',
    baseColor: '#08131F',
    gradientColors: ['#0B1A2A', '#0E2236', '#08131F'], // Top → Mid → Bottom
    gradientDirection: 'to-bottom',
  },
  
  // Stars - disabled for cinematic hall feel
  stars: {
    enabled: false,
    count: 200,
    opacity: 0.15,  // Extremely subtle if re-enabled
    size: 0.04,
    color: '#ffffff',
    fadeWithDistance: true,
  },
  
  // Particles - disabled
  particles: {
    count: 0,
    opacity: 0,
    size: 0.05,
    color: '#38B5A5',
  },
  
  // Grid - dark blue-gray base, subtle but visible
  grid: {
    visible: true,
    opacity: 0.18,
    primaryColor: '#0A1825',
    secondaryColor: '#061018',
    fadeOnApproach: true,
  },
  
  // Entities - spherical like Theme A for consistency
  entities: {
    geometry: 'icosahedron',      // Same as Theme A
    baseRoughness: 0.35,          // Per spec (simpler, premium)
    metalness: 0.30,              // Per spec
    emissiveIntensityBase: 0.0,   // No emissive
    emissiveIntensityHover: 0.0,  // No emissive
    emissiveIntensityHighlight: 0.0,
    clearcoat: 0.0,               // Removed - not in cinematic spec
    clearcoatRoughness: 0.0,
    envMapIntensity: 0.10,        // Per spec
    ringOpacity: 0.0,
    ringOpacityHover: 0.0,
    showEquatorialRingOnSelect: false,
    rotationSpeed: 0.0015,        // Enable rotation like Theme A
    floatIntensity: 0.0,          // No float
    // Disable base glow for cinematic look
    baseGlowEnabled: false,
    baseGlowIntensity: 0,
    baseGlowRadius: 0,
  },
  
  // Tier colors - matching reference image (Gold, Teal, Green palette)
  tierColors: {
    emerging: '#D4AF5A',    // Gold
    progressing: '#3FB6B1', // Teal
    advanced: '#3FAE7C',    // Green
    leading: '#D4AF5A',     // Gold (leading)
    top: '#D4AF5A',         // Gold
    high: '#3FB6B1',        // Teal
    medium: '#3FAE7C',      // Green
    low: '#D4AF5A',         // Gold
  },
  
  // Sector colors - teal/gold palette
  sectorColors: {
    'Government': '#3FB6B1',
    'Healthcare': '#3FAE7C',
    'Education': '#D4AF5A',
    'Infrastructure': '#3FB6B1',
    'Finance': '#D4AF5A',
    'Technology': '#3FAE7C',
    'default': '#4A6A6A',
  },
  
  // Maturity colors - Gold, Teal, Green
  maturityColors: {
    'L1': '#D4AF5A',
    'L2': '#3FAE7C',
    'L3': '#3FB6B1',
    'L4': '#D4AF5A',
  },
  
  // Lighting - cinematic 4-light rig, NO shadows
  lighting: {
    ambient: {
      color: '#9fb3d8',
      intensity: 0.35,
    },
    hemisphere: {
      skyColor: '#1A3A4A',
      groundColor: '#070B12',
      intensity: 0.0,  // Disabled
    },
    directional: {
      color: '#FFFFFF',
      intensity: 1.8,  // Key light
      position: [18, 22, 14],
    },
    pointLights: [],
  },
  
  // Interaction states - subtle, premium
  interactions: {
    hover: {
      brightnessLift: 0.08,
      scaleMultiplier: 1.04,
    },
    selection: {
      intensification: 1.1,
      showHighlightRing: false,
      ringColor: '#3FB6B1',
      ringOpacity: 0.3,
    },
    comparison: {
      outlineGlow: false,
      glowColor: '#3FB6B1',
      glowOpacity: 0.3,
    },
  },
  
  // Post-processing - subtle bloom for highlights only
  postProcessing: {
    bloom: {
      intensity: 0.18,           // Per spec
      luminanceThreshold: 0.9,   // Only highlights bloom
      luminanceSmoothing: 0.6,
      radius: 0.3,
    },
    depthOfField: {
      enabled: false,
      focusDistance: 0.02,
      focalLength: 0.015,
      bokehScale: 1.5,
    },
  },
  
  // Initiatives - octahedron shape
  initiatives: {
    geometry: 'octahedron',
    baseColor: '#3FB6B1',
    orbiterLineWidth: 1,
    orbiterOpacity: 0.35,
    rotationSpeed: 0.001,
    floatIntensity: 0.05,
  },
  
  // Typography
  typography: {
    headingFont: 'Inter',
    bodyFont: 'Inter',
    textColor: '#E8F0F5',
    accentColor: '#3FB6B1',
    mutedColor: '#7A9A9A',
  },
  
  // Panels - frosted glass with teal tint
  panels: {
    background: 'hsla(195, 45%, 10%, 0.85)',
    border: 'hsla(175, 60%, 35%, 0.20)',
    backdropBlur: 24,
  },
  
  // Accent colors - teal primary, gold secondary
  accent: {
    primary: '#3FB6B1',
    secondary: '#D4AF5A',
  },
  
  // Volumetric Haze - cinematic atmosphere
  volumetricHaze: {
    enabled: true,
    color: '#1A3A4A',
    opacity: 0.06,
  },
};
