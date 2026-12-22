import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  Flame,
  HelpCircle,
  KeyRound,
  Printer,
  RotateCcw,
  ShieldAlert,
  Timer,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type {
  ErrorTaxonomyTag,
  Lecture,
  McqItem,
  PastExamItem,
  SlideScan,
  UserStudyStore,
} from '../types/schema.ts'
import { computeExamDayUrgency } from '../utils/fsrs.ts'
import { formatMedicalTypography, resolveAssetUrl } from '../utils/richTextParser.ts'
import { RichText } from './RichText.tsx'

interface PracticeTabProps {
  lectures: Lecture[]
  qbank: McqItem[]
  pastExams: PastExamItem[]
  slideScans: SlideScan[]
  store: UserStudyStore
  onGradeMcq: (
    itemId: string,
    isCorrect: boolean,
    confidence: 'sure' | 'guessed',
    errorTag?: ErrorTaxonomyTag,
  ) => void
  onOpenScan: (scan: SlideScan) => void
}

type PracticeMode = 'qbank' | 'past' | 'mock' | 'study-key'
type QueueFilter = 'all' | 'urgent-fsrs' | 'red-zone' | 'lucky-blindspots'

const ERROR_TAGS: ErrorTaxonomyTag[] = [
  'Forgot Fact',
  'Misread Stem',
  'Confused Evil-Twin',
  'Local Prof Key Trap',
]

