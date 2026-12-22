import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  FileSpreadsheet,
  Headphones,
  Image as ImageIcon,
  ListOrdered,
  MessageSquarePlus,
  ShieldAlert,
  Sparkles,
  Volume2,
} from 'lucide-react'
import { useState } from 'react'
import type {
  AudioTrack,
  BulletBadge,
  GlossaryEntry,
  Lecture,
  SlideScan,
  TheoryCard,
  UserStudyStore,
} from '../types/schema.ts'
import { gradeWrittenCaseResponse, type ShortAnswerGradeResult } from '../utils/grader.ts'
import { formatMedicalTypography } from '../utils/richTextParser.ts'
import { DecisionLadderCard } from './DecisionLadderCard.tsx'
import { ParametricVisual } from './ParametricVisual.tsx'
import { RichText } from './RichText.tsx'

interface TheoryTabProps {
  lectures: Lecture[]
  cards: TheoryCard[]
  glossary: GlossaryEntry[]
  slideScans: SlideScan[]
  audioTracks: AudioTrack[]
  store: UserStudyStore
  onOpenScan: (scan: SlideScan) => void
  onSeekAudio: (lectureId: string, timeSec: number) => void
  onSavePersonalNote: (cardId: string, text: string) => void
  onCompleteThreeSec: (gateId: string) => void
  onRecordSaScore: (
    gateId: string,
    scorePct: number,
    override?: 'correct' | 'partial' | 'missed',
  ) => void
}

function badgeStyle(badge: BulletBadge): string {
  switch (badge) {
    case '[!CI]':
    case '[Emerg]':
      return 'bg-[var(--danger-bg)] text-[var(--danger-fg)] border-[var(--danger-fg)]/30'
    case '[Shield]':
    case '[Trap]':
    case '[Age-Flip]':
      return 'bg-[var(--shield-bg)] text-[var(--shield-fg)] border-[var(--shield-border)]'
    case '[1st-Line]':
      return 'bg-[var(--success-bg)] text-[var(--success-fg)] border-[var(--success-fg)]/30'
    default:
      return 'bg-[var(--bg-subtle)] text-[var(--fg-muted)] border-[var(--border-subtle)]'
  }
}

