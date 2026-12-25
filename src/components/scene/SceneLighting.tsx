import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { FOCUS_TARGET } from '../../data/anatomy'
import { ORGAN_BY_ID } from '../../data/organs'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { OrganId } from '../../types/anatomy'

/**
 * Accent rim-light colours for the focus stage. These stay in each organ's
 * tissue family so the tinted point lights support the material colour instead
 * of washing it toward the UI accent hue (for example purple on the brain).
 */
const FOCUS_LIGHT_ACCENTS: Record<OrganId, string> = {
  heart: '#FF8A78',
  lungs: '#F4A3A6',
  brain: '#E8B4B0',
  liver: '#FFAE78',
  kidneys: '#FFA478',
  stomach: '#FFB07E',
}

/**
 * Studio-style lighting: soft ambient fill, a warm key light, a cool fill and a
 * crisp rim light. Focus mode adds an accent rim light and enables a single
 * shadow-casting light for the isolated organ on High quality.
 * A procedural RoomEnvironment provides subtle specular reflections without
 * downloading an HDR file.
 */
export function SceneLighting() {
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const mode = useAnatomyStore((state) => state.mode)
  const selectedOrganId = useAnatomyStore((state) => state.selectedOrganId)
  const quality = useAnatomyStore((state) => state.quality)

  const environment = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const target = pmrem.fromScene(room, 0.04)
    room.dispose?.()
    pmrem.dispose()
    return target
  }, [gl])

  useEffect(() => {
    scene.environment = environment.texture
    return () => {
      if (scene.environment === environment.texture) scene.environment = null
      environment.dispose()
    }
  }, [scene, environment])

  useEffect(() => {
    scene.environmentIntensity = quality === 'high' ? 0.34 : quality === 'medium' ? 0.28 : 0.2
  }, [scene, quality])

  const focusMode = mode !== 'overview'
  const focusOrgan = selectedOrganId ? ORGAN_BY_ID[selectedOrganId] : null
  const accent = (focusOrgan && FOCUS_LIGHT_ACCENTS[focusOrgan.id]) ?? '#8fb3ff'
  const castShadows = focusMode && quality === 'high'

  return (
    <>
      <color attach="background" args={['#080B12']} />

      <ambientLight intensity={0.3} color="#b9ccf0" />
      <hemisphereLight args={['#d5e4ff', '#1a1517', 0.55]} />

      {/* Warm key light */}
      <directionalLight
        position={[-2.5, 3.4, 3.9]}
        intensity={2.0}
        color="#fff0df"
        castShadow={castShadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
        shadow-normalBias={0.025}
        shadow-camera-left={-3.2}
        shadow-camera-right={3.2}
        shadow-camera-top={3.2}
        shadow-camera-bottom={-3.2}
        shadow-camera-near={0.5}
        shadow-camera-far={14}
      />

      {/* Cool fill light */}
      <directionalLight position={[3.2, 1.3, 2.4]} intensity={0.72} color="#7eaefc" />

      {/* Rim light separates the silhouette from the dark background */}
      <directionalLight position={[0.8, 2.7, -4.2]} intensity={1.9} color="#9fc2ff" />
      <directionalLight position={[-3.4, 1.0, -2.2]} intensity={0.78} color="#6f8fd8" />

      {focusMode && (
        <>
          <pointLight
            position={[FOCUS_TARGET[0] - 1.4, FOCUS_TARGET[1] + 1.3, FOCUS_TARGET[2] - 2.4]}
            color={accent}
            intensity={8}
            distance={8}
            decay={2}
          />
          <pointLight
            position={[FOCUS_TARGET[0] + 1.9, FOCUS_TARGET[1] - 0.4, FOCUS_TARGET[2] + 2.6]}
            color={accent}
            intensity={5}
            distance={9}
            decay={2}
          />
        </>
      )}
    </>
  )
}
