import {
  Compass,
  FileText,
  Flame,
  GitBranch,
  ShieldAlert,
  Table2,
  Zap,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type {
  ClinicalPathway,
  ComparisonMatrix,
  DoorwayVaultItem,
  Lecture,
  TheoryCard,
} from '../types/schema.ts'
import { formatLadderSummaryPlain } from '../utils/exporters.ts'
import { formatMedicalTypography, stripRichTextMarkup } from '../utils/richTextParser.ts'

interface RapidReviewTabProps {
  lectures: Lecture[]
  cards: TheoryCard[]
  doorwayItems: DoorwayVaultItem[]
  matrices: ComparisonMatrix[]
  pathways: ClinicalPathway[]
}

type RapidModule = 'doorway' | 'digests' | 'matrices' | 'pathways' | 'drills'

export function RapidReviewTab({
  lectures,
  cards,
  doorwayItems,
  matrices,
  pathways,
}: RapidReviewTabProps) {
  const [activeModule, setActiveModule] = useState<RapidModule>('doorway')
  const [pathwayMode, setPathwayMode] = useState<'sim' | 'map'>('sim')
  const [activeNodeByPathway, setActiveNodeByPathway] = useState<Record<string, string>>({})
  const [revealedDrills, setRevealedDrills] = useState<Record<string, boolean>>({})

  const allLadders = useMemo(
    () =>
      cards.flatMap((card) =>
        card.subTopics.flatMap((sub) =>
          sub.decisionLadders.map((ladder) => ({
            cardTitle: card.title,
            lectureId: card.lectureId,
            ladder,
          })),
        ),
      ),
    [cards],
  )

  const speedDrills = useMemo(
    () =>
      cards.map((card) => {
        if (card.retrievalGate.kind === 'three-sec-check') {
          return {
            id: card.retrievalGate.id,
            lectureId: card.lectureId,
            slide: card.retrievalGate.slide,
            prompt: card.retrievalGate.question,
            answer: card.retrievalGate.answer,
          }
        }
        return {
          id: card.retrievalGate.id,
          lectureId: card.lectureId,
          slide: card.retrievalGate.slide,
          prompt: `${card.retrievalGate.vignette} — ${card.retrievalGate.prompt}`,
          answer: card.retrievalGate.modelAnswer,
        }
      }),
    [cards],
  )

  const criticalNumbers = doorwayItems.filter((d) => d.category === 'critical-number')
  const pathognomonics = doorwayItems.filter((d) => d.category === 'pathognomonic')
  const shieldAlerts = doorwayItems.filter((d) => d.category === 'shield-alert')

  return (
    <div className="space-y-5">
      {/* Header & 5-Module Switcher */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[var(--fg-primary)]">
              Rapid Review &amp; 15-Minute Exam Doorway Vault
            </h1>
            <p className="text-xs text-[var(--fg-muted)]">
              Automatically filtered by your active Global Scope ({lectures.length}{' '}
              {lectures.length === 1 ? 'lecture' : 'lectures'})
            </p>
          </div>
        </div>

        <div className="no-print flex flex-wrap gap-1.5">
          {[
            { id: 'doorway', label: '15-Min Doorway Vault', icon: Flame },
            { id: 'digests', label: 'One-Page Digests', icon: FileText },
            { id: 'matrices', label: 'Matrices & Slide Ref', icon: Table2 },
            { id: 'pathways', label: 'Clinical Pathways', icon: GitBranch },
            { id: 'drills', label: 'Reveal-First Speed Drills', icon: Zap },
          ].map((mod) => {
            const Icon = mod.icon
            const active = activeModule === mod.id
            return (
              <button
                key={mod.id}
                id={`rapid-mod-${mod.id}`}
                type="button"
                onClick={() => setActiveModule(mod.id as RapidModule)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--fg-secondary)] border-[var(--border-subtle)] hover:text-[var(--fg-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{mod.label}</span>
              </button>
            )
          })}
        </div>
      </section>

      {/* MODULE 1: 15-MIN DOORWAY VAULT */}
      {activeModule === 'doorway' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Critical Numbers & Cutoffs */}
            <div className="print-atomic rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
              <h2 className="text-sm font-bold text-[var(--fg-primary)]">
                Critical Numbers, Cutoffs &amp; Doses (ISMP Safe)
              </h2>
              <div className="space-y-2">
                {criticalNumbers.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-[var(--bg-subtle)]/70 border border-[var(--border-subtle)] flex items-start justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-[var(--fg-primary)]">
                        {formatMedicalTypography(item.label)}
                      </div>
                      <div className="text-[var(--fg-secondary)] mt-0.5">
                        {formatMedicalTypography(item.pearl)}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-mono-med font-bold px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                        {formatMedicalTypography(item.value)}
                      </span>
                      <div className="font-mono-med text-[10px] text-[var(--fg-muted)] mt-1">
                        [S:{item.slide}]
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pathognomonic Signs & Triads */}
            <div className="print-atomic rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
              <h2 className="text-sm font-bold text-[var(--fg-primary)]">
                Pathognomonic Signs, Hallmarks &amp; Classic Associations
              </h2>
              <div className="space-y-2">
                {pathognomonics.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-[var(--bg-subtle)]/70 border border-[var(--border-subtle)] text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--fg-primary)]">
                        {formatMedicalTypography(item.label)}
                      </span>
                      <span className="font-mono-med text-[11px] font-semibold text-[var(--accent-primary)]">
                        {formatMedicalTypography(item.value)} [S:{item.slide}]
                      </span>
                    </div>
                    <p className="text-[var(--fg-secondary)]">
                      {formatMedicalTypography(item.pearl)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Aggregated Per-Entity First / Best / Gold / Avoid Decision Ladders */}
          <div className="print-atomic rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5">
            <h2 className="text-sm font-bold text-[var(--fg-primary)]">
              Consolidated Per-Entity First / Best / Gold / Avoid Ladders
            </h2>
            {allLadders.length === 0 ? (
              <p className="text-xs text-[var(--fg-muted)] italic">
                Zero forced management/workup ladders in this scope (pure functional anatomy &amp; physiology syllabus per P2.2 Zero-Forcing Rule).
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {allLadders.map(({ ladder, cardTitle }) => (
                  <div
                    key={ladder.id}
                    className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 text-xs space-y-1"
                  >
                    <div className="font-bold text-[var(--fg-primary)]">
                      {ladder.entityName}{' '}
                      <span className="font-normal text-[var(--fg-muted)]">({cardTitle})</span>
                    </div>
                    <p className="text-[var(--fg-secondary)] leading-relaxed">
                      {formatMedicalTypography(formatLadderSummaryPlain(ladder))}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dual-Truth [Shield] Exam Morning Alerts */}
          {shieldAlerts.length > 0 && (
            <div className="print-atomic rounded-2xl border border-[var(--shield-border)] bg-[var(--shield-bg)] p-4 space-y-2 text-xs text-[var(--shield-fg)]">
              <div className="flex items-center gap-1.5 font-bold text-sm">
                <ShieldAlert className="w-4 h-4" />
                <span>Dual-Truth [Shield] Local Key vs. International Standard Alerts</span>
              </div>
              {shieldAlerts.map((sh) => (
                <div
                  key={sh.id}
                  className="p-2.5 rounded-lg bg-[var(--bg-surface)]/85 border border-[var(--shield-border)]"
                >
                  <strong>
                    {sh.label} ({sh.value}) [S:{sh.slide}]:
                  </strong>{' '}
                  {formatMedicalTypography(sh.pearl)}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODULE 2: PER-LECTURE ONE-PAGE DIGESTS */}
      {activeModule === 'digests' && (
        <div className="space-y-4">
          {lectures.map((lec) => (
            <div
              key={lec.id}
              className="print-atomic rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3"
            >
              <h2 className="text-base font-bold text-[var(--fg-primary)]">
                {lec.code}: {lec.title} — One-Page High-Yield Digest
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <h3 className="font-bold uppercase tracking-wider text-[var(--fg-muted)] mb-1.5">
                    Core Anchor Pearls
                  </h3>
                  <ul className="space-y-1.5 pl-4 list-disc">
                    {lec.onePageSummary.anchorPearls.map((p, idx) => (
                      <li key={idx} className="text-[var(--fg-primary)]">
                        {formatMedicalTypography(stripRichTextMarkup(p, false))}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold uppercase tracking-wider text-[var(--fg-muted)] mb-1.5">
                    High-Frequency Exam Traps
                  </h3>
                  <ul className="space-y-1.5 pl-4 list-disc">
                    {lec.onePageSummary.topTraps.map((t, idx) => (
                      <li key={idx} className="text-[var(--fg-primary)]">
                        {formatMedicalTypography(stripRichTextMarkup(t, false))}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODULE 3: COMPARISON MATRICES & SLIDE SAFETY-NET */}
      {activeModule === 'matrices' && (
        <div className="space-y-4">
          {matrices.map((mat) => (
            <div
              key={mat.id}
              className="print-atomic rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5"
            >
              <div>
                <h2 className="text-sm font-bold text-[var(--fg-primary)]">{mat.title}</h2>
                <p className="text-xs text-[var(--fg-muted)]">{mat.subtitle}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="bg-[var(--bg-subtle)]">
                      <th className="text-left p-2.5 border-b border-[var(--border-subtle)]">
                        Feature
                      </th>
                      {mat.entities.map((ent) => (
                        <th
                          key={ent}
                          className="text-left p-2.5 border-b border-[var(--border-subtle)] font-bold"
                        >
                          {ent}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {mat.rows.map((r) => (
                      <tr key={r.feature} className="border-b border-[var(--border-subtle)]">
                        <td className="p-2.5 font-semibold text-[var(--fg-primary)]">
                          {r.feature}
                        </td>
                        {r.values.map((v, i) => (
                          <td key={i} className="p-2.5 text-[var(--fg-secondary)]">
                            {formatMedicalTypography(v)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODULE 4: INTERACTIVE CLINICAL PATHWAYS (Triage Sim | Full Map) */}
      {activeModule === 'pathways' && (
        <div className="space-y-4">
          <div className="no-print flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPathwayMode('sim')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                pathwayMode === 'sim'
                  ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              Interactive Triage Simulator
            </button>
            <button
              type="button"
              onClick={() => setPathwayMode('map')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                pathwayMode === 'map'
                  ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] text-[var(--fg-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              Full Pathway Node Map
            </button>
          </div>

          {pathways.map((pw) => {
            const currentNodeId = activeNodeByPathway[pw.id] ?? pw.entryNodeId
            const currentNode =
              pw.nodes.find((n) => n.id === currentNodeId) ?? pw.nodes[0]

            return (
              <div
                key={pw.id}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-[var(--accent-primary)]" />
                    <h2 className="text-sm font-bold text-[var(--fg-primary)]">{pw.title}</h2>
                  </div>
                  {pathwayMode === 'sim' && (
                    <button
                      type="button"
                      onClick={() =>
                        setActiveNodeByPathway((prev) => ({
                          ...prev,
                          [pw.id]: pw.entryNodeId,
                        }))
                      }
                      className="text-xs text-[var(--accent-primary)] hover:underline cursor-pointer"
                    >
                      Restart Triage
                    </button>
                  )}
                </div>

                {pathwayMode === 'sim' && currentNode ? (
                  <div className="p-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)]/60 space-y-3">
                    <div className="text-[11px] font-mono-med uppercase text-[var(--accent-primary)] font-bold">
                      Stage {currentNode.stage} • {currentNode.kind.toUpperCase()}
                    </div>
                    <div className="text-sm font-bold text-[var(--fg-primary)]">
                      {formatMedicalTypography(currentNode.label)}
                    </div>
                    <p className="text-xs text-[var(--fg-secondary)] leading-relaxed">
                      {formatMedicalTypography(currentNode.detail)}
                    </p>
                    {currentNode.branches && currentNode.branches.length > 0 ? (
                      <div className="flex flex-wrap gap-2 pt-1">
                        {currentNode.branches.map((br) => (
                          <button
                            key={br.targetNodeId}
                            type="button"
                            onClick={() =>
                              setActiveNodeByPathway((prev) => ({
                                ...prev,
                                [pw.id]: br.targetNodeId,
                              }))
                            }
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent-primary)] text-white hover:opacity-95 cursor-pointer"
                          >
                            {formatMedicalTypography(br.choiceLabel)} →
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-xs font-semibold text-[var(--success-fg)]">
                        Endpoint reached — click &quot;Restart Triage&quot; to test another clinical branch.
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {pw.nodes.map((node) => (
                      <div
                        key={node.id}
                        className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/45 text-xs space-y-1"
                      >
                        <div className="font-mono-med text-[10px] font-bold text-[var(--accent-primary)]">
                          STAGE {node.stage} • {node.kind.toUpperCase()}
                        </div>
                        <div className="font-bold text-[var(--fg-primary)]">
                          {formatMedicalTypography(node.label)}
                        </div>
                        <p className="text-[var(--fg-secondary)]">
                          {formatMedicalTypography(node.detail)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* MODULE 5: ACTIVE-RECALL REVEAL-FIRST SPEED DRILLS */}
      {activeModule === 'drills' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {speedDrills.map((dr, idx) => {
            const open = Boolean(revealedDrills[dr.id])
            return (
              <div
                key={dr.id}
                onClick={() =>
                  setRevealedDrills((prev) => ({ ...prev, [dr.id]: !prev[dr.id] }))
                }
                className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer space-y-2 text-xs"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-med text-[var(--fg-muted)]">
                  <span>
                    DRILL #{idx + 1} ({dr.lectureId.toUpperCase()})
                  </span>
                  <span>[S:{dr.slide}]</span>
                </div>
                <div className="font-semibold text-[var(--fg-primary)] leading-relaxed">
                  {formatMedicalTypography(dr.prompt)}
                </div>
                {open ? (
                  <div className="pt-2 border-t border-[var(--border-subtle)] text-[var(--accent-primary)] font-semibold">
                    → {formatMedicalTypography(dr.answer)}
                  </div>
                ) : (
                  <div className="text-[11px] italic text-[var(--fg-muted)]">
                    Tap card to reveal answer...
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
