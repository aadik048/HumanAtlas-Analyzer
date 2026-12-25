import { useEffect, useState } from 'react'
import { MousePointerClick } from 'lucide-react'
import { ORGAN_BY_ID } from '../../data/organs'
import { useAnatomyStore } from '../../store/anatomyStore'

/**
 * Cursor-following label for hovered organs (3D meshes and hotspot markers).
 * It never intercepts pointer events.
 */
export function OrganTooltip() {
  const hoveredOrganId = useAnatomyStore((state) => state.hoveredOrganId)
  const mode = useAnatomyStore((state) => state.mode)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      setPosition({ x: event.clientX, y: event.clientY })
      setVisible(true)
    }
    const handleLeave = () => setVisible(false)
    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerdown', handleLeave, { passive: true })
    window.addEventListener('blur', handleLeave)
    return () => {
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerdown', handleLeave)
      window.removeEventListener('blur', handleLeave)
    }
  }, [])

  if (!hoveredOrganId || mode !== 'overview' || !visible) return null
  const organ = ORGAN_BY_ID[hoveredOrganId]
  if (!organ) return null

  const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280
  const viewportHeight = typeof window !== 'undefined' ? window.innerHeight : 800
  const width = 196
  const height = 58
  const flipX = position.x + width + 22 > viewportWidth
  const flipY = position.y + height + 22 > viewportHeight
  const left = flipX ? position.x - width - 14 : position.x + 16
  const top = flipY ? position.y - height - 12 : position.y + 16

  return (
    <div
      className="organ-tooltip"
      role="tooltip"
      style={{
        left: Math.max(8, left),
        top: Math.max(8, top),
        '--accent': organ.accentColor,
      } as React.CSSProperties}
    >
      <div className="organ-tooltip__head">
        <span className="organ-tooltip__dot" />
        <span className="organ-tooltip__name">{organ.name}</span>
      </div>
      <div className="organ-tooltip__meta">
        <span>{organ.systemLabel}</span>
        <span className="organ-tooltip__action">
          <MousePointerClick size={11} />
          Click to inspect
        </span>
      </div>
    </div>
  )
}
