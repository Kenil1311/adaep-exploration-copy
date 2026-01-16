import { EffectComposer, DepthOfField, Bloom } from '@react-three/postprocessing';
import { Theme } from '@/themes/types';

interface ThemedPostProcessingProps {
  theme: Theme;
}

export function ThemedPostProcessing({ theme }: ThemedPostProcessingProps) {
  const { postProcessing } = theme;
  
  return (
    <EffectComposer>
      {postProcessing.depthOfField.enabled && (
        <DepthOfField 
          focusDistance={postProcessing.depthOfField.focusDistance}
          focalLength={postProcessing.depthOfField.focalLength}
          bokehScale={postProcessing.depthOfField.bokehScale}
        />
      )}
      <Bloom 
        mipmapBlur 
        luminanceThreshold={postProcessing.bloom.luminanceThreshold}
        luminanceSmoothing={postProcessing.bloom.luminanceSmoothing}
        intensity={postProcessing.bloom.intensity}
        radius={postProcessing.bloom.radius}
      />
    </EffectComposer>
  );
}

export default ThemedPostProcessing;