export function PracticeTab({
  lectures,
  qbank,
  pastExams,
  slideScans,
  store,
  onGradeMcq,
  onOpenScan,
}: PracticeTabProps) {
  const [mode, setMode] = useState<PracticeMode>('qbank')
  const [queueFilter, setQueueFilter] = useState<QueueFilter>('all')
  const [confidence, setConfidence] = useState<'sure' | 'guessed'>('sure')
  const [cursor, setCursor] = useState(0)
  // Smart Queue Lock: lock the active itemId while answered until Next [N] is pressed
  const [lockedItemId, setLockedItemId] = useState<string | null>(null)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [showExternalPast, setShowExternalPast] = useState(false)
  const [revealedPastIds, setRevealedPastIds] = useState<Record<string, boolean>>({})
  const [dimDistractors, setDimDistractors] = useState(false)

  // Timed Mock Simulator state (ref-safe 00:00 auto-grade)
  const [mockRunning, setMockRunning] = useState(false)
  const [mockSubmitted, setMockSubmitted] = useState(false)
  const [mockSecondsLeft, setMockSecondsLeft] = useState(0)
  const [mockTotalSeconds, setMockTotalSeconds] = useState(0)
  const [mockAnswers, setMockAnswers] = useState<Record<string, number>>({})
  const mockAnswersRef = useRef<Record<string, number>>({})
  mockAnswersRef.current = mockAnswers

  const filteredQueue = useMemo(() => {
    const withUrgency = qbank.map((q) => {
      const state = store.fsrs[q.id]
      const urgency = computeExamDayUrgency(state, q.tier, store.examDateIso)
      return { q, state, ...urgency }
    })

    let list = withUrgency
    if (queueFilter === 'red-zone') {
      list = withUrgency.filter(
        (x) =>
          x.state?.quadrant === 'hypercorrection' || x.state?.quadrant === 'known-gap',
      )
    } else if (queueFilter === 'lucky-blindspots') {
      list = withUrgency.filter((x) => x.state?.quadrant === 'lucky-blindspot')
    } else if (queueFilter === 'urgent-fsrs') {
      list = [...withUrgency].sort((a, b) => b.urgencyScore - a.urgencyScore)
    }

    const mapped = list.map((x) => x.q)
    // Preserve locked item in view even if its FSRS state just changed!
    if (lockedItemId && !mapped.some((m) => m.id === lockedItemId)) {
      const lockedObj = qbank.find((q) => q.id === lockedItemId)
      if (lockedObj) return [lockedObj, ...mapped]
    }
    return mapped
  }, [qbank, queueFilter, store.fsrs, store.examDateIso, lockedItemId])

  const activeQuestion = useMemo(() => {
    if (lockedItemId) {
      const found = qbank.find((q) => q.id === lockedItemId)
      if (found) return found
    }
    if (filteredQueue.length === 0) return undefined
    return filteredQueue[cursor % filteredQueue.length]
  }, [lockedItemId, qbank, filteredQueue, cursor])

  // Timed Mock Countdown with deterministic 00:00 auto-grade
  useEffect(() => {
    if (!mockRunning || mockSubmitted) return
    const timer = window.setInterval(() => {
      setMockSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          setMockRunning(false)
          setMockSubmitted(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [mockRunning, mockSubmitted])

  const handleChooseOption = (optIdx: number) => {
    if (!activeQuestion || selectedOption !== null) return
    setSelectedOption(optIdx)
    setLockedItemId(activeQuestion.id)
    const isCorrect = optIdx === activeQuestion.correctIndex
    onGradeMcq(activeQuestion.id, isCorrect, confidence)
  }

  const handleToggleGuessedPostAnswer = () => {
    if (!activeQuestion || selectedOption === null) return
    const nextConf = confidence === 'guessed' ? 'sure' : 'guessed'
    setConfidence(nextConf)
    onGradeMcq(
      activeQuestion.id,
      selectedOption === activeQuestion.correctIndex,
      nextConf,
      store.fsrs[activeQuestion.id]?.errorTag,
    )
  }

  const handleNextQuestion = () => {
    setLockedItemId(null)
    setSelectedOption(null)
    setConfidence('sure')
    setCursor((prev) => prev + 1)
  }

  // Modal-safe Practice Hotkeys: A-E / 1-5 / S / G / N
  useEffect(() => {
    if (mode !== 'qbank') return
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable ||
          target.closest('[role="dialog"]'))
      ) {
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return

      const key = e.key.toUpperCase()
      if (['A', 'B', 'C', 'D', 'E'].includes(key) && activeQuestion && selectedOption === null) {
        const idx = key.charCodeAt(0) - 65
        if (idx < activeQuestion.options.length) {
          e.preventDefault()
          handleChooseOption(idx)
        }
      } else if (['1', '2', '3', '4', '5'].includes(key) && activeQuestion && selectedOption === null) {
        const idx = Number(key) - 1
        if (idx < activeQuestion.options.length) {
          e.preventDefault()
          handleChooseOption(idx)
        }
      } else if (key === 'S' && selectedOption === null) {
        e.preventDefault()
        setConfidence('sure')
      } else if (key === 'G') {
        e.preventDefault()
        if (selectedOption === null) setConfidence('guessed')
        else handleToggleGuessedPostAnswer()
      } else if (key === 'N' && selectedOption !== null) {
        e.preventDefault()
        handleNextQuestion()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // 4-Quadrant & Error Diagnosis Stats
  const stats = useMemo(() => {
    let mastery = 0
    let lucky = 0
    let hyper = 0
    let gap = 0
    const errorCounts: Record<ErrorTaxonomyTag, number> = {
      'Forgot Fact': 0,
      'Misread Stem': 0,
      'Confused Evil-Twin': 0,
      'Local Prof Key Trap': 0,
    }
    for (const q of qbank) {
      const st = store.fsrs[q.id]
      if (!st) continue
      if (st.quadrant === 'mastery') mastery++
      else if (st.quadrant === 'lucky-blindspot') lucky++
      else if (st.quadrant === 'hypercorrection') hyper++
      else gap++
      if (st.errorTag) errorCounts[st.errorTag]++
    }
    return { mastery, lucky, hyper, gap, errorCounts }
  }, [qbank, store.fsrs])

  const startMockExam = () => {
    const totalSecs = Math.max(90, qbank.length * 75)
    setMockAnswers({})
    setMockTotalSeconds(totalSecs)
    setMockSecondsLeft(totalSecs)
    setMockSubmitted(false)
    setMockRunning(true)
  }

  const visiblePast = pastExams.filter((p) => showExternalPast || !p.externalScope)
  const activeScan = activeQuestion?.imageScanId
    ? slideScans.find((s) => s.id === activeQuestion.imageScanId)
    : undefined

  return (
    <div className="space-y-5">
      {/* Header & Mode Switcher */}
      <section className="no-print rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold tracking-tight text-[var(--fg-primary)]">
              Written Q-Bank, Metacognitive FSRS-5 &amp; Honest Past Vault
            </h1>
            <p className="text-xs text-[var(--fg-muted)]">
              Hotkeys: 1–5 / A–E answer • [S] Sure • [G] Mark Guessed • [N] Next Question
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'qbank', label: `Syllabus Q-Bank (${qbank.length})` },
              { id: 'past', label: `Honest Past Vault (${pastExams.length})` },
              { id: 'mock', label: 'Timed Board Mock' },
              { id: 'study-key', label: 'Study Key & Print Q&A' },
            ].map((tab) => (
              <button
                key={tab.id}
                id={`practice-mode-${tab.id}`}
                type="button"
                onClick={() => setMode(tab.id as PracticeMode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  mode === tab.id
                    ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--fg-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 4-Quadrant Calibration Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2.5 rounded-xl bg-[var(--danger-bg)]/80 border border-[var(--danger-fg)]/20">
            <div className="font-bold text-[var(--danger-fg)]">
              Hypercorrection #1: {stats.hyper}
            </div>
            <div className="text-[11px] opacity-80">Wrong + Sure (Top Priority)</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--shield-bg)] border border-[var(--shield-border)]">
            <div className="font-bold text-[var(--shield-fg)]">
              Lucky Blindspot #2: {stats.lucky}
            </div>
            <div className="text-[11px] opacity-80">Right + Guessed ?</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)]">
            <div className="font-bold text-[var(--fg-primary)]">Known Gap: {stats.gap}</div>
            <div className="text-[11px] text-[var(--fg-muted)]">Wrong + Guessed</div>
          </div>
          <div className="p-2.5 rounded-xl bg-[var(--success-bg)] border border-[var(--success-fg)]/20">
            <div className="font-bold text-[var(--success-fg)]">Mastered: {stats.mastery}</div>
            <div className="text-[11px] opacity-80">Right + Sure</div>
          </div>
        </div>
      </section>

      {/* MODE 1: INTERACTIVE SYLLABUS Q-BANK */}
      {mode === 'qbank' && (
        <div className="space-y-4">
          <div className="no-print flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'all', label: 'All Questions' },
                { id: 'urgent-fsrs', label: 'Exam-Horizon FSRS Queue' },
                { id: 'red-zone', label: `My Red Zone (${stats.hyper + stats.gap})` },
                { id: 'lucky-blindspots', label: `Lucky Blindspots (${stats.lucky})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setQueueFilter(f.id as QueueFilter)
                    setLockedItemId(null)
                    setSelectedOption(null)
                    setCursor(0)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                    queueFilter === f.id
                      ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] text-[var(--fg-primary)] font-semibold'
                      : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--fg-secondary)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Pre-Answer Confidence Selector */}
            <div className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs">
              <span className="px-1.5 text-[var(--fg-muted)]">Confidence:</span>
              <button
                type="button"
                onClick={() => setConfidence('sure')}
                className={`px-2.5 py-0.5 rounded font-semibold cursor-pointer ${
                  confidence === 'sure'
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'text-[var(--fg-secondary)]'
                }`}
              >
                Sure [S]
              </button>
              <button
                type="button"
                onClick={() => setConfidence('guessed')}
                className={`px-2.5 py-0.5 rounded font-semibold cursor-pointer ${
                  confidence === 'guessed'
                    ? 'bg-amber-600 text-white'
                    : 'text-[var(--fg-secondary)]'
                }`}
              >
                Guessed ? [G]
              </button>
            </div>
          </div>

          {activeQuestion ? (
            <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fg-muted)] font-mono-med">
                <span>
                  {activeQuestion.lectureId.toUpperCase()} • Tier {activeQuestion.tier} • [S:
                  {activeQuestion.slide}]
                </span>
                <span>
                  Projected Exam-Day Recall:{' '}
                  {Math.round(
                    computeExamDayUrgency(
                      store.fsrs[activeQuestion.id],
                      activeQuestion.tier,
                      store.examDateIso,
                    ).projectedExamR * 100,
                  )}
                  %
                </span>
              </div>

              {/* Exam-Neutral Stem (Glossary Disabled, Negative Qualifiers Bold-Underlined) */}
              <div className="text-sm sm:text-[15px] font-medium text-[var(--fg-primary)] leading-relaxed">
                <RichText text={activeQuestion.stem} examNeutral />
              </div>

              {/* Visual MCQ Linked Slide Figure */}
              {activeScan && (
                <div
                  onClick={() => onOpenScan(activeScan)}
                  className="rounded-xl bg-slate-950 p-3 flex items-center justify-center cursor-pointer max-h-64"
                >
                  <img
                    src={resolveAssetUrl(activeScan.imageUrl)}
                    alt={activeScan.title}
                    className="max-h-56 w-auto object-contain"
                  />
                </div>
              )}

              {/* Answer Options */}
              <div className="space-y-2">
                {activeQuestion.options.map((opt, idx) => {
                  const answered = selectedOption !== null
                  const isChosen = selectedOption === idx
                  const isRight = idx === activeQuestion.correctIndex

                  let cls =
                    'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/45 hover:border-[var(--accent-primary)] text-[var(--fg-primary)]'
                  if (answered) {
                    if (isRight) {
                      cls =
                        'border-[var(--success-fg)] bg-[var(--success-bg)] text-[var(--success-fg)] font-semibold'
                    } else if (isChosen) {
                      cls =
                        'border-[var(--danger-fg)] bg-[var(--danger-bg)] text-[var(--danger-fg)]'
                    } else {
                      cls =
                        'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--fg-muted)] opacity-75'
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={answered}
                      onClick={() => handleChooseOption(idx)}
                      className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-all flex items-baseline gap-2.5 cursor-pointer ${cls}`}
                    >
                      <span className="font-mono-med font-bold shrink-0">
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="flex-1">{formatMedicalTypography(opt)}</span>
                    </button>
                  )
                })}
              </div>

              {/* Post-Answer Grading Feedback, 1-Tap Error Taxonomy & Smart Queue Next [N] */}
              {selectedOption !== null && (
                <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-subtle)]/65 p-4 space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-sm">
                      {selectedOption === activeQuestion.correctIndex ? (
                        <span className="inline-flex items-center gap-1.5 text-[var(--success-fg)]">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>
                            Correct (
                            {confidence === 'guessed'
                              ? 'Flagged as Lucky Blindspot #2'
                              : 'Solid Mastery'}
                            )
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[var(--danger-fg)]">
                          <AlertCircle className="w-4 h-4" />
                          <span>
                            Incorrect (
                            {confidence === 'sure'
                              ? 'Hypercorrection #1 — High-Yield Trap!'
                              : 'Known Gap'}
                            )
                          </span>
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleToggleGuessedPostAnswer}
                        className="px-2.5 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] font-medium hover:border-[var(--accent-primary)] cursor-pointer"
                      >
                        {confidence === 'guessed' ? 'Marked Guessed [G]' : 'Mark Guessed [G]'}
                      </button>
                      <button
                        id="btn-next-question"
                        type="button"
                        onClick={handleNextQuestion}
                        className="px-3.5 py-1 rounded-lg font-bold bg-[var(--accent-primary)] text-white hover:opacity-95 cursor-pointer"
                      >
                        Next Question [N] →
                      </button>
                    </div>
                  </div>

                  {/* 1-Tap Error Diagnosis on Missed Questions */}
                  {selectedOption !== activeQuestion.correctIndex && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="font-semibold text-[var(--fg-secondary)] mr-1">
                        1-Tap Error Diagnosis:
                      </span>
                      {ERROR_TAGS.map((tag) => {
                        const activeTag = store.fsrs[activeQuestion.id]?.errorTag === tag
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() =>
                              onGradeMcq(activeQuestion.id, false, confidence, tag)
                            }
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-medium cursor-pointer ${
                              activeTag
                                ? 'bg-[var(--danger-fg)] text-white border-[var(--danger-fg)]'
                                : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--fg-secondary)]'
                            }`}
                          >
                            {tag}
                          </button>
                        )
                      })}
                    </div>
                  )}

                  <p className="text-[var(--fg-primary)] leading-relaxed">
                    <strong>Explanation:</strong>{' '}
                    {formatMedicalTypography(activeQuestion.explanation)}
                  </p>

                  <ul className="space-y-1 text-[var(--fg-secondary)]">
                    {activeQuestion.optionRationales.map((rat, rIdx) => (
                      <li key={rIdx}>
                        <strong>{String.fromCharCode(65 + rIdx)}:</strong>{' '}
                        {formatMedicalTypography(rat)}
                      </li>
                    ))}
                  </ul>

                  {activeQuestion.shieldNote && (
                    <div className="p-2.5 rounded-lg bg-[var(--shield-bg)] border border-[var(--shield-border)] text-[var(--shield-fg)]">
                      <strong>Dual-Truth [Shield]:</strong>{' '}
                      {formatMedicalTypography(activeQuestion.shieldNote)}
                    </div>
                  )}
                </div>
              )}
            </article>
          ) : (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center text-xs text-[var(--fg-muted)]">
              No items currently match this filter. Switch back to &quot;All Questions&quot; to continue practicing.
            </div>
          )}

          {/* Error Diagnosis Breakdown */}
          {(stats.hyper + stats.gap > 0) && (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs">
              <div className="font-bold text-[var(--fg-primary)] mb-2">
                Error Taxonomy Breakdown
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ERROR_TAGS.map((tag) => (
                  <div
                    key={tag}
                    className="p-2 rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex items-center justify-between"
                  >
                    <span>{tag}</span>
                    <span className="font-mono-med font-bold">{stats.errorCounts[tag]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 2: HONEST PAST EXAM VAULT */}
      {mode === 'past' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs">
            <div className="text-[var(--fg-secondary)]">
              <strong>Zero-Fabrication Past Policy:</strong> Multi-option past questions stay verbatim; 1-line student recalls remain honest click-to-reveal pearls with zero fake distractors.
            </div>
            {pastExams.some((p) => p.externalScope) && (
              <button
                type="button"
                onClick={() => setShowExternalPast((v) => !v)}
                className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-medium cursor-pointer"
              >
                {showExternalPast ? 'Hide Out-of-Syllabus' : 'Show Out-of-Syllabus'}
              </button>
            )}
          </div>

          {visiblePast.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center space-y-2">
              <HelpCircle className="w-7 h-7 text-[var(--fg-muted)] mx-auto" />
              <div className="text-sm font-bold text-[var(--fg-primary)]">
                No Past Exam Papers Uploaded for This Scope Yet
              </div>
              <p className="text-xs text-[var(--fg-muted)] max-w-md mx-auto">
                Per P0.2 Zero Fabrication, APEX CROWN never invents fake past-paper questions. Upload any past written exam PDF, Word bank, or student recall sheet to populate this vault automatically.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visiblePast.map((item) => {
                const open = Boolean(revealedPastIds[item.id])
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-med font-bold px-2 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--fg-primary)]">
                          {item.yearLabel}
                        </span>
                        <span className="uppercase font-mono-med text-[10.5px] text-[var(--fg-muted)]">
                          {item.kind}
                        </span>
                        {item.highFreqCount && item.highFreqCount >= 2 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--danger-bg)] text-[var(--danger-fg)] font-bold">
                            <Flame className="w-3 h-3" />
                            [High-Freq x{item.highFreqCount}]
                          </span>
                        )}
                      </div>
                      {item.slide && (
                        <span className="font-mono-med text-[var(--fg-muted)]">
                          [S:{item.slide}]
                        </span>
                      )}
                    </div>

                    <p className="text-sm font-semibold text-[var(--fg-primary)]">
                      {formatMedicalTypography(item.stem)}
                    </p>

                    {item.options && (
                      <ul className="space-y-1 pl-4">
                        {item.options.map((opt, idx) => (
                          <li
                            key={idx}
                            className={
                              open && idx === item.correctIndex
                                ? 'font-bold text-[var(--success-fg)]'
                                : 'text-[var(--fg-secondary)]'
                            }
                          >
                            {String.fromCharCode(65 + idx)}) {formatMedicalTypography(opt)}
                          </li>
                        ))}
                      </ul>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setRevealedPastIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                      }
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] font-semibold cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{open ? 'Hide Official Key' : 'Reveal Official Key'}</span>
                    </button>

                    {open && (
                      <div className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] space-y-1.5">
                        <div>
                          <strong>Verified Key:</strong>{' '}
                          {formatMedicalTypography(item.revealAnswer)}
                        </div>
                        {item.shieldReconciliation && (
                          <div className="p-2 rounded bg-[var(--shield-bg)] border border-[var(--shield-border)] text-[var(--shield-fg)] flex items-start gap-1.5">
                            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{formatMedicalTypography(item.shieldReconciliation)}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* MODE 3: TIMED BOARD MOCK SIMULATOR */}
      {mode === 'mock' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Timer className="w-5 h-5 text-[var(--accent-primary)]" />
              <div>
                <h2 className="text-sm font-bold text-[var(--fg-primary)]">
                  Timed Written Board Mock ({qbank.length} Vignettes)
                </h2>
                <p className="text-xs text-[var(--fg-muted)]">
                  Deterministic 00:00 auto-submit • Pacing &amp; per-lecture weakness report
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {mockRunning && (
                <span className="font-mono-med text-sm font-bold px-3 py-1 rounded-lg bg-[var(--danger-bg)] text-[var(--danger-fg)] inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {Math.floor(mockSecondsLeft / 60)
                    .toString()
                    .padStart(2, '0')}
                  :{(mockSecondsLeft % 60).toString().padStart(2, '0')}
                </span>
              )}
              {!mockRunning ? (
                <button
                  type="button"
                  onClick={startMockExam}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-[var(--accent-primary)] text-white cursor-pointer"
                >
                  {mockSubmitted ? 'Retake Mock Exam' : 'Start Timed Mock'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMockRunning(false)
                    setMockSubmitted(true)
                  }}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-[var(--fg-primary)] text-[var(--bg-surface)] cursor-pointer"
                >
                  Submit &amp; Grade Now
                </button>
              )}
            </div>
          </div>

          {(mockRunning || mockSubmitted) && (
            <div className="space-y-3">
              {mockSubmitted && (
                <div className="rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 space-y-2 text-xs">
                  {(() => {
                    const correctCount = qbank.filter(
                      (q) => mockAnswers[q.id] === q.correctIndex,
                    ).length
                    const elapsed = Math.max(1, mockTotalSeconds - mockSecondsLeft)
                    const secPerQ = Math.round(elapsed / Math.max(1, qbank.length))
                    return (
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[var(--fg-primary)]">
                          Final Score: {correctCount} / {qbank.length} (
                          {Math.round((correctCount / Math.max(1, qbank.length)) * 100)}%)
                        </span>
                        <span className="font-mono-med text-[var(--fg-secondary)]">
                          Pacing: {secPerQ}s / question
                        </span>
                      </div>
                    )
                  })()}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {lectures.map((lec) => {
                      const lQs = qbank.filter((q) => q.lectureId === lec.id)
                      const lRight = lQs.filter((q) => mockAnswers[q.id] === q.correctIndex).length
                      return (
                        <div
                          key={lec.id}
                          className="p-2 rounded-lg bg-[var(--bg-subtle)] flex items-center justify-between"
                        >
                          <span className="font-medium">
                            {lec.code}: {lec.title}
                          </span>
                          <span className="font-mono-med font-bold">
                            {lRight}/{lQs.length}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {qbank.map((q, qIdx) => (
                <div
                  key={q.id}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2.5 text-xs"
                >
                  <div className="font-bold text-[var(--fg-primary)]">
                    Q{qIdx + 1}. <RichText text={q.stem} examNeutral />
                  </div>
                  <div className="space-y-1.5">
                    {q.options.map((opt, oIdx) => {
                      const picked = mockAnswers[q.id] === oIdx
                      const isRight = q.correctIndex === oIdx
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          disabled={mockSubmitted}
                          onClick={() =>
                            setMockAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                          }
                          className={`w-full text-left p-2.5 rounded-lg border cursor-pointer ${
                            mockSubmitted
                              ? isRight
                                ? 'bg-[var(--success-bg)] border-[var(--success-fg)] text-[var(--success-fg)] font-semibold'
                                : picked
                                  ? 'bg-[var(--danger-bg)] border-[var(--danger-fg)] text-[var(--danger-fg)]'
                                  : 'border-[var(--border-subtle)] opacity-70'
                              : picked
                                ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] font-semibold'
                                : 'border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]'
                          }`}
                        >
                          {String.fromCharCode(65 + oIdx)}) {formatMedicalTypography(opt)}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODE 4: 1-CLICK SHOW ALL ANSWERS STUDY KEY + PRINT Q&A */}
      {mode === 'study-key' && (
        <div className="space-y-4">
          <div className="no-print rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-[var(--fg-primary)]">
              <KeyRound className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>Rapid Answer Key Review ({qbank.length} Solved Items)</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDimDistractors((d) => !d)}
                className="px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] font-medium cursor-pointer"
              >
                {dimDistractors ? 'Show Full Distractors' : 'Hide / Dim Distractors'}
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white font-semibold cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Q&amp;A Key</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {qbank.map((q, idx) => (
              <article
                key={q.id}
                className="print-atomic rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between text-[11px] font-mono-med text-[var(--fg-muted)]">
                  <span>
                    Q{idx + 1} • {q.lectureId.toUpperCase()}
                  </span>
                  <span>[S:{q.slide}]</span>
                </div>
                <div className="text-sm font-semibold text-[var(--fg-primary)]">
                  <RichText text={q.stem} examNeutral />
                </div>
                <ul className="space-y-1">
                  {q.options.map((opt, oIdx) => {
                    const isRight = oIdx === q.correctIndex
                    if (dimDistractors && !isRight) return null
                    return (
                      <li
                        key={oIdx}
                        className={`p-2 rounded-lg ${
                          isRight
                            ? 'bg-[var(--success-bg)] text-[var(--success-fg)] font-bold border border-[var(--success-fg)]/30'
                            : 'text-[var(--fg-secondary)]'
                        }`}
                      >
                        {String.fromCharCode(65 + oIdx)}) {formatMedicalTypography(opt)}
                      </li>
                    )
                  })}
                </ul>
                <div className="pt-1 text-[var(--fg-secondary)]">
                  <strong>Rationale:</strong> {formatMedicalTypography(q.explanation)}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {mode === 'qbank' && cursor > 0 && (
        <div className="no-print flex justify-end">
          <button
            type="button"
            onClick={() => {
              setLockedItemId(null)
              setSelectedOption(null)
              setCursor(0)
            }}
            className="inline-flex items-center gap-1 text-xs text-[var(--fg-muted)] hover:text-[var(--fg-primary)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Session Queue Position</span>
          </button>
        </div>
      )}
    </div>
  )
}
