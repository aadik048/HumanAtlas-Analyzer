import { useCallback, useEffect, useRef } from 'react'
import type * as THREE from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import { ORGAN_INTERACTION_ZOOM } from '../../data/anatomy'
import type { OrganDefinition } from '../../types/anatomy'
import { useAnatomyStore } from '../../store/anatomyStore'
import { organMaterialKey } from '../../utils/materials'
import { modelRuntime } from '../../utils/modelRegistry'
import { prefetchOrganDetail } from '../../utils/organDetailLoader'

interface OrganMeshProps {
  mesh: THREE.Mesh
  organ: OrganDefinition
}

function resetCursor(): void {
  if (typeof document !== 'undefined') document.body.style.cursor = ''
}

/**
 * A selectable organ mesh rendered inside R3F so it receives native pointer
 * events. Highlighting itself is driven in LayerController's single frame loop.
 */
export function OrganMesh({ mesh, organ }: OrganMeshProps) {
  const hoveringRef = useRef(false)

  const canInteract = useCallback((): boolean => {
    const state = useAnatomyStore.getState()
    if (state.mode !== 'overview') return false
    if (state.zoomLevel < ORGAN_INTERACTION_ZOOM) return false
    return true
  }, [])

  const handlePointerOver = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      if (!canInteract()) return
      if (event.pointerType === 'touch') return
      event.stopPropagation()
      hoveringRef.current = true
      useAnatomyStore.getState().setHoveredOrgan(organ.id)
      document.body.style.cursor = 'pointer'
      prefetchOrganDetail(organ.id, useAnatomyStore.getState().bodySex)
    },
    [canInteract, organ.id],
  )

  const handlePointerMove = useCallback(() => {
    if (!hoveringRef.current || !canInteract()) return
    if (useAnatomyStore.getState().hoveredOrganId !== organ.id) {
      useAnatomyStore.getState().setHoveredOrgan(organ.id)
    }
  }, [canInteract, organ.id])

  const handlePointerOut = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      event.stopPropagation()
      if (!hoveringRef.current) return
      hoveringRef.current = false
      if (useAnatomyStore.getState().hoveredOrganId === organ.id) {
        useAnatomyStore.getState().setHoveredOrgan(null)
      }
      resetCursor()
    },
    [organ.id],
  )

  const handleClick = useCallback(
    (event: ThreeEvent<MouseEvent>) => {
      event.stopPropagation()
      // Ignore clicks that were actually orbit drags.
      if (event.delta > 4) return
      if (!canInteract()) return
      hoveringRef.current = false
      resetCursor()
      useAnatomyStore.getState().selectOrgan(organ.id)
    },
    [canInteract, organ.id],
  )

  useEffect(() => {
    const material = modelRuntime.body?.materials.get(organMaterialKey(organ.id))
    return () => {
      if (hoveringRef.current) {
        hoveringRef.current = false
        resetCursor()
        if (useAnatomyStore.getState().hoveredOrganId === organ.id) {
          useAnatomyStore.getState().setHoveredOrgan(null)
        }
      }
      if (material) material.emissiveIntensity = 0
    }
  }, [organ.id])

  return (
    <primitive
      object={mesh}
      onPointerOver={handlePointerOver}
      onPointerMove={handlePointerMove}
      onPointerOut={handlePointerOut}
      onClick={handleClick}
    />
  )
}
