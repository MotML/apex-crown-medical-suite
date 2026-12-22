import { AlertOctagon, Eye, EyeOff, GitCommitHorizontal } from 'lucide-react'
import { useState } from 'react'
import type { EntityDecisionLadder, GlossaryEntry, LadderStepKey, SlideScan } from '../types/schema.ts'
import { LADDER_ORDER } from '../utils/exporters.ts'
import { RichText } from './RichText.tsx'

interface DecisionLadderCardProps {
  ladders: EntityDecisionLadder[]
  glossary: GlossaryEntry[]
  slideScans: SlideScan[]
  onOpenScan: (scan: SlideScan) => void
}

const STEP_META: Record<
  LadderStepKey,
  { badge: string; shortLabel: string; isDanger?: boolean }
> = {
  dx1st: { badge: 'DX 1ST', shortLabel: 'Best Initial Test' },
  confirm: { badge: 'CONFIRM', shortLabel: 'Gold Standard' },
  nextAction: { badge: 'ACTION', shortLabel: 'Immediate Next Step' },
  rx1st: { badge: 'RX 1ST', shortLabel: '1st-Line Management' },
  escalate: { badge: 'ESCALATE', shortLabel: '2nd-Line / Procedural' },
  avoidCi: { badge: 'STOP [!CI]', shortLabel: 'Avoid / Contraindicated', isDanger: true },
}

export function DecisionLadderCard({
  ladders,
  glossary,
  slideScans,
  onOpenScan,
}: DecisionLadderCardProps) {
  const [testMode, setTestMode] = useState(false)
  const [revealedSteps, setRevealedSteps] = useState<Record<string, boolean>>({})

  // STRICT ZERO-FORCING: Pure anatomy/physiology or non-management sub-topics render nothing
  if (!ladders || ladders.length === 0) return null

  const toggleStep = (stepId: string) => {
    setRevealedSteps((prev) => ({ ...prev, [stepId]: !prev[stepId] }))
  }

  return (
    <div className="print-atomic my-3 space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
          <GitCommitHorizontal className="w-4 h-4 text-[var(--accent-primary)]" />
          <span>Per-Entity Clinical Decision {ladders.length > 1 ? 'Ladders' : 'Ladder'}</span>
        </div>
        <button
          type="button"
          onClick={() => {
            setTestMode((t) => !t)
            setRevealedSteps({})
          }}
          className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--fg-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
        >
          {testMode ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
          <span>{testMode ? 'Show All Steps' : 'Test Ladders (Click-to-Reveal)'}</span>
        </button>
      </div>

      <div className={`grid grid-cols-1 ${ladders.length > 1 ? 'xl:grid-cols-2' : ''} gap-3`}>
        {ladders.map((ladder) => {
          const presentKeys = LADDER_ORDER.filter((k) => Boolean(ladder.steps[k]))
          if (presentKeys.length === 0) return null

          return (
            <div
              key={ladder.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-2xs"
            >
              <div className="flex items-center justify-between gap-2 pb-2 mb-2 border-b border-[var(--border-subtle)]">
                <span className="text-xs font-bold text-[var(--fg-primary)]">
                  {ladder.entityName}
                </span>
                <span className="font-mono-med text-[11px] text-[var(--fg-muted)]">
                  [S:{ladder.sourceSlides.join(', ')}]
                </span>
              </div>

              <div className="space-y-1.5">
                {presentKeys.map((key) => {
                  const meta = STEP_META[key]
                  const value = ladder.steps[key]!
                  const stepUid = `${ladder.id}-${key}`
                  const hidden = testMode && !revealedSteps[stepUid]

                  return (
                    <div
                      key={key}
                      onClick={() => {
                        if (testMode) toggleStep(stepUid)
                      }}
                      className={`flex items-baseline gap-2.5 p-2 rounded-lg border text-xs transition-colors ${
                        testMode ? 'cursor-pointer' : ''
                      } ${
                        meta.isDanger
                          ? 'bg-[var(--danger-bg)]/70 border-[var(--danger-fg)]/25 text-[var(--danger-fg)]'
                          : 'bg-[var(--bg-subtle)]/60 border-[var(--border-subtle)] text-[var(--fg-primary)]'
                      }`}
                    >
                      <span
                        className={`font-mono-med text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                          meta.isDanger
                            ? 'bg-[var(--danger-fg)] text-white'
                            : 'bg-[var(--accent-primary)] text-white'
                        }`}
                      >
                        {meta.isDanger && <AlertOctagon className="w-2.5 h-2.5 inline mr-0.5 -mt-0.5" />}
                        {meta.badge}
                      </span>

                      <div className="min-w-0 flex-1">
                        <span className="font-semibold mr-1.5 opacity-80">{meta.shortLabel}:</span>
                        {hidden ? (
                          <span className="italic text-[var(--fg-muted)] underline decoration-dotted">
                            Tap to reveal {meta.shortLabel.toLowerCase()}...
                          </span>
                        ) : (
                          <RichText
                            text={value}
                            glossary={glossary}
                            slideScans={slideScans}
                            onOpenScan={onOpenScan}
                          />
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