export function TheoryTab({
  lectures,
  cards,
  glossary,
  slideScans,
  audioTracks,
  store,
  onOpenScan,
  onSeekAudio,
  onSavePersonalNote,
  onCompleteThreeSec,
  onRecordSaScore,
}: TheoryTabProps) {
  const [studyFilter, setStudyFilter] = useState<'full' | 'tier1' | 'prof'>('full')
  const [conciseMode, setConciseMode] = useState(false)
  const [showVisuals, setShowVisuals] = useState(true)
  const [openSlideAuditLec, setOpenSlideAuditLec] = useState<Record<string, boolean>>({})
  const [openProfAuditLec, setOpenProfAuditLec] = useState<Record<string, boolean>>({})
  const [openTables, setOpenTables] = useState<Record<string, boolean>>({})
  const [openNotes, setOpenNotes] = useState<Record<string, boolean>>({})
  const [openOrigQuote, setOpenOrigQuote] = useState<Record<string, boolean>>({})
  const [revealedThreeSec, setRevealedThreeSec] = useState<Record<string, boolean>>({})
  const [saInputs, setSaInputs] = useState<Record<string, string>>({})
  const [saResults, setSaResults] = useState<Record<string, ShortAnswerGradeResult>>({})

  const hasAnyAudio = audioTracks.length > 0

  return (
    <div className="space-y-6">
      {/* Lecture Hero Study Bar */}
      <section className="no-print rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[var(--fg-primary)]">
              Written Medical Theory Syllabus
            </h1>
            <p className="text-xs text-[var(--fg-muted)] mt-0.5">
              100% source-present slide coverage • Per-entity decision ladders • Zero fabricated distractors
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 3-Mode Syllabus Filter */}
            <div
              className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5 text-xs"
              role="group"
              aria-label="Syllabus focus mode"
            >
              <button
                id="filter-full-syllabus"
                type="button"
                onClick={() => setStudyFilter('full')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  studyFilter === 'full'
                    ? 'bg-[var(--bg-surface)] text-[var(--fg-primary)] shadow-2xs'
                    : 'text-[var(--fg-secondary)]'
                }`}
              >
                Full Syllabus
              </button>
              <button
                id="filter-tier1-core"
                type="button"
                onClick={() => setStudyFilter('tier1')}
                className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  studyFilter === 'tier1'
                    ? 'bg-[var(--bg-surface)] text-[var(--fg-primary)] shadow-2xs'
                    : 'text-[var(--fg-secondary)]'
                }`}
              >
                Tier 1 Core
              </button>
              {hasAnyAudio && (
                <button
                  id="filter-prof-spoken"
                  type="button"
                  onClick={() => setStudyFilter('prof')}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                    studyFilter === 'prof'
                      ? 'bg-[var(--bg-surface)] text-[var(--fg-primary)] shadow-2xs'
                      : 'text-[var(--fg-secondary)]'
                  }`}
                >
                  Prof Spoken
                </button>
              )}
            </div>

            {/* Full Detail vs Concise Scan */}
            <button
              id="toggle-concise-mode"
              type="button"
              onClick={() => setConciseMode((c) => !c)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                conciseMode
                  ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--fg-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--fg-secondary)]'
              }`}
            >
              {conciseMode ? 'Mode: Concise Scan' : 'Mode: Full Detail'}
            </button>

            {/* Visuals On/Off */}
            <button
              id="toggle-visuals-mode"
              type="button"
              onClick={() => setShowVisuals((v) => !v)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                showVisuals
                  ? 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--fg-secondary)]'
                  : 'bg-[var(--bg-subtle)] border-[var(--border-strong)] text-[var(--fg-muted)]'
              }`}
            >
              {showVisuals ? 'Visuals: On' : 'Visuals: Hidden'}
            </button>
          </div>
        </div>
      </section>

      {lectures.map((lecture) => {
        const lectureCards = cards.filter((c) => {
          if (c.lectureId !== lecture.id) return false
          if (studyFilter === 'tier1') return c.tier === 1
          return true
        })

        return (
          <section key={lecture.id} className="space-y-4">
            {/* Lecture Banner */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono-med text-xs font-bold px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                      {lecture.code}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--fg-secondary)]">
                      {lecture.specialty} • {lecture.pillar}
                    </span>
                    <span className="font-mono-med text-xs text-[var(--fg-muted)]">
                      Slides 1–{lecture.totalSlides} ({lecture.nonBlankSlides.length} active)
                    </span>
                    {lecture.isCalibrationSeed && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[var(--shield-bg)] text-[var(--shield-fg)] border border-[var(--shield-border)]">
                        Calibration Demo Seed — Ready for Your Uploaded Lectures
                      </span>
                    )}
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-[var(--fg-primary)] mt-1.5">
                    {lecture.title}
                  </h2>
                </div>

                <div className="no-print flex flex-wrap items-center gap-2">
                  {lecture.profAudioAudit?.hasAudio && (
                    <button
                      type="button"
                      onClick={() =>
                        setOpenProfAuditLec((prev) => ({
                          ...prev,
                          [lecture.id]: !prev[lecture.id],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                    >
                      <Headphones className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                      <span>Prof Audio Audit</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      setOpenSlideAuditLec((prev) => ({
                        ...prev,
                        [lecture.id]: !prev[lecture.id],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    <span>Complete Slide Ref (S:1–S:{lecture.totalSlides})</span>
                    {openSlideAuditLec[lecture.id] ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Collapsible Professor Audio Audit Strip */}
              {lecture.profAudioAudit?.hasAudio && openProfAuditLec[lecture.id] && (
                <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                  <div className="p-2.5 rounded-lg bg-[var(--accent-soft)]/50 border border-[var(--border-subtle)]">
                    <div className="font-semibold text-[var(--fg-primary)]">Prof Discussed Slides</div>
                    <div className="font-mono-med mt-1 text-[var(--fg-secondary)]">
                      S:{lecture.profAudioAudit.emphasizedSlides.join(', S:')}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[var(--shield-bg)] border border-[var(--shield-border)]">
                    <div className="font-semibold text-[var(--shield-fg)]">Prof Exam Alerts</div>
                    <div className="font-mono-med mt-1 text-[var(--shield-fg)]">
                      {lecture.profAudioAudit.examAlertSlides.length > 0
                        ? `S:${lecture.profAudioAudit.examAlertSlides.join(', S:')}`
                        : 'None flagged'}
                    </div>
                  </div>
                  <div className="p-2.5 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
                    <div className="font-semibold text-[var(--fg-primary)]">Slide-Only Safety Net</div>
                    <div className="font-mono-med mt-1 text-[var(--fg-muted)]">
                      {lecture.profAudioAudit.slideOnlySlides.length > 0
                        ? `S:${lecture.profAudioAudit.slideOnlySlides.join(', S:')}`
                        : 'All slides spoken'}
                    </div>
                  </div>
                </div>
              )}

              {/* Collapsible [COMPLETE SLIDE REF] Master Audit Table */}
              {openSlideAuditLec[lecture.id] && (
                <div className="mt-3 pt-3 border-t border-[var(--border-subtle)] overflow-x-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead>
                      <tr className="bg-[var(--bg-subtle)] text-[var(--fg-primary)]">
                        <th className="text-left p-2 border-b border-[var(--border-subtle)]">Slide</th>
                        <th className="text-left p-2 border-b border-[var(--border-subtle)]">Topic</th>
                        <th className="text-left p-2 border-b border-[var(--border-subtle)]">Core Takeaway</th>
                        <th className="text-left p-2 border-b border-[var(--border-subtle)]">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lecture.completeSlideRef.map((row) => (
                        <tr key={row.slideNumber} className="border-b border-[var(--border-subtle)]">
                          <td className="p-2 font-mono-med font-semibold text-[var(--accent-primary)]">
                            S:{row.slideNumber}
                          </td>
                          <td className="p-2 font-medium text-[var(--fg-primary)]">{row.topic}</td>
                          <td className="p-2 text-[var(--fg-secondary)]">
                            {formatMedicalTypography(row.coreTakeaway)}
                          </td>
                          <td className="p-2">
                            <span className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[11px] font-medium">
                              {row.coverageStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Theory Cards */}
            {lectureCards.map((card) => {
              const hasMultipleSubTopicsWithLadders =
                card.subTopics.length > 1 &&
                card.subTopics.some((s) => s.decisionLadders.length > 0)
              const inlineLinkedSlides = new Set(card.subTopics.flatMap((s) => s.inlineScans))
              const unlinkedCardScans = slideScans.filter(
                (sc) => sc.ownerCardId === card.id && !inlineLinkedSlides.has(sc.slideNumber),
              )
              const friendNote = store.friendNotes[card.id]
              const personalNote = store.personalNotes[card.id] ?? ''

              return (
                <article
                  key={card.id}
                  id={`card-${card.id}`}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-2xs space-y-4"
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-med text-xs font-bold text-[var(--accent-primary)]">
                          CARD {lecture.code}.{card.index}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                            card.tier === 1
                              ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                              : 'bg-[var(--bg-subtle)] text-[var(--fg-muted)]'
                          }`}
                        >
                          Tier {card.tier}
                        </span>
                        <span className="font-mono-med text-xs text-[var(--fg-muted)]">
                          [S:{card.slides.join(', ')}]
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[var(--fg-primary)] mt-1">
                        {card.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenNotes((prev) => ({ ...prev, [card.id]: !prev[card.id] }))
                      }
                      className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] cursor-pointer"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" />
                      <span>
                        Notes{personalNote || friendNote ? ' •' : ''}
                      </span>
                    </button>
                  </div>

                  {/* Zero-Echo Rule: show card-level clincher ONLY on single-entity cards */}
                  {!hasMultipleSubTopicsWithLadders && card.clincher && (
                    <div className="rounded-xl bg-[var(--accent-soft)]/55 border border-[var(--border-subtle)] px-3.5 py-2.5 text-xs text-[var(--fg-primary)]">
                      <strong className="font-semibold mr-1.5">Anchor Clincher:</strong>
                      <RichText
                        text={card.clincher}
                        glossary={glossary}
                        slideScans={slideScans}
                        onOpenScan={onOpenScan}
                      />
                    </div>
                  )}

                  {/* Numbered Sub-Topics */}
                  <div className="space-y-5">
                    {card.subTopics.map((sub) => {
                      const subScans = sub.inlineScans
                        .map((sNum) =>
                          slideScans.find(
                            (sc) => sc.lectureId === card.lectureId && sc.slideNumber === sNum,
                          ),
                        )
                        .filter((x): x is SlideScan => Boolean(x))

                      return (
                        <div
                          key={sub.id}
                          className="space-y-3 pl-0 sm:pl-2 border-l-0 sm:border-l-2 border-[var(--border-subtle)]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h4 className="text-sm font-bold text-[var(--fg-primary)]">
                              {sub.index}. {sub.title}
                              <span className="ml-2 font-mono-med text-[11px] font-normal text-[var(--fg-muted)]">
                                [S:{sub.slides.join(', ')}]
                              </span>
                            </h4>

                            {/* Auto-matched inline Scan S:xx buttons in ascending slide order */}
                            {subScans.length > 0 && (
                              <div className="no-print flex flex-wrap items-center gap-1.5">
                                {subScans.map((sc) => (
                                  <button
                                    key={sc.id}
                                    type="button"
                                    onClick={() => onOpenScan(sc)}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--fg-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] cursor-pointer"
                                  >
                                    <ImageIcon className="w-3 h-3 text-[var(--accent-primary)]" />
                                    <span>Scan S:{sc.slideNumber}</span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Source-Present Clinical Slots ONLY (never empty / N/A) */}
                          <div className="space-y-2.5">
                            {sub.slots.map((slot) => {
                              const visibleBullets = slot.bullets.filter((b) => {
                                if (studyFilter === 'tier1' && b.tier !== 1) return false
                                if (studyFilter === 'prof' && hasAnyAudio && !b.profRef) return false
                                return true
                              })
                              if (visibleBullets.length === 0) return null

                              return (
                                <div key={slot.category} className="space-y-1">
                                  <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--fg-muted)]">
                                    {slot.category}
                                  </div>
                                  <ul className="space-y-1.5 pl-4 list-disc marker:text-[var(--accent-primary)]">
                                    {visibleBullets.map((b) => (
                                      <li key={b.id} className="text-[13.5px] text-[var(--fg-primary)]">
                                        {b.badges && b.badges.length > 0 && (
                                          <span className="inline-flex flex-wrap gap-1 mr-1.5 align-baseline">
                                            {b.badges.map((bdg) => (
                                              <span
                                                key={bdg}
                                                className={`font-mono-med text-[10px] font-bold px-1.5 py-0.5 rounded border ${badgeStyle(
                                                  bdg,
                                                )}`}
                                              >
                                                {bdg}
                                              </span>
                                            ))}
                                          </span>
                                        )}

                                        {b.profRef && (
                                          <button
                                            type="button"
                                            onClick={() => onSeekAudio(card.lectureId, b.profRef!.timeSec)}
                                            className="no-print inline-flex items-center gap-1 mr-1.5 px-1.5 py-0.5 rounded text-[10.5px] font-mono-med font-semibold bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:underline cursor-pointer"
                                            title="Jump to professor voice timestamp"
                                          >
                                            <Volume2 className="w-3 h-3" />
                                            <span>[Prof @{b.profRef.label}]</span>
                                          </button>
                                        )}

                                        <RichText
                                          text={conciseMode && b.conciseText ? b.conciseText : b.text}
                                          glossary={glossary}
                                          slideScans={slideScans}
                                          onOpenScan={onOpenScan}
                                        />

                                        <span className="ml-1.5 font-mono-med text-[11px] text-[var(--fg-muted)]">
                                          [S:{b.slide}]
                                          {hasAnyAudio && !b.profRef ? ' (Slide-Only)' : ''}
                                        </span>

                                        {b.profOriginalNote && (
                                          <span className="no-print inline-block ml-1.5">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setOpenOrigQuote((p) => ({
                                                  ...p,
                                                  [b.id]: !p[b.id],
                                                }))
                                              }
                                              className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--fg-muted)] hover:text-[var(--fg-primary)] cursor-pointer"
                                            >
                                              {openOrigQuote[b.id] ? 'Hide Prof Phrase' : 'Prof Phrase'}
                                            </button>
                                            {openOrigQuote[b.id] && (
                                              <span
                                                dir="auto"
                                                className="block mt-1 px-2.5 py-1 rounded bg-[var(--bg-subtle)] text-xs text-[var(--fg-secondary)] border-l-2 border-[var(--accent-primary)]"
                                              >
                                                {b.profOriginalNote}
                                              </span>
                                            )}
                                          </span>
                                        )}
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              )
                            })}
                          </div>

                          {/* Source-Present Per-Entity Decision Ladders (0 forced on anatomy/basic science) */}
                          <DecisionLadderCard
                            ladders={sub.decisionLadders}
                            glossary={glossary}
                            slideScans={slideScans}
                            onOpenScan={onOpenScan}
                          />

                          {/* 100% Sub-Topic Parametric Motion / Slide-Occlusion Visual */}
                          {showVisuals && <ParametricVisual spec={sub.visual} />}
                        </div>
                      )
                    })}
                  </div>

                  {/* Optional Numbered [SA LIST] Enumeration (>= 4 items) */}
                  {card.saList && (
                    <div className="print-atomic rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--fg-primary)]">
                          <ListOrdered className="w-4 h-4 text-[var(--accent-primary)]" />
                          <span>
                            [SA LIST] {card.saList.title} (S:{card.saList.slide})
                          </span>
                        </div>
                      </div>
                      <ol className="mt-2 pl-5 list-decimal space-y-1 text-xs text-[var(--fg-primary)]">
                        {card.saList.items.map((item, idx) => (
                          <li key={idx}>
                            <RichText
                              text={item}
                              glossary={glossary}
                              slideScans={slideScans}
                              onOpenScan={onOpenScan}
                            />
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Collapsible Quick Table (Collapsed by default per Zero-Echo) */}
                  {card.quickTable && (
                    <div className="print-atomic rounded-xl border border-[var(--border-subtle)] overflow-hidden">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenTables((prev) => ({
                            ...prev,
                            [card.quickTable!.id]: !prev[card.quickTable!.id],
                          }))
                        }
                        className="w-full flex items-center justify-between px-3.5 py-2 bg-[var(--bg-subtle)] text-xs font-semibold text-[var(--fg-primary)] cursor-pointer"
                      >
                        <span>Quick Differential Table: {card.quickTable.title}</span>
                        {openTables[card.quickTable.id] ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {openTables[card.quickTable.id] && (
                        <div className="overflow-x-auto p-2 bg-[var(--bg-surface)]">
                          <table className="w-full text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-[var(--border-subtle)]">
                                {card.quickTable.headers.map((h) => (
                                  <th key={h} className="text-left p-2 font-semibold">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {card.quickTable.rows.map((r, rIdx) => (
                                <tr key={rIdx} className="border-b border-[var(--border-subtle)] last:border-0">
                                  {r.map((cell, cIdx) => (
                                    <td key={cIdx} className="p-2 text-[var(--fg-secondary)]">
                                      {formatMedicalTypography(cell)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Unlinked Footer Scans (auto-collapsed when all scans are linked inline) */}
                  {unlinkedCardScans.length > 0 && (
                    <div className="no-print flex flex-wrap gap-2 pt-1">
                      {unlinkedCardScans.map((sc) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => onOpenScan(sc)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border border-[var(--border-subtle)] bg-[var(--bg-subtle)] cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                          <span>Slide S:{sc.slideNumber}: {sc.title}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Distinct Delta Contrast / Dual-Truth [Shield] Box */}
                  <div className="print-atomic rounded-xl border border-[var(--shield-border)] bg-[var(--shield-bg)] p-3.5 text-xs text-[var(--shield-fg)] space-y-1.5">
                    <div className="flex items-center gap-1.5 font-bold">
                      {card.deltaTrap.kind === 'shield' ? (
                        <ShieldAlert className="w-4 h-4 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                      )}
                      <span>{card.deltaTrap.title}</span>
                    </div>
                    <p className="leading-relaxed">
                      <RichText
                        text={card.deltaTrap.body}
                        glossary={glossary}
                        slideScans={slideScans}
                        onOpenScan={onOpenScan}
                      />
                    </p>
                    {card.deltaTrap.shield && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        <div className="p-2 rounded bg-[var(--bg-surface)]/80 border border-[var(--shield-border)]">
                          <strong>Local Exam Key (S:{card.deltaTrap.shield.slide}):</strong>{' '}
                          {formatMedicalTypography(card.deltaTrap.shield.localExamKey)}
                        </div>
                        <div className="p-2 rounded bg-[var(--bg-surface)]/80 border border-[var(--shield-border)]">
                          <strong>International Guideline Standard:</strong>{' '}
                          {formatMedicalTypography(card.deltaTrap.shield.internationalStandard)}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Personal & Merged Friend Notes Drawer */}
                  {(openNotes[card.id] || friendNote) && (
                    <div className="no-print rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-3 space-y-2 text-xs">
                      {friendNote && (
                        <div className="p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                          <span className="font-semibold text-[var(--accent-primary)]">
                            {friendNote.author}&apos;s Note:
                          </span>{' '}
                          <span dir="auto" className="text-[var(--fg-primary)]">
                            {friendNote.text}
                          </span>
                        </div>
                      )}
                      {openNotes[card.id] && (
                        <div>
                          <label
                            htmlFor={`note-${card.id}`}
                            className="block font-semibold text-[var(--fg-secondary)] mb-1"
                          >
                            Your Personal Exam Note (UTF-8 Arabic / English supported)
                          </label>
                          <textarea
                            id={`note-${card.id}`}
                            dir="auto"
                            rows={2}
                            value={personalNote}
                            onChange={(e) => onSavePersonalNote(card.id, e.target.value)}
                            placeholder="Write your clinical mnemonic or professor hint..."
                            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs text-[var(--fg-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* STRICT XOR RETRIEVAL GATE: Written Case SA Rubric XOR [3-SEC CHECK] */}
                  {card.retrievalGate.kind === 'written-case' ? (
                    <div className="print-atomic rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)]/50 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-primary)]">
                          <Sparkles className="w-4 h-4" />
                          <span>WRITTEN CASE SHORT-ANSWER RUBRIC [S:{card.retrievalGate.slide}]</span>
                        </span>
                        {store.saScores[card.retrievalGate.id] && (
                          <span className="font-mono-med text-xs font-semibold px-2 py-0.5 rounded bg-[var(--success-bg)] text-[var(--success-fg)]">
                            Saved: {store.saScores[card.retrievalGate.id].scorePct}%
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--fg-primary)] leading-relaxed">
                        {formatMedicalTypography(card.retrievalGate.vignette)}
                      </p>
                      <p className="text-xs font-semibold text-[var(--fg-primary)]">
                        Prompt: {formatMedicalTypography(card.retrievalGate.prompt)}
                      </p>

                      <div className="no-print space-y-2">
                        <textarea
                          id={`sa-input-${card.retrievalGate.id}`}
                          rows={2}
                          value={saInputs[card.retrievalGate.id] ?? ''}
                          onChange={(e) =>
                            setSaInputs((prev) => ({
                              ...prev,
                              [card.retrievalGate.id]: e.target.value,
                            }))
                          }
                          placeholder="Type your concise written answer (abbreviations like ASA, PCI, ECG accepted)..."
                          className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--fg-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                        />
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              if (card.retrievalGate.kind !== 'written-case') return
                              const res = gradeWrittenCaseResponse(
                                saInputs[card.retrievalGate.id] ?? '',
                                card.retrievalGate.rubric,
                              )
                              setSaResults((prev) => ({ ...prev, [card.retrievalGate.id]: res }))
                              onRecordSaScore(card.retrievalGate.id, res.scorePct)
                            }}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--accent-primary)] text-white hover:opacity-95 cursor-pointer"
                          >
                            Grade Offline Rubric
                          </button>
                        </div>
                      </div>

                      {saResults[card.retrievalGate.id] && (
                        <div className="no-print rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2 text-xs">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-bold">
                              Offline Rubric Score: {saResults[card.retrievalGate.id].scorePct}%
                            </span>
                            <div className="flex items-center gap-1">
                              <span className="text-[11px] text-[var(--fg-muted)] mr-1">
                                Self-Override:
                              </span>
                              {(['correct', 'partial', 'missed'] as const).map((ov) => (
                                <button
                                  key={ov}
                                  type="button"
                                  onClick={() => {
                                    const pct = ov === 'correct' ? 100 : ov === 'partial' ? 60 : 0
                                    onRecordSaScore(card.retrievalGate.id, pct, ov)
                                  }}
                                  className="px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[11px] capitalize hover:border-[var(--accent-primary)] cursor-pointer"
                                >
                                  {ov}
                                </button>
                              ))}
                            </div>
                          </div>
                          <ul className="space-y-1">
                            {saResults[card.retrievalGate.id].breakdown.map((pt) => (
                              <li key={pt.pointId} className="flex items-center gap-2">
                                <span
                                  className={`font-mono-med text-[10px] font-bold px-1.5 py-0.5 rounded ${
                                    pt.status === 'matched'
                                      ? 'bg-[var(--success-bg)] text-[var(--success-fg)]'
                                      : pt.status === 'contradicted'
                                        ? 'bg-[var(--danger-bg)] text-[var(--danger-fg)]'
                                        : 'bg-[var(--bg-subtle)] text-[var(--fg-muted)]'
                                  }`}
                                >
                                  {pt.status.toUpperCase()}
                                </span>
                                <span>{pt.concept}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="pt-1.5 border-t border-[var(--border-subtle)] text-[var(--fg-secondary)]">
                            <strong>Model Key:</strong>{' '}
                            {formatMedicalTypography(card.retrievalGate.modelAnswer)}
                          </div>
                        </div>
                      )}

                      <div className="hidden print-only-reveal text-xs pt-1 border-t border-slate-300">
                        <strong>Model Answer Key:</strong>{' '}
                        {formatMedicalTypography(card.retrievalGate.modelAnswer)}
                      </div>
                    </div>
                  ) : (
                    <div className="print-atomic rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="min-w-0 flex-1">
                        <span className="font-mono-med font-bold text-[var(--accent-primary)] mr-2">
                          [3-SEC CHECK S:{card.retrievalGate.slide}]
                        </span>
                        <span className="font-medium text-[var(--fg-primary)]">
                          {formatMedicalTypography(card.retrievalGate.question)}
                        </span>
                        {revealedThreeSec[card.retrievalGate.id] && (
                          <div className="mt-1.5 pt-1.5 border-t border-[var(--border-subtle)] text-[var(--fg-primary)] font-semibold">
                            → {formatMedicalTypography(card.retrievalGate.answer)}
                          </div>
                        )}
                        <div className="hidden print-only-reveal mt-1 font-semibold">
                          → {formatMedicalTypography(card.retrievalGate.answer)}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setRevealedThreeSec((prev) => ({
                            ...prev,
                            [card.retrievalGate.id]: !prev[card.retrievalGate.id],
                          }))
                          onCompleteThreeSec(card.retrievalGate.id)
                        }}
                        className="no-print inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] font-medium text-[var(--fg-primary)] hover:border-[var(--accent-primary)] cursor-pointer shrink-0"
                      >
                        {store.completedThreeSecIds.includes(card.retrievalGate.id) ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success-fg)]" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                        )}
                        <span>
                          {revealedThreeSec[card.retrievalGate.id] ? 'Hide Answer' : 'Reveal'}
                        </span>
                      </button>
                    </div>
                  )}
                </article>
              )
            })}
          </section>
        )
      })}
    </div>
  )
}
