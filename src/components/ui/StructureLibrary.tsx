import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronRight, Library, Search, X } from 'lucide-react'
import {
  BODY_SEX_LABEL,
  getOrgansForSex,
  ORGAN_BY_ID,
  SYSTEM_ORDER,
} from '../../data/organs'
import { SYSTEM_META } from '../../data/structureHelpers'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { OrganDefinition, SystemId } from '../../types/anatomy'
import { organHasModel } from '../../utils/organAvailability'
import { cn } from '../../utils/cn'
import { getOrganIcon } from './organIcons'

interface StructureLibraryProps {
  open: boolean
  onClose: () => void
}

type SystemFilter = 'all' | SystemId

function matchesQuery(organ: OrganDefinition, tokens: string[]): boolean {
  if (tokens.length === 0) return true
  const haystack = [
    organ.name,
    organ.shortName ?? '',
    ...(organ.aliases ?? []),
    organ.systemLabel,
    organ.tagline,
    organ.description,
  ]
    .join(' ')
    .toLowerCase()
  return tokens.every((token) => haystack.includes(token))
}

/**
 * Searchable library of every structure available for the active body.
 * Selecting an entry closes the library and opens its focus view: a 3D model
 * when one exists, or a detailed stage note with sourced facts and AI chat.
 */
export function StructureLibrary({ open, onClose }: StructureLibraryProps) {
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const focusOrganInPlace = useAnatomyStore((state) => state.focusOrganInPlace)
  const [query, setQuery] = useState('')
  const [system, setSystem] = useState<SystemFilter>('all')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setSystem('all')
    const timer = window.setTimeout(() => inputRef.current?.focus(), 80)
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKey, true)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKey, true)
    }
  }, [open, onClose])

  const entries = useMemo(() => getOrgansForSex(bodySex), [bodySex])

  const systemCounts = useMemo(() => {
    const counts: Partial<Record<SystemId, number>> = {}
    for (const organ of entries) counts[organ.system] = (counts[organ.system] ?? 0) + 1
    return counts
  }, [entries])

  const filtered = useMemo(() => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean)
    const list = entries.filter((organ) => (system === 'all' || organ.system === system) && matchesQuery(organ, tokens))
    if (system !== 'all') return list
    return [...list].sort((a, b) => SYSTEM_ORDER.indexOf(a.system) - SYSTEM_ORDER.indexOf(b.system))
  }, [entries, query, system])

  if (!open) return null

  const handleSelect = (organId: string) => {
    if (!ORGAN_BY_ID[organId]) return
    onClose()
    focusOrganInPlace(organId)
  }

  return (
    <div
      className="modal-backdrop modal-backdrop--library"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-card library-card" role="dialog" aria-modal="true" aria-labelledby="library-title">
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close structure library">
          <X size={17} />
        </button>

        <header className="library-head">
          <div className="library-head__badge" aria-hidden="true">
            <Library size={18} />
          </div>
          <div>
            <div className="eyebrow eyebrow--tight">Structure library · {BODY_SEX_LABEL[bodySex]} body</div>
            <h2 id="library-title" className="library-title">
              Explore all structures
            </h2>
          </div>
        </header>

        <p className="library-lead">
          {entries.length} structures are available for the {bodySex} body. Choose any entry to isolate its 3D model,
          or open detailed notes and a dedicated guide when no separate mesh exists.
        </p>

        <div className="library-search">
          <Search size={15} aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search organs, bones, glands, tissues…"
            aria-label="Search structures"
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button type="button" className="library-search__clear" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={13} />
            </button>
          )}
        </div>

        <div className="library-filters" role="group" aria-label="Filter structures by system">
          <button
            type="button"
            className={cn('library-filter', system === 'all' && 'is-active')}
            aria-pressed={system === 'all'}
            onClick={() => setSystem('all')}
          >
            All <span>{entries.length}</span>
          </button>
          {SYSTEM_ORDER.filter((id) => (systemCounts[id] ?? 0) > 0).map((id) => {
            const meta = SYSTEM_META[id]
            const count = systemCounts[id] ?? 0
            return (
              <button
                key={id}
                type="button"
                className={cn('library-filter', system === id && 'is-active')}
                aria-pressed={system === id}
                style={{ '--accent': meta.accent } as React.CSSProperties}
                onClick={() => setSystem(id)}
              >
                <span className="library-filter__dot" aria-hidden="true" />
                {meta.label} <span>{count}</span>
              </button>
            )
          })}
        </div>

        <div className="library-results__meta" aria-live="polite">
          Showing <strong>{filtered.length}</strong> of {entries.length} structures
          {query ? ` for “${query.trim()}”` : ''}
        </div>

        <div className="library-grid" role="list">
          {filtered.map((organ) => {
            const has3D = organHasModel(organ.id, bodySex)
            const Icon = getOrganIcon(organ.id)
            return (
              <button
                key={organ.id}
                type="button"
                role="listitem"
                className="library-item"
                style={{ '--accent': organ.accentColor } as React.CSSProperties}
                onClick={() => handleSelect(organ.id)}
              >
                <span className="library-item__icon" aria-hidden="true">
                  <Icon size={17} />
                </span>
                <span className="library-item__text">
                  <span className="library-item__name">{organ.name}</span>
                  <span className="library-item__tagline">{organ.tagline}</span>
                  <span className="library-item__meta">
                    <span className="library-item__system">{organ.systemLabel}</span>
                    {organ.sex !== 'all' && (
                      <span className={cn('library-badge', `library-badge--${organ.sex}`)}>
                        {organ.sex === 'male' ? 'Male only' : 'Female only'}
                      </span>
                    )}
                    <span className={cn('library-badge', has3D ? 'library-badge--3d' : 'library-badge--info')}>
                      {has3D ? '3D model' : 'Detailed notes'}
                    </span>
                  </span>
                </span>
                <ChevronRight size={15} className="library-item__arrow" aria-hidden="true" />
              </button>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <div className="library-empty">
            <p>No structures match your search.</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                setQuery('')
                setSystem('all')
              }}
            >
              Clear search and filters
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

