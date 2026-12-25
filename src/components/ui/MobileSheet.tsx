import { useEffect, useState } from 'react'
import {
  ChevronDown,
  ChevronUp,
  MessageCircle,
  SlidersHorizontal,
  BookOpenText,
} from 'lucide-react'
import { ORGAN_BY_ID, computeDerivedMetrics, formatMetricValue } from '../../data/organs'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { OrganId } from '../../types/anatomy'
import { cn } from '../../utils/cn'
import { ChatPanel } from './ChatPanel'
import { OrganInfoPanel } from './OrganInfoPanel'
import { ParameterPanel } from './ParameterPanel'
import { getOrganIcon } from './organIcons'

interface MobileSheetProps {
  organId: OrganId
}

type SheetTab = 'info' | 'simulate' | 'ask'

const TABS: Array<{ id: SheetTab; label: string; icon: typeof BookOpenText }> = [
  { id: 'info', label: 'Overview', icon: BookOpenText },
  { id: 'simulate', label: 'Simulate', icon: SlidersHorizontal },
  { id: 'ask', label: 'Ask', icon: MessageCircle },
]

/**
 * Mobile/tablet focus interface. Collapsed, it shows the organ name and its
 * primary live metric. Expanded, it becomes a bottom sheet with Overview,
 * Simulate and Ask tabs. Opening the sheet tells the camera to shift the organ
 * upward so it stays visible above the panel.
 */
export function MobileSheet({ organId }: MobileSheetProps) {
  const organ = ORGAN_BY_ID[organId]
  const Icon = getOrganIcon(organId)
  const open = useAnatomyStore((state) => state.mobileSheetOpen)
  const setMobileSheetOpen = useAnatomyStore((state) => state.setMobileSheetOpen)
  const exitOrganFocus = useAnatomyStore((state) => state.exitOrganFocus)
  const params = useAnatomyStore((state) => state.organParams[organId])
  const [tab, setTab] = useState<SheetTab>('info')

  // Every organ focus starts with the sheet collapsed.
  useEffect(() => {
    setMobileSheetOpen(false)
    return () => setMobileSheetOpen(false)
  }, [organId, setMobileSheetOpen])

  const mergedParams = Object.fromEntries(organ.params.map((param) => [param.id, params?.[param.id] ?? param.defaultValue]))
  const primaryMetric = computeDerivedMetrics(organId, mergedParams)[0]

  return (
    <div
      className={cn('mobile-sheet', open && 'is-open')}
      style={{ '--accent': organ.accentColor } as React.CSSProperties}
      data-ui-panel
    >
      <div className="mobile-sheet__handle" aria-hidden="true" />

      {!open ? (
        <button
          type="button"
          className="mobile-sheet__collapsed"
          onClick={() => setMobileSheetOpen(true)}
          aria-expanded={false}
          aria-label={`Open ${organ.name} details, simulation and chat`}
        >
          <span className="mobile-sheet__icon" aria-hidden="true">
            <Icon size={18} />
          </span>
          <span className="mobile-sheet__summary">
            <span className="mobile-sheet__name">{organ.name}</span>
            <span className="mobile-sheet__metric mono">
              {primaryMetric
                ? `${primaryMetric.label}: ${formatMetricValue(primaryMetric.value, primaryMetric.decimals)} ${primaryMetric.unit}`
                : `${organ.systemLabel} · tap for details`}
            </span>
          </span>
          <span className="mobile-sheet__open">
            Details
            <ChevronUp size={15} />
          </span>
        </button>
      ) : (
        <>
          <div className="mobile-sheet__header">
            <div className="mobile-sheet__title">
              <span className="mobile-sheet__icon" aria-hidden="true">
                <Icon size={17} />
              </span>
              <div>
                <div className="mobile-sheet__name">{organ.name}</div>
                <div className="mobile-sheet__sub">{organ.systemLabel} system</div>
              </div>
            </div>
            <button
              type="button"
              className="mobile-sheet__close"
              onClick={() => setMobileSheetOpen(false)}
              aria-expanded={true}
              aria-label="Collapse organ details"
            >
              <ChevronDown size={18} />
            </button>
          </div>

          <div className="mobile-sheet__tabs" role="tablist" aria-label="Organ details">
            {TABS.map((item) => {
              const TabIcon = item.icon
              const active = tab === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`sheet-tab-${item.id}`}
                  aria-selected={active}
                  aria-controls={`sheet-pane-${item.id}`}
                  className={cn('mobile-sheet__tab', active && 'is-active')}
                  onClick={() => setTab(item.id)}
                >
                  <TabIcon size={14} />
                  {item.label}
                </button>
              )
            })}
          </div>

          <div className="mobile-sheet__body">
            <div
              id="sheet-pane-info"
              role="tabpanel"
              aria-labelledby="sheet-tab-info"
              className="sheet-pane"
              hidden={tab !== 'info'}
            >
              <OrganInfoPanel organId={organId} embedded onBack={exitOrganFocus} />
            </div>
            <div
              id="sheet-pane-simulate"
              role="tabpanel"
              aria-labelledby="sheet-tab-simulate"
              className="sheet-pane"
              hidden={tab !== 'simulate'}
            >
              <ParameterPanel organId={organId} embedded />
            </div>
            <div
              id="sheet-pane-ask"
              role="tabpanel"
              aria-labelledby="sheet-tab-ask"
              className="sheet-pane sheet-pane--chat"
              hidden={tab !== 'ask'}
            >
              <ChatPanel organId={organId} embedded />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
