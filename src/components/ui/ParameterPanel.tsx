import { Info, RotateCcw } from 'lucide-react'
import {
  SIMULATION_DISCLAIMER,
  ORGAN_BY_ID,
  computeDerivedMetrics,
  formatMetricValue,
} from '../../data/organs'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { OrganId } from '../../types/anatomy'
import { cn } from '../../utils/cn'
import { organHasModel } from '../../utils/organAvailability'

interface ParameterPanelProps {
  organId: OrganId
  embedded?: boolean
}

/**
 * Biological simulation controls for one organ. Slider changes go straight to
 * the Zustand store, then drive both the derived calculations rendered here and
 * the procedural organ animation on the next frame.
 */
export function ParameterPanel({ organId, embedded = false }: ParameterPanelProps) {
  const organ = ORGAN_BY_ID[organId]
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const params = useAnatomyStore((state) => state.organParams[organId])
  const updateOrganParam = useAnatomyStore((state) => state.updateOrganParam)
  const resetOrganParams = useAnatomyStore((state) => state.resetOrganParams)

  if (organ.params.length === 0) {
    return (
      <section
        className={cn('param-panel', 'param-panel--static', !embedded && 'glass-panel')}
        style={{ '--accent': organ.accentColor } as React.CSSProperties}
        aria-label={`${organ.name} simulator note`}
      >
        <div className="param-panel__header">
          <div>
            <div className="eyebrow eyebrow--tight">
              <Info size={12} aria-hidden="true" />
              Structure notes
            </div>
            <h2 className="param-panel__title">No adjustable simulator</h2>
          </div>
        </div>
        <p className="param-static__text">
          {organHasModel(organId, bodySex)
            ? `${organ.shortName ?? organ.name} is explored through its 3D model, sourced facts and AI guide. `
            : `${organ.shortName ?? organ.name} is explored through detailed notes, sourced facts and its AI guide. `}
          Live biological sliders are available for the heart, lungs, brain, liver, kidneys and stomach.
        </p>
        <div className="sim-disclaimer">
          <Info size={13} aria-hidden="true" />
          <p>{SIMULATION_DISCLAIMER}</p>
        </div>
      </section>
    )
  }

  const current = params ?? {}
  const metrics = computeDerivedMetrics(organId, {
    ...Object.fromEntries(organ.params.map((param) => [param.id, param.defaultValue])),
    ...current,
  })
  const isDefault = organ.params.every((param) => (current[param.id] ?? param.defaultValue) === param.defaultValue)

  return (
    <section
      className={cn('param-panel', !embedded && 'glass-panel')}
      style={{ '--accent': organ.accentColor } as React.CSSProperties}
      aria-label={`${organ.name} biological simulation`}
    >
      <div className="param-panel__header">
        <div>
          <div className="eyebrow eyebrow--tight">
            <span className="live-dot" aria-hidden="true" />
            Biological simulation
          </div>
          <h2 className="param-panel__title">Adjust &amp; observe</h2>
        </div>
        <button
          type="button"
          className="param-reset"
          onClick={() => resetOrganParams(organId)}
          disabled={isDefault}
          title="Reset all sliders for this organ to normal default values"
        >
          <RotateCcw size={12} />
          Reset
        </button>
      </div>

      <div className="param-list">
        {organ.params.map((param) => {
          const value = current[param.id] ?? param.defaultValue
          const sliderId = `param-${organId}-${param.id}`
          const fillPercent = ((value - param.min) / (param.max - param.min)) * 100
          return (
            <div key={param.id} className="param">
              <div className="param__head">
                <label className="param__label" htmlFor={sliderId}>
                  {param.label}
                </label>
                <div className="param__value">
                  <span className="param__number mono">{formatMetricValue(value, param.decimals)}</span>
                  <span className="param__unit">{param.unit}</span>
                </div>
              </div>

              <input
                id={sliderId}
                className="atlas-range"
                type="range"
                min={param.min}
                max={param.max}
                step={param.step}
                value={value}
                onChange={(event) => updateOrganParam(organId, param.id, Number(event.target.value))}
                aria-valuetext={`${formatMetricValue(value, param.decimals)} ${param.unit}. ${param.interpret(value)}`}
                style={{ '--fill': `${Math.max(0, Math.min(100, fillPercent))}%` } as React.CSSProperties}
              />

              <div className="param__range mono" aria-hidden="true">
                <span>{formatMetricValue(param.min, param.decimals)}</span>
                <span>{formatMetricValue(param.max, param.decimals)}</span>
              </div>

              <p className="param__desc">{param.description}</p>
              <p className="param__reading">{param.interpret(value)}</p>
            </div>
          )
        })}
      </div>

      <div className="derived-list">
        {metrics.map((metric, index) => (
          <div key={metric.id} className={cn('derived-card', index === 0 && 'derived-card--primary')}>
            <div className="derived-card__head">
              <span className="derived-card__label">{metric.label}</span>
              <span className="derived-card__formula mono">{metric.formula}</span>
            </div>
            <div className="derived-card__value-row">
              <span className="derived-card__value mono">
                {formatMetricValue(metric.value, metric.decimals)}
              </span>
              <span className="derived-card__unit">{metric.unit}</span>
            </div>
            <p className="derived-card__interpretation">{metric.interpretation}</p>
            <p className="derived-card__desc">{metric.description}</p>
          </div>
        ))}
      </div>

      <div className="sim-disclaimer">
        <Info size={13} aria-hidden="true" />
        <p>{SIMULATION_DISCLAIMER}</p>
      </div>
    </section>
  )
}
