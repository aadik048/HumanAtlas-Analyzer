import { useEffect, useMemo, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { ORGAN_INTERACTION_ZOOM } from '../../data/anatomy'
import { getFeaturedOrgans, getOrgansForSex, ORGAN_BY_ID } from '../../data/organs'
import {
  getSubregionsForSex,
  sectionRevealZoom,
  sectionTierMinZoom,
  SUBREGIONS,
  SUBREGION_MARKER_EXCLUDED,
} from '../../data/subregions'
import type { OrganId } from '../../types/anatomy'
import { useAnatomyStore } from '../../store/anatomyStore'
import { modelRuntime, type OrganSnapshot } from '../../utils/modelRegistry'
import { prefetchOrganDetail } from '../../utils/organDetailLoader'

interface MarkerLayout {
  /** Preferred label side relative to the anchor. */
  side: 'left' | 'right'
  /** Zoom level at which a secondary marker starts to appear. */
  minZoom?: number
  /** Offset from the structure's runtime bounding-sphere centre (metres). */
  dx?: number
  dy?: number
  dz?: number
}

type MarkerSide = 'left' | 'right'

interface MarkerItem {
  key: string
  kind: 'organ' | 'section'
  organId: OrganId
  sectionId?: string
  /** Display name: organ short name or section name. */
  name: string
  /** Small uppercase line under the name (organ markers only). */
  systemLabel?: string
  accent: string
  preferredSide: MarkerSide
  position: [number, number, number]
  /** Zoom at which the marker starts to appear (unless it is selected). */
  minZoom: number
  /** Zoom at which an organ marker hands over to its section markers. */
  hideFromZoom?: number
}

interface Placement {
  key: string
  side: MarkerSide
  sx: number
  sy: number
  visible: boolean
  fit: boolean
}

/**
 * World-space label anchors, defined as offsets from each structure's runtime
 * snapshot so the same layout works on the shorter female body and the male
 * body. Featured structures show from the organ layer onward (zoom 0.58).
 * Smaller structures join progressively as the learner zooms in further.
 *
 * Organs with named sections hand their pill over to section markers once the
 * learner zooms close enough; the section data lives in src/data/subregions.ts.
 */
const MARKER_LAYOUT: Partial<Record<OrganId, MarkerLayout>> = {
  // Primary structures, shown as soon as the organs layer is visible.
  heart: { side: 'left', dx: -0.005, dy: 0.008 },
  lungs: { side: 'right', dx: 0.075, dy: 0.055 },
  brain: { side: 'right', dy: 0.02 },
  liver: { side: 'left', dx: -0.045, dy: 0.005 },
  stomach: { side: 'right', dx: 0.04 },
  kidneys: { side: 'left', dx: -0.06, dy: -0.005 },
  prostate: { side: 'right', dx: 0.015 },
  genitals: { side: 'left', dy: -0.005 },
  uterus: { side: 'left' },
  ovaries: { side: 'right', dx: 0.05, dy: 0.01 },

  // Secondary structures revealed as the camera moves closer.
  large_intestine: { side: 'left', dx: -0.07, dy: 0.02, minZoom: 1.15 },
  esophagus: { side: 'left', dx: -0.02, dy: 0.035, minZoom: 1.2 },
  gallbladder: { side: 'left', dx: -0.018, minZoom: 1.2 },
  pancreas: { side: 'left', dy: -0.005, minZoom: 1.2 },
  spleen: { side: 'right', dx: 0.01, minZoom: 1.2 },
  trachea: { side: 'right', dx: 0.014, dy: 0.026, minZoom: 1.25 },
  small_intestine: { side: 'right', dx: 0.05, dy: -0.01, minZoom: 1.3 },
  adrenal_glands: { side: 'right', dx: 0.052, dy: 0.008, minZoom: 1.3 },
  bladder: { side: 'right', dx: 0.012, dy: -0.012, minZoom: 1.35 },
  ureters: { side: 'right', dx: 0.048, dy: -0.035, minZoom: 1.35 },
  thymus: { side: 'left', dx: -0.015, dy: 0.01, minZoom: 1.35 },
  fallopian_tubes: { side: 'left', dx: -0.055, dy: 0.018, minZoom: 1.35 },
  appendix: { side: 'left', dx: -0.025, dy: -0.01, minZoom: 1.45 },
  bronchi: { side: 'right', dx: 0.024, dy: 0.002, minZoom: 1.45 },
  vagina: { side: 'left', dx: -0.015, dy: -0.012, minZoom: 1.45 },
  mammary_glands: { side: 'left', dx: -0.055, dy: 0.012, minZoom: 1.6 },

  // Head and neck structures for deep zoom.
  eyes: { side: 'right', dx: 0.028, minZoom: 1.9 },
  tongue: { side: 'right', dx: 0.012, dy: -0.004, minZoom: 1.9 },
  pharynx: { side: 'left', dy: 0.006, minZoom: 1.9 },
  larynx: { side: 'right', dx: 0.01, minZoom: 1.9 },
  salivary_glands: { side: 'left', dx: -0.025, dy: -0.004, minZoom: 1.9 },
  pituitary_gland: { side: 'right', dx: 0.012, dy: 0.004, minZoom: 2.2 },
}

function anchorFor(snapshot: OrganSnapshot, layout: MarkerLayout): [number, number, number] {
  // Nudge the dot slightly toward the viewer so it never sits under the surface.
  const zOffset = Math.max(0.012, Math.min(0.05, snapshot.radius * 0.22))
  return [
    snapshot.center.x + (layout.dx ?? 0),
    snapshot.center.y + (layout.dy ?? 0),
    snapshot.center.z + (layout.dz ?? 0) + zOffset,
  ]
}

function sectionAnchorFor(
  snapshot: OrganSnapshot,
  anchor: [number, number, number],
): [number, number, number] {
  const radius = snapshot.radius
  const zBias = Math.max(0.003, Math.min(0.02, radius * 0.06))
  return [
    snapshot.center.x + anchor[0] * radius,
    snapshot.center.y + anchor[1] * radius,
    snapshot.center.z + anchor[2] * radius + zBias,
  ]
}

/**
 * Clickable hotspots for the active body: organ pills plus, once the camera is
 * close enough, glowing section markers for every organ that has named parts.
 * All labels live in one DOM overlay layer (.marker-layer) with a small React
 * root of its own, because the 3D canvas cannot host HTML elements directly.
 * Every frame this module projects anchors to the screen, hides markers that
 * are off-screen, below their reveal zoom or seen from behind, keeps labels
 * out of the panels and spreads labels apart on each side so a dense deep-zoom
 * view stays readable without any React re-renders.
 */
export function OrganMarkers() {
  const mode = useAnatomyStore((state) => state.mode)
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const selectedOrganId = useAnatomyStore((state) => state.selectedOrganId)
  const modelsLoaded = useAnatomyStore((state) => state.modelsLoaded)

  const snapshots = modelRuntime.body?.snapshots
  const hasSnapshot = Boolean(snapshots && Object.keys(snapshots).length > 0)

  const items = useMemo<MarkerItem[]>(() => {
    if (!snapshots) return []
    const featured = new Set(getFeaturedOrgans(bodySex).map((organ) => organ.id))
    const list: MarkerItem[] = []
    for (const organ of getOrgansForSex(bodySex)) {
      const snapshot = snapshots[organ.id]
      if (!snapshot) continue

      const sections = getSubregionsForSex(organ.id, bodySex)
      const showsSections = sections.length > 0 && !SUBREGION_MARKER_EXCLUDED.includes(organ.id)
      const revealZoom = showsSections ? sectionRevealZoom(snapshot.radius) : undefined

      const layout = MARKER_LAYOUT[organ.id]
      if (layout) {
        const minZoom = featured.has(organ.id) ? ORGAN_INTERACTION_ZOOM : layout.minZoom ?? 1.2
        list.push({
          key: `organ:${organ.id}`,
          kind: 'organ',
          organId: organ.id,
          name: organ.shortName ?? organ.name,
          systemLabel: organ.systemLabel,
          accent: organ.accentColor,
          preferredSide: layout.side,
          position: anchorFor(snapshot, layout),
          minZoom,
          hideFromZoom: revealZoom,
        })
      }

      if (showsSections && revealZoom !== undefined && SUBREGIONS[organ.id]) {
        for (const section of sections) {
          list.push({
            key: `section:${organ.id}:${section.id}`,
            kind: 'section',
            organId: organ.id,
            sectionId: section.id,
            name: section.name,
            accent: organ.accentColor,
            preferredSide: section.side,
            position: sectionAnchorFor(snapshot, section.anchor),
            minZoom: sectionTierMinZoom(snapshot.radius, section.tier),
          })
        }
      }
    }
    return list
  }, [snapshots, bodySex, modelsLoaded])

  if (mode !== 'overview' || !hasSnapshot || items.length === 0) return null

  // Remount when the body or the selected organ changes so the overlay root
  // starts with fresh DOM nodes and cached measurements.
  return <MarkerField key={`${bodySex}:${selectedOrganId ?? 'none'}`} items={items} />
}

/** DOM overlay rendered in its own React root inside .marker-layer. */
function MarkerOverlay({ items }: { items: MarkerItem[] }) {
  const hoveredOrganId = useAnatomyStore((state) => state.hoveredOrganId)
  const selectedSection = useAnatomyStore((state) => state.selectedSection)

  return (
    <>
      {items.map((item) => {
        const isOrgan = item.kind === 'organ'
        const isSelected =
          !isOrgan &&
          Boolean(selectedSection) &&
          selectedSection?.organId === item.organId &&
          selectedSection?.sectionId === item.sectionId
        const hovered = isOrgan && hoveredOrganId === item.organId
        const handleEnter = () => {
          if (isOrgan) useAnatomyStore.getState().setHoveredOrgan(item.organId)
          prefetchOrganDetail(item.organId, useAnatomyStore.getState().bodySex)
        }
        const handleLeave = () => {
          if (isOrgan && useAnatomyStore.getState().hoveredOrganId === item.organId) {
            useAnatomyStore.getState().setHoveredOrgan(null)
          }
        }
        const handleClick = () => {
          const store = useAnatomyStore.getState()
          if (isOrgan) {
            store.setHoveredOrgan(null)
            store.selectOrgan(item.organId)
          } else if (item.sectionId) {
            store.setHoveredOrgan(null)
            if (isSelected) store.clearSection()
            else store.selectSection(item.organId, item.sectionId)
          }
        }
        return (
          <div
            key={item.key}
            className="marker-anchor"
            data-key={item.key}
            data-kind={item.kind}
            data-initial-side={item.preferredSide}
            style={{ '--marker-accent': item.accent } as React.CSSProperties}
          >
            <div
              className={`organ-marker ${isOrgan ? '' : 'organ-marker--subregion'} ${
                item.preferredSide === 'left' ? 'organ-marker--left' : 'organ-marker--right'
              } ${hovered ? 'is-hovered' : ''} ${isSelected ? 'is-selected' : ''}`}
            >
              <button
                type="button"
                className="organ-marker__button"
                aria-label={
                  isOrgan
                    ? `Explore the ${item.name.toLowerCase()}`
                    : `${item.name}, section of ${getOrganName(item.organId).toLowerCase()}`
                }
                aria-pressed={isOrgan ? undefined : isSelected}
                onPointerEnter={handleEnter}
                onPointerLeave={handleLeave}
                onFocus={handleEnter}
                onBlur={handleLeave}
                onClick={handleClick}
              >
                <span className="organ-marker__dot" aria-hidden="true" />
                <span className="organ-marker__label">
                  <span className="organ-marker__name">{item.name}</span>
                  {item.systemLabel && <span className="organ-marker__system">{item.systemLabel}</span>}
                </span>
              </button>
            </div>
          </div>
        )
      })}
    </>
  )
}

interface MarkerFieldProps {
  items: MarkerItem[]
}

function MarkerField({ items }: MarkerFieldProps) {
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const layerRef = useRef<HTMLDivElement | null>(null)
  const rootRef = useRef<ReturnType<typeof createRoot> | null>(null)
  const elementsRef = useRef(new Map<string, HTMLElement>())
  const lastRef = useRef(new Map<string, { visible: boolean; lift: number; side: MarkerSide; x: number; y: number }>())
  const widthsRef = useRef(new Map<string, number>())
  const viewRef = useRef({ camera, size })
  viewRef.current = { camera, size }
  const itemsRef = useRef(items)
  itemsRef.current = items

  // One overlay layer and one React root for every marker of this body.
  useEffect(() => {
    const layer = document.createElement('div')
    layer.className = 'marker-layer'
    layer.setAttribute('aria-label', 'Structure labels')
    const host = document.querySelector('.atlas-app') ?? document.body
    host.appendChild(layer)
    layerRef.current = layer
    const root = createRoot(layer)
    rootRef.current = root
    // Labels sit on top of the 3D canvas. A wheel over a label would go to the
    // label button and never reach OrbitControls on the canvas, so zoom would
    // stall until the pointer moved off the label. Pass those wheel events on.
    const forwardWheel = (event: WheelEvent) => {
      const canvas = host.querySelector<HTMLCanvasElement>('.scene-canvas canvas')
      if (!canvas) return
      event.preventDefault()
      canvas.dispatchEvent(
        new WheelEvent('wheel', {
          bubbles: true,
          cancelable: true,
          deltaX: event.deltaX,
          deltaY: event.deltaY,
          deltaZ: event.deltaZ,
          deltaMode: event.deltaMode,
          clientX: event.clientX,
          clientY: event.clientY,
          screenX: event.screenX,
          screenY: event.screenY,
          ctrlKey: event.ctrlKey,
          shiftKey: event.shiftKey,
          altKey: event.altKey,
          metaKey: event.metaKey,
        }),
      )
    }
    layer.addEventListener('wheel', forwardWheel, { passive: false })
    return () => {
      layer.removeEventListener('wheel', forwardWheel)
      layerRef.current = null
      rootRef.current = null
      elementsRef.current.clear()
      lastRef.current.clear()
      widthsRef.current.clear()
      // Defer unmount so React never unmounts a root synchronously during commit.
      queueMicrotask(() => {
        root.unmount()
        layer.remove()
      })
    }
  }, [])

  useEffect(() => {
    rootRef.current?.render(<MarkerOverlay items={items} />)
  }, [items])

  const vectors = useMemo(() => {
    const map = new Map<string, THREE.Vector3>()
    for (const item of items) map.set(item.key, new THREE.Vector3(...item.position))
    return map
  }, [items])
  const scratch = useMemo(() => new THREE.Vector3(), [])

  useFrame(() => {
    const layer = layerRef.current
    if (!layer) return
    const { camera: cam, size: viewSize } = viewRef.current
    const width = viewSize.width
    const height = viewSize.height
    const state = useAnatomyStore.getState()
    const zoom = state.zoomLevel
    const selected = state.selectedSection

    // Map keys to DOM nodes; rebuilt only when React replaces or adds nodes.
    if (elementsRef.current.size !== itemsRef.current.length) {
      elementsRef.current = new Map()
      for (const element of layer.querySelectorAll<HTMLElement>('.marker-anchor')) {
        const key = element.dataset.key
        if (key) elementsRef.current.set(key, element)
      }
      lastRef.current.clear()
      widthsRef.current.clear()
    }

    // Usable screen area between the navigation, the side panels and the bottom controls.
    // Measured every frame because panels slide in and out during mode transitions.
    let left = 8
    let right = width - 10
    let top = 76
    let bottom = height - 100
    const nav = document.querySelector<HTMLElement>('.atlas-nav')
    if (nav) top = Math.max(top, nav.getBoundingClientRect().bottom + 8)
    const strip = document.querySelector<HTMLElement>('.layer-strip')
    if (strip) {
      const rect = strip.getBoundingClientRect()
      if (rect.height > 0) top = Math.max(top, rect.bottom + 8)
    }
    const panel = document.querySelector<HTMLElement>('.overview-panel')
    if (panel && width >= 1024) {
      const rect = panel.getBoundingClientRect()
      if (rect.width > 0) left = Math.max(left, rect.right + 12)
    }
    const bar = document.querySelector<HTMLElement>('.mobile-organ-bar')
    if (bar && width < 1024) {
      const rect = bar.getBoundingClientRect()
      if (rect.height > 0) bottom = Math.min(bottom, rect.top - 10)
    }
    // Keep labels clear of the open section card (right side on desktop, bottom on compact screens).
    const card = document.querySelector<HTMLElement>('.section-card')
    if (card) {
      const rect = card.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        if (width >= 1024) right = Math.min(right, rect.left - 12)
        else bottom = Math.min(bottom, rect.top - 10)
      }
    }
    const safe = { left, right, top, bottom }
    const fromFront = cam.position.z > 0.08
    const elements = elementsRef.current

    const placements: Placement[] = []
    for (const item of itemsRef.current) {
      const element = elements.get(item.key)
      const anchor = vectors.get(item.key)
      if (!element || !anchor) continue
      const isSelected =
        item.kind === 'section' &&
        Boolean(selected) &&
        selected?.organId === item.organId &&
        selected?.sectionId === item.sectionId
      let activeByZoom = zoom + 0.0005 >= item.minZoom
      if (item.kind === 'organ' && item.hideFromZoom !== undefined && zoom + 0.0005 >= item.hideFromZoom) {
        activeByZoom = false
      }
      if (!activeByZoom && !isSelected) {
        placements.push({ key: item.key, side: item.preferredSide, sx: 0, sy: 0, visible: false, fit: false })
        continue
      }
      scratch.copy(anchor).project(cam)
      const sx = (scratch.x * 0.5 + 0.5) * width
      const sy = (-scratch.y * 0.5 + 0.5) * height
      const inView =
        fromFront &&
        scratch.z > -1 &&
        scratch.z < 1 &&
        Math.abs(scratch.x) < 0.94 &&
        Math.abs(scratch.y) < 0.9
      if (!inView) {
        placements.push({ key: item.key, side: item.preferredSide, sx, sy, visible: false, fit: false })
        continue
      }
      let pillWidth = widthsRef.current.get(item.key)
      if (pillWidth === undefined) {
        const pill = element.firstElementChild as HTMLElement | null
        pillWidth = pill?.offsetWidth || (item.kind === 'section' ? 110 : 150)
        if (pill?.offsetWidth) widthsRef.current.set(item.key, pillWidth)
      }
      // A pill is placed wholly beside its anchor, so both of its edges must be usable.
      const fitsLeft = sx - 8 - pillWidth >= safe.left && sx - 8 <= safe.right
      const fitsRight = sx + 14 >= safe.left && sx + 14 + pillWidth <= safe.right
      let side = item.preferredSide
      if (side === 'left' && !fitsLeft) side = fitsRight ? 'right' : 'left'
      else if (side === 'right' && !fitsRight) side = fitsLeft ? 'left' : 'right'
      const fit = side === 'left' ? fitsLeft : fitsRight
      placements.push({ key: item.key, side, sx, sy, visible: true, fit })
    }

    // Spread labels vertically on each side so close structures stay readable.
    const lifts = new Map<string, number>()
    const band = Math.max(80, safe.bottom - safe.top)
    for (const side of ['left', 'right'] as const) {
      const group = placements
        .filter((entry) => entry.visible && entry.fit && entry.side === side)
        .sort((a, b) => a.sy - b.sy)
      if (group.length === 0) continue
      // Compress the gap a little if a very dense group would not fit vertically.
      const GAP = group.length > 1 ? Math.min(36, Math.max(24, band / group.length + 6)) : 36
      const targets: number[] = []
      let cursor = -Infinity
      for (const entry of group) {
        const next = Math.max(entry.sy, cursor + GAP)
        targets.push(next)
        cursor = next
      }
      const meanAnchor = group.reduce((sum, entry) => sum + entry.sy, 0) / group.length
      const meanTarget = targets.reduce((sum, value) => sum + value, 0) / targets.length
      const recenter = meanAnchor - meanTarget
      let stack = group.map((entry, index) => targets[index] + recenter - entry.sy)
      // Move the whole stack as one block so no pill leaves the usable band.
      // (Clamping each pill on its own would collapse the gaps near the edges.)
      const positions = group.map((entry, index) => entry.sy + stack[index])
      const stackTop = positions[0]
      const stackBottom = positions[positions.length - 1] + GAP - 2
      if (stackBottom - stackTop > band) {
        // Very dense side: squeeze the stack around the band centre so every
        // pill stays on screen instead of pushing labels past the bottom edge.
        const centre = (safe.top + safe.bottom) / 2
        const factor = band / (stackBottom - stackTop)
        for (let index = 0; index < positions.length; index += 1) {
          positions[index] = centre + (positions[index] - centre) * factor
        }
      }
      // Final guard: slide the whole stack so its first top and last bottom sit inside the band.
      let finalShift = 0
      const squeezedTop = positions[0]
      const squeezedBottom = positions[positions.length - 1] + GAP - 2
      if (squeezedBottom > safe.bottom) finalShift -= squeezedBottom - safe.bottom
      if (squeezedTop + finalShift < safe.top) finalShift += safe.top - (squeezedTop + finalShift)
      for (let index = 0; index < positions.length; index += 1) positions[index] += finalShift
      group.forEach((entry, index) => lifts.set(entry.key, Math.round(positions[index] - entry.sy)))
    }

    for (const entry of placements) {
      const element = elements.get(entry.key)
      if (!element) continue
      const visible = entry.visible && entry.fit
      const lift = visible ? lifts.get(entry.key) ?? 0 : 0
      const x = Math.round(entry.sx * 10) / 10
      const y = Math.round(entry.sy * 10) / 10
      const last = lastRef.current.get(entry.key)
      if (last && last.visible === visible && last.lift === lift && last.side === entry.side && last.x === x && last.y === y) {
        continue
      }
      lastRef.current.set(entry.key, { visible, lift, side: entry.side, x, y })
      element.dataset.side = entry.side
      element.style.transform = `translate3d(${x}px, ${y}px, 0)`
      element.style.setProperty('--marker-lift', `${lift}px`)
      element.style.opacity = visible ? '1' : '0'
      element.style.visibility = visible ? 'visible' : 'hidden'
    }
  })

  return null
}

export function getOrganName(organId: OrganId): string {
  return ORGAN_BY_ID[organId]?.name ?? organId
}
