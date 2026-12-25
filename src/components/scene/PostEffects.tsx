import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'

/**
 * High-quality post stack: restrained bloom on HDR emissive highlights followed
 * by ACES filmic tone mapping. Only mounted on High quality; Medium and Low use
 * the renderer's built-in tone mapping with no post-processing pass.
 */
export function PostEffects() {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        mipmapBlur
        intensity={0.3}
        luminanceThreshold={0.86}
        luminanceSmoothing={0.2}
        radius={0.42}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  )
}
