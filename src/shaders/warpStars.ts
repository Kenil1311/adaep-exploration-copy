// Warp Star Streak Shaders
// These shaders transform star dots into elongated streaks during warp transition

export const warpVertexShader = `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uStretch;

  attribute float aSize;
  attribute float aDistance;
  attribute float aAngle;

  varying float vAlpha;
  varying float vSpeed;

  void main() {
    vec3 pos = position;
    
    // Phase 1: Pull stars toward center (charge effect)
    float pullStrength = uSpeed * 0.4;
    pos.xy *= 1.0 - pullStrength * 0.15;
    
    // Phase 2: Move stars toward camera (rushing past effect)
    float rush = uSpeed * uStretch * aDistance * 50.0;
    pos.z += rush;
    
    // Wrap stars that go behind camera back to the front
    float wrapDistance = 150.0;
    pos.z = mod(pos.z + wrapDistance, wrapDistance * 2.0) - wrapDistance;
    
    // Calculate view position
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Dynamic point size - larger when closer and during warp
    float baseSize = aSize * (300.0 / -mvPosition.z);
    float speedBoost = 1.0 + uSpeed * 4.0;
    gl_PointSize = clamp(baseSize * speedBoost, 1.0, 64.0);
    
    gl_Position = projectionMatrix * mvPosition;
    
    // Pass varying values
    vAlpha = 0.6 + uSpeed * 0.4;
    vSpeed = uSpeed;
  }
`;

export const warpFragmentShader = `
  uniform float uSpeed;
  uniform vec3 uColor;
  uniform vec3 uGlowColor;

  varying float vAlpha;
  varying float vSpeed;

  void main() {
    // Create base circular point
    vec2 center = gl_PointCoord - 0.5;
    
    // Stretch into vertical streak during warp
    float stretchFactor = 1.0 + vSpeed * 8.0;
    center.y *= stretchFactor;
    
    float dist = length(center);
    
    // Soft circular falloff
    float alpha = 1.0 - smoothstep(0.0, 0.5, dist);
    
    // Add glow core
    float core = 1.0 - smoothstep(0.0, 0.15, dist);
    
    // Color mixing - white core with colored glow
    vec3 coreColor = vec3(1.0);
    vec3 finalColor = mix(uGlowColor, coreColor, core);
    
    // Increase brightness during warp
    float brightness = 1.0 + vSpeed * 1.5;
    finalColor *= brightness;
    
    gl_FragColor = vec4(finalColor, alpha * vAlpha);
  }
`;

// Tunnel effect shader for the radial blur overlay
export const tunnelVertexShader = `
  varying vec2 vUv;
  
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const tunnelFragmentShader = `
  uniform float uTime;
  uniform float uIntensity;
  
  varying vec2 vUv;
  
  // Simple noise function
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  
  void main() {
    vec2 center = vUv - 0.5;
    float dist = length(center);
    float angle = atan(center.y, center.x);
    
    // Scrolling radial lines (hyperspace tunnel)
    float lines = sin(angle * 20.0 + uTime * 5.0) * 0.5 + 0.5;
    float rings = sin(dist * 30.0 - uTime * 15.0) * 0.5 + 0.5;
    
    // Combine effects
    float pattern = lines * rings;
    
    // Radial fade - stronger at edges, clear in center
    float radialFade = smoothstep(0.0, 0.6, dist);
    
    // Add some noise for texture
    float noise = hash(vUv * 100.0 + uTime) * 0.1;
    
    // Final alpha based on intensity
    float alpha = uIntensity * radialFade * (pattern * 0.6 + 0.4 + noise);
    
    // Bluish-white color
    vec3 color = vec3(0.8, 0.9, 1.0);
    
    gl_FragColor = vec4(color, alpha * 0.85);
  }
`;
