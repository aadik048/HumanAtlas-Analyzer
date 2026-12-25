import { useEffect, useMemo } from 'react'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { ORGAN_BY_ID } from '../../data/organs'
import type { BodySex } from '../../types/anatomy'
import { useAnatomyStore } from '../../store/anatomyStore'
import { logEvent } from '../../utils/logger'
import { disposeMaterialRegistry } from '../../utils/materials'
import { modelRuntime, prepareBodyModel } from '../../utils/modelRegistry'
import { AnatomicalLayer } from './AnatomicalLayer'
import { OrganMesh } from './OrganMesh'

interface HumanBodyProps {
  gltf: GLTF
  sex: BodySex
}

/**
 * Renders the loaded full-body GLB plus selectable organ meshes. All model
 * preparation happens once in useMemo: materials, vertex-colour mottling,
 * detached selectable organs and world-space organ bounding snapshots.
 */
export function HumanBody({ gltf, sex }: HumanBodyProps) {
  const prepared = useMemo(() => {
    const runtime = prepareBodyModel(gltf.scene, sex)
    modelRuntime.body = runtime
    return runtime
  }, [gltf, sex])

  useEffect(() => {
    useAnatomyStore.getState().setModelsLoaded(prepared.meshCount)
    logEvent('body.mounted', {
      meshCount: prepared.meshCount,
      selectable: prepared.selectableMeshes.length,
      missing: prepared.missingMeshes,
    })
  }, [prepared])

  const selectable = useMemo(
    () =>
      prepared.selectableMeshes.flatMap(({ mesh, organId }) => {
        const organ = ORGAN_BY_ID[organId]
        return organ ? [{ mesh, organ }] : []
      }),
    [prepared],
  )

  // Geometry disposal only happens when the scene that owns the body unmounts.
  useEffect(() => {
    return () => {
      if (modelRuntime.body === prepared) {
        modelRuntime.body = null
      }
      for (const item of selectable) {
        item.mesh.geometry?.dispose()
      }
      prepared.bodyRoot.traverse((object) => {
        const mesh = object as { isMesh?: boolean; geometry?: { dispose: () => void } }
        if (mesh.isMesh) mesh.geometry?.dispose()
      })
      disposeMaterialRegistry(prepared.materials)
    }
  }, [prepared, selectable])

  return (
    <>
      <AnatomicalLayer layer="body">
        <primitive object={prepared.bodyRoot} />
      </AnatomicalLayer>
      <AnatomicalLayer layer="organs">
        {selectable.map(({ mesh, organ }) => (
          <OrganMesh key={mesh.uuid} mesh={mesh} organ={organ} />
        ))}
      </AnatomicalLayer>
    </>
  )
}
