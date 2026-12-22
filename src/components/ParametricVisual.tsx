import {
  Activity,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { VisualArchetype, VisualSpec } from '../types/schema.ts'
import { formatMedicalTypography, resolveAssetUrl } from '../utils/richTextParser.ts'

interface ParametricVisualProps {
  spec: VisualSpec
}

const ARCHETYPE_BADGES: Record<VisualArchetype, string> = {
  'flow-conduit': 'Flow & Pressure Conduit',
  'organ-mechanics': 'Organ Kinematics',
  'signal-cascade': 'Transduction Cascade',
  'compartment-hub': 'Anatomic Compartment Hub',
  'triage-algorithm': 'Clinical Triage Branch',
  'evil-twin-split': 'Differential Split Contrast',
  'staging-timeline': 'Progression Timeline',
  'territory-map': 'Anatomic Territory Map',
  'slide-hotspot-occlusion': 'Forensic Slide Hotspot & Occlusion',
}

export function ParametricVisual({ spec }: ParametricVisualProps) {
  const [activeIdx, setActiveIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [occludeLabels, setOccludeLabels] = useState(false)
  const [revealedPins, setRevealedPins] = useState<Record<string, boolean>>({})

  const stages = spec.stages
  const currentStage = stages[activeIdx] ?? stages[0]

  useEffect(() => {
    if (!isPlaying || stages.length <= 1) return
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % stages.length)
    }, 2400)
    return () => window.clearInterval(timer)
  }, [isPlaying, stages.length])

  const alertStyles = (alert?: 'normal' | 'warn' | 'critical', isActive = false) => {
    if (alert === 'critical') {
      return isActive
        ? 'bg-[var(--danger-bg)] text-[var(--danger-fg)] border-[var(--danger-fg)]'
        : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border-[var(--border-subtle)]'
    }
    if (alert === 'warn') {
      return isActive
        ? 'bg-[var(--shield-bg)] text-[var(--shield-fg)] border-[var(--shield-border)]'
        : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border-[var(--border-subtle)]'
    }
    return isActive
      ? 'bg-[var(--accent-soft)] text-[var(--fg-primary)] border-[var(--accent-primary)]'
      : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border-[var(--border-subtle)]'
  }

  return (
    <div className="print-atomic my-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="flex items-center gap-2 min-w-0">
          <Activity className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
          <span className="text-xs font-semibold text-[var(--fg-primary)] truncate">
            {formatMedicalTypography(spec.title)}
          </span>
          <span className="text-[10px] font-mono-med uppercase tracking-wider px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--fg-muted)] shrink-0">
            {ARCHETYPE_BADGES[spec.archetype]}
          </span>
        </div>

        <div className="no-print flex items-center gap-1">
          {spec.archetype === 'slide-hotspot-occlusion' && (
            <button
              type="button"
              onClick={() => {
                setOccludeLabels((v) => !v)
                setRevealedPins({})
              }}
              className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] cursor-pointer"
              title="Toggle Image Occlusion Recall Mode"
            >
              {occludeLabels ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              <span>{occludeLabels ? 'Reveal All' : 'Occlude'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] cursor-pointer"
            aria-label={isPlaying ? 'Pause visual phases' : 'Play visual phases'}
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false)
              setActiveIdx(0)
            }}
            className="p-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg-primary)] cursor-pointer"
            aria-label="Reset phase to step 1"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg-primary)] cursor-pointer"
            aria-label={collapsed ? 'Show visual diagram' : 'Collapse visual diagram'}
          >
            {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="p-3.5 space-y-3">
          <p className="text-xs text-[var(--fg-secondary)] leading-relaxed">
            {formatMedicalTypography(spec.summary)}
          </p>

          {/* Archetype 9: Forensic Slide Hotspot & Active-Recall Image Occlusion */}
          {spec.archetype === 'slide-hotspot-occlusion' && spec.slideImage ? (
            <div className="print-photo-frame grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
              <div className="lg:col-span-7 relative rounded-lg border border-[var(--border-subtle)] bg-slate-950/90 p-2 flex items-center justify-center overflow-hidden">
                <div className="relative inline-block max-w-full">
                  <img
                    src={resolveAssetUrl(spec.slideImage)}
                    alt={spec.title}
                    className="max-h-[290px] w-auto object-contain rounded select-none block mx-auto"
                  />
                  {stages.map((st, idx) => {
                    const left = st.x ?? 18 + idx * 24
                    const top = st.y ?? 25 + (idx % 2) * 35
                    const isSelected = idx === activeIdx
                    const isMasked = occludeLabels && !revealedPins[st.id]
                    return (
                      <button
                        key={st.id}
                        type="button"
                        style={{ left: `${left}%`, top: `${top}%` }}
                        onClick={() => {
                          setActiveIdx(idx)
                          if (occludeLabels) {
                            setRevealedPins((prev) => ({ ...prev, [st.id]: !prev[st.id] }))
                          }
                        }}
                        className={`-translate-x-1/2 -translate-y-1/2 absolute px-2 py-0.5 rounded-full text-[11px] font-semibold shadow-md transition-transform cursor-pointer border ${
                          isSelected
                            ? 'scale-110 bg-amber-400 text-slate-950 border-white'
                            : 'bg-slate-900/90 text-white border-slate-300 hover:scale-105'
                        }`}
                      >
                        {isMasked ? `? #${idx + 1}` : `${idx + 1}. ${st.label}`}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-1.5">
                {stages.map((st, idx) => {
                  const isSelected = idx === activeIdx
                  const isMasked = occludeLabels && !revealedPins[st.id]
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => {
                        setActiveIdx(idx)
                        if (occludeLabels) {
                          setRevealedPins((prev) => ({ ...prev, [st.id]: !prev[st.id] }))
                        }
                      }}
                      className={`w-full text-left p-2.5 rounded-lg border transition-all cursor-pointer ${alertStyles(
                        st.alert,
                        isSelected,
                      )}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold">
                          {idx + 1}. {isMasked ? '[Tap to Reveal Occluded Structure]' : formatMedicalTypography(st.label)}
                        </span>
                        {st.metric && !isMasked && (
                          <span className="font-mono-med text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">
                            {formatMedicalTypography(st.metric)}
                          </span>
                        )}
                      </div>
                      {!isMasked && (
                        <p className="text-[11px] mt-1 opacity-90 leading-snug">
                          {formatMedicalTypography(st.detail)}
                        </p>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ) : spec.archetype === 'evil-twin-split' && spec.comparisons ? (
            /* Archetype 6: Animated Side-by-Side Evil-Twin Differential Contrast */
            <div className="space-y-2.5">
              <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[var(--bg-subtle)] text-[var(--fg-primary)]">
                      <th className="text-left p-2 border-b border-[var(--border-subtle)]">Discriminator</th>
                      <th className="text-left p-2 border-b border-[var(--border-subtle)]">
                        {formatMedicalTypography(spec.comparisons.leftTitle)}
                      </th>
                      <th className="text-left p-2 border-b border-[var(--border-subtle)]">
                        {formatMedicalTypography(spec.comparisons.rightTitle)}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {spec.comparisons.rows.map((r, rIdx) => (
                      <tr
                        key={r.feature}
                        onClick={() => setActiveIdx(rIdx % stages.length)}
                        className={`cursor-pointer transition-colors ${
                          rIdx % stages.length === activeIdx
                            ? 'bg-[var(--accent-soft)]/60 font-medium'
                            : 'hover:bg-[var(--bg-subtle)]/50'
                        }`}
                      >
                        <td className="p-2 border-b border-[var(--border-subtle)] font-semibold text-[var(--fg-primary)]">
                          {formatMedicalTypography(r.feature)}
                        </td>
                        <td className="p-2 border-b border-[var(--border-subtle)] text-[var(--fg-secondary)]">
                          {formatMedicalTypography(r.left)}
                        </td>
                        <td className="p-2 border-b border-[var(--border-subtle)] text-[var(--fg-secondary)]">
                          {formatMedicalTypography(r.right)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Parametric Flow / Cascade / Compartment / Kinematics / Timeline / Territory SVG + Responsive Step Rail */
            <div className="space-y-2.5">
              {/* Responsive SVG Schematic Conduit */}
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                <svg
                  viewBox={`0 0 ${Math.max(480, stages.length * 165)} 94`}
                  className="w-full h-auto max-h-24 overflow-visible"
                  role="img"
                  aria-label={spec.title}
                >
                  {stages.map((st, idx) => {
                    const boxW = 136
                    const gap = 26
                    const x = 10 + idx * (boxW + gap)
                    const y = 14
                    const isActive = idx === activeIdx
                    const strokeColor =
                      st.alert === 'critical'
                        ? '#dc2626'
                        : st.alert === 'warn'
                          ? '#d97706'
                          : isActive
                            ? '#0284c7'
                            : '#94a3b8'
                    return (
                      <g
                        key={st.id}
                        onClick={() => setActiveIdx(idx)}
                        className="cursor-pointer"
                      >
                        {idx < stages.length - 1 && (
                          <g>
                            <line
                              x1={x + boxW}
                              y1={y + 32}
                              x2={x + boxW + gap - 4}
                              y2={y + 32}
                              stroke={idx <= activeIdx ? '#0284c7' : '#cbd5e1'}
                              strokeWidth={idx === activeIdx ? 2.8 : 1.8}
                              strokeDasharray={isPlaying && idx === activeIdx ? '5 3' : undefined}
                            />
                            <polygon
                              points={`${x + boxW + gap - 4},${y + 28} ${x + boxW + gap + 2},${y + 32} ${x + boxW + gap - 4},${y + 36}`}
                              fill={idx <= activeIdx ? '#0284c7' : '#cbd5e1'}
                            />
                          </g>
                        )}
                        <rect
                          x={x}
                          y={y}
                          width={boxW}
                          height={64}
                          rx={10}
                          fill={isActive ? 'var(--accent-soft)' : 'var(--bg-subtle)'}
                          stroke={strokeColor}
                          strokeWidth={isActive ? 2.4 : 1.2}
                        />
                        <text
                          x={x + 10}
                          y={y + 22}
                          fontSize="10"
                          fontWeight="700"
                          fill="var(--fg-muted)"
                        >
                          STEP {idx + 1} {st.metric ? `• ${st.metric.slice(0, 12)}` : ''}
                        </text>
                        <text
                          x={x + 10}
                          y={y + 43}
                          fontSize="11.5"
                          fontWeight="600"
                          fill="var(--fg-primary)"
                        >
                          {st.label.length > 18 ? `${st.label.slice(0, 17)}…` : st.label}
                        </text>
                      </g>
                    )
                  })}
                </svg>
              </div>

              {/* Mobile-First Reflowable Clickable Phase Cards (Zero Clipped Text at 390px) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {stages.map((st, idx) => {
                  const isActive = idx === activeIdx
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={`text-left p-2.5 rounded-lg border transition-all cursor-pointer ${alertStyles(
                        st.alert,
                        isActive,
                      )}`}
                    >
                      <div className="flex items-center justify-between gap-1.5 mb-1">
                        <span className="text-[11px] font-bold uppercase tracking-wide opacity-75">
                          Phase {idx + 1}
                        </span>
                        {st.metric && (
                          <span className="font-mono-med text-[10.5px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">
                            {formatMedicalTypography(st.metric)}
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-semibold leading-snug">
                        {formatMedicalTypography(st.label)}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Active Stage Inspector Banner */}
          {currentStage && (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 flex flex-wrap items-baseline justify-between gap-2">
              <div className="text-xs">
                <span className="font-semibold text-[var(--accent-primary)] mr-1.5">
                  [{activeIdx + 1}/{stages.length}] {formatMedicalTypography(currentStage.label)}:
                </span>
                <span className="text-[var(--fg-primary)]">
                  {formatMedicalTypography(currentStage.detail)}
                </span>
              </div>
              {currentStage.metric && (
                <span className="font-mono-med text-xs font-semibold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--fg-primary)]">
                  {formatMedicalTypography(currentStage.metric)}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
