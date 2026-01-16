import { useRef, useEffect, useState } from "react";
import * as THREE from "three";
import { useLoader } from "@react-three/fiber";
import { TextureLoader } from "three";

interface AdeoLogoSVGProps {
  position?: [number, number, number];
  scale?: number;
  color?: string;
  opacity?: number;
  materialRef?: (mat: THREE.SpriteMaterial | null) => void;
}

// Convert SVG to high-res PNG data URL for crisp rendering
function svgToDataUrl(svgText: string, width: number = 1024): Promise<string> {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    
    const img = new Image();
    img.onload = () => {
      // Calculate height to maintain aspect ratio
      const aspectRatio = img.height / img.width;
      const height = width * aspectRatio;
      
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, width, height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/png"));
      } else {
        reject(new Error("Could not get canvas context"));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to load SVG image"));
    };
    img.src = url;
  });
}

// Import SVG as raw text
import adeoLogoSvgText from "@/assets/adeo-logo.svg?raw";

export function AdeoLogoSVG({
  position = [0, 0, 0],
  scale = 1,
  color = "#c9a227",
  opacity = 1,
  materialRef,
}: AdeoLogoSVGProps) {
  const spriteRef = useRef<THREE.Sprite>(null);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const internalMaterialRef = useRef<THREE.SpriteMaterial | null>(null);

  useEffect(() => {
    // Convert SVG to high-res data URL and create texture
    svgToDataUrl(adeoLogoSvgText, 2048)
      .then((dataUrl) => {
        const loader = new THREE.TextureLoader();
        loader.load(dataUrl, (tex) => {
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.needsUpdate = true;
          setTexture(tex);
        });
      })
      .catch((err) => console.error("Failed to convert SVG:", err));
  }, []);

  useEffect(() => {
    if (materialRef && internalMaterialRef.current) {
      materialRef(internalMaterialRef.current);
    }
  }, [materialRef, texture]);

  if (!texture) return null;

  // Calculate aspect ratio from texture
  const aspectRatio = texture.image ? texture.image.width / texture.image.height : 1;

  return (
    <sprite
      ref={spriteRef}
      position={position}
      scale={[scale * aspectRatio, scale, 1]}
    >
      <spriteMaterial
        ref={(el) => {
          if (el) {
            internalMaterialRef.current = el;
            if (materialRef) materialRef(el);
          }
        }}
        map={texture}
        transparent
        opacity={opacity}
        depthTest={false}
        depthWrite={false}
      />
    </sprite>
  );
}
