import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useAnatomyStore } from '../../store/anatomyStore'
import { clamp } from '../../utils/animations'
import { modelRuntime, type PreparedBody } from '../../utils/modelRegistry'

interface BaseTransform {
  position: THREE.Vector3
  scale: THREE.Vector3
}

/** Smooth wave that rises from 0 to 1 and back once per phase cycle. */
function pumpWave(phase: number): number {
  const c = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2)
  return c * c * (3 - 2 * c)
}

const VITAL_ORGANS = ['heart', 'lungs'] as const

/**
 * Gentle pumping in the full-body view. The heart meshes squeeze slightly
 * about their centre and the lungs expand and rise a little with each breath.
 * Both follow the same simulator values as the focus stage (heart rate,
 * breathing rate and tidal volume). The motion is illustrative only.
 */
export function VitalStructures() {
  const baseBodyRef = useRef<PreparedBody | null>(null)
  const basesRef = useRef(new Map<THREE.Mesh, BaseTransform>())
  const phaseRef = useRef({ heart: 0, breath: 0.2 })
  const scratchCenter = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, rawDelta) => {
    const body = modelRuntime.body
    if (!body) return

    if (baseBodyRef.current !== body) {
      baseBodyRef.current = body
      const bases = new Map<THREE.Mesh, BaseTransform>()
      for (const organId of VITAL_ORGANS) {
        for (const mesh of body.organMeshes[organId] ?? []) {
          bases.set(mesh, { position: mesh.position.clone(), scale: mesh.scale.clone() })
        }
      }
      basesRef.current = bases
      phaseRef.current = { heart: 0, breath: 0.2 }
    }

    const bases = basesRef.current
    const state = useAnatomyStore.getState()
    const overview = state.mode === 'overview'
    const delta = overview ? Math.min(rawDelta, 0.05) : 0
    const heartRate = state.organParams.heart?.heartRate ?? 72
    const respiratoryRate = state.organParams.lungs?.respiratoryRate ?? 14
    const tidalVolume = state.organParams.lungs?.tidalVolume ?? 500

    phaseRef.current.heart = (phaseRef.current.heart + (delta * heartRate) / 60) % 1
    phaseRef.current.breath = (phaseRef.current.breath + (delta * respiratoryRate) / 60) % 1

    // Scale one organ's meshes uniformly about the organ centre, then nudge along Y.
    const applyPulse = (organId: (typeof VITAL_ORGANS)[number], factor: number, lift: number) => {
      const center = body.snapshots[organId]?.center
      if (!center) return
      scratchCenter.copy(center)
      for (const mesh of body.organMeshes[organId] ?? []) {
        const base = bases.get(mesh)
        if (!base) continue
        mesh.scale.copy(base.scale).multiplyScalar(factor)
        mesh.position.set(
          base.position.x + (scratchCenter.x - base.position.x) * (1 - factor),
          base.position.y + (scratchCenter.y - base.position.y) * (1 - factor) + lift,
          base.position.z + (scratchCenter.z - base.position.z) * (1 - factor),
        )
      }
    }

    const squeeze = pumpWave(phaseRef.current.heart)
    applyPulse('heart', 1 - squeeze * 0.034, 0)

    const breath = pumpWave(phaseRef.current.breath)
    const depth = 0.55 + clamp((tidalVolume - 300) / 700, 0, 1) * 0.7
    applyPulse('lungs', 1 + breath * depth * 0.03, breath * depth * 0.007)
  })

  return null
}
