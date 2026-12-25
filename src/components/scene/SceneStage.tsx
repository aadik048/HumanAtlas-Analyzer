import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { FOCUS_TARGET } from '../../data/anatomy'
import { ORGAN_BY_ID } from '../../data/organs'
import { useAnatomyStore } from '../../store/anatomyStore'
import { createFocusHaloTexture, createStageTexture } from '../../utils/geometry'

const haloDirection = new THREE.Vector3()

/**
 * Scientific stage dressing:
 * - A thin gantry ring on the floor under the full body (overview only).
 * - A soft accent halo behind the isolated organ (focus / transitions).
 * - A selective shadow catcher used only on High quality in focus mode.
 */
export function SceneStage() {
  const mode = useAnatomyStore((state) => state.mode)
  const selectedOrganId = useAnatomyStore((state) => state.selectedOrganId)
  const quality = useAnatomyStore((state) => state.quality)
  const floorVisible = mode === 'overview'
  const focusMode = mode !== 'overview'

  const stageTexture = useMemo(() => createStageTexture(), [])
  const haloTexture = useMemo(() => createFocusHaloTexture(), [])
  const haloRef = useRef<THREE.Sprite>(null)

  useEffect(() => {
    return () => {
      stageTexture.dispose()
      haloTexture.dispose()
    }
  }, [stageTexture, haloTexture])

  useFrame(({ camera }) => {
    const halo = haloRef.current
    if (!halo || !focusMode) return
    // Keep the halo behind the organ as the learner orbits around it.
    camera.getWorldDirection(haloDirection)
    halo.position.set(FOCUS_TARGET[0], FOCUS_TARGET[1], FOCUS_TARGET[2]).addScaledVector(haloDirection, -2.1)
  })

  const accent = selectedOrganId ? ORGAN_BY_ID[selectedOrganId].accentColor : '#7ea6e8'

  return (
    <>
      {floorVisible && (
        <mesh rotation-x={-Math.PI / 2} position={[0, 0.003, 0]} renderOrder={-2}>
          <planeGeometry args={[2.9, 2.9]} />
          <meshBasicMaterial
            map={stageTexture}
            transparent
            opacity={0.92}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}

      {focusMode && (
        <>
          <sprite ref={haloRef} scale={[5.4, 5.4, 1]} renderOrder={-1}>
            <spriteMaterial
              map={haloTexture}
              color={accent}
              transparent
              opacity={0.17}
              depthWrite={false}
              depthTest
              blending={THREE.AdditiveBlending}
              toneMapped={false}
            />
          </sprite>
          {quality === 'high' && (
            <mesh rotation-x={-Math.PI / 2} position={[FOCUS_TARGET[0], -0.33, FOCUS_TARGET[2]]} receiveShadow>
              <planeGeometry args={[7, 7]} />
              <shadowMaterial transparent opacity={0.3} color="#02040a" />
            </mesh>
          )}
        </>
      )}
    </>
  )
}
