import { useMemo, useRef } from 'react'
import type * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { FOCUS_BASE_ROTATION } from '../../data/anatomy'
import {
  createOrganAnimationState,
  sampleOrganMotion,
} from '../../hooks/useOrganAnimation'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { OrganId } from '../../types/anatomy'

interface OrganAnimationProps {
  organId: OrganId
  motionRef: React.RefObject<THREE.Group>
  material: THREE.MeshPhysicalMaterial
}

/**
 * Drives procedural organ motion (heartbeat, breathing, shimmer, peristalsis)
 * from live Zustand parameters. No geometry, material or object is created in
 * the render loop.
 */
export function OrganAnimation({ organId, motionRef, material }: OrganAnimationProps) {
  const stateRef = useRef(useMemo(() => createOrganAnimationState(), []))
  const elapsedRef = useRef(0)
  const baseRotation = FOCUS_BASE_ROTATION[organId] ?? ([0, 0, 0] as [number, number, number])

  useFrame((_, rawDelta) => {
    const group = motionRef.current
    if (!group) return
    const delta = Math.min(rawDelta, 0.05)
    elapsedRef.current += delta
    const params = useAnatomyStore.getState().organParams[organId] ?? {}
    const motion = sampleOrganMotion(organId, params, elapsedRef.current, stateRef.current, delta)

    group.scale.set(motion.scale[0], motion.scale[1], motion.scale[2])
    group.rotation.set(
      baseRotation[0] + motion.rotation[0],
      baseRotation[1] + motion.rotation[1],
      baseRotation[2] + motion.rotation[2],
    )
    group.position.set(motion.offset[0], motion.offset[1], motion.offset[2])
    material.emissiveIntensity = motion.emissive
  })

  return null
}
