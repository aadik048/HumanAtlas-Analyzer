import type { ReactNode } from 'react'

interface AnatomicalLayerProps {
  /** Logical scene layer: the full-body shell or the selectable organ meshes. */
  layer: 'body' | 'organs'
  children: ReactNode
}

/**
 * Lightweight scene-graph wrapper that names each anatomical layer group.
 * LayerController drives opacity and visibility on the meshes themselves; this
 * component keeps the scene tree readable in React DevTools and Three.js
 * inspectors without adding draw calls or per-frame work.
 */
export function AnatomicalLayer({ layer, children }: AnatomicalLayerProps) {
  return (
    <group name={`atlas-layer:${layer}`} userData={{ atlasLayer: layer }}>
      {children}
    </group>
  )
}
