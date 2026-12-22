import {
  Calendar,
  Columns2,
  Download,
  FileCode,
  FileSpreadsheet,
  FileText,
  Printer,
  Search,
  Share2,
  Sliders,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import type {
  EntityDecisionLadder,
  Lecture,
  McqItem,
  TheoryCard,
  UserStudyStore,
} from '../types/schema.ts'
import {
  buildAnkiTsv,
  buildMarkdownExport,
  buildOfflineHtmlExport,
  buildOpenXmlDocxBytes,
  exportFriendNotesPayload,
  formatLadderSummaryPlain,
  LADDER_LABELS,
  LADDER_ORDER,
  mergeFriendNotesIntoStore,
  triggerBrowserDownload,
} from '../utils/exporters.ts'
import { formatMedicalTypography, stripRichTextMarkup } from '../utils/richTextParser.ts'

export function CommandJumpModal({
  isOpen,
  onClose,
  cards,
  qbank,
  onJumpToCard,
  onSwitchToPractice,
}: {
  isOpen: boolean
  onClose: () => void
  cards: TheoryCard[]
  qbank: McqItem[]
  onJumpToCard: (card: TheoryCard) => void
  onSwitchToPractice: () => void
}) {
  const [query, setQuery] = useState('')

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { cards: cards.slice(0, 6), mcqs: qbank.slice(0, 3) }
    return {
      cards: cards
        .filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.subTopics.some(
              (s) =>
                s.title.toLowerCase().includes(q) ||
                s.slots.some((sl) =>
                  sl.bullets.some((b) => b.text.toLowerCase().includes(q)),
                ),
            ),
        )
        .slice(0, 8),
      mcqs: qbank.filter((m) => m.stem.toLowerCase().includes(q)).slice(0, 4),
    }
  }, [query, cards, qbank])

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump Search"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-start justify-center pt-16 p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border-subtle)]">
          <Search className="w-4 h-4 text-[var(--accent-primary)]" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search diseases, slides, cutoffs, decision ladders, MCQs..."
            className="flex-1 bg-transparent text-sm text-[var(--fg-primary)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-3 space-y-3 text-xs">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--fg-muted)] px-2 mb-1">
              Theory Cards
            </div>
            {matches.cards.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onJumpToCard(c)
                  onClose()
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--bg-subtle)] flex items-center justify-between gap-2 cursor-pointer"
              >
                <span className="font-semibold text-[var(--fg-primary)]">{c.title}</span>
                <span className="font-mono-med text-[var(--fg-muted)]">
                  {c.lectureId.toUpperCase()} [S:{c.slides.join(',')}]
                </span>
              </button>
            ))}
          </div>

          {matches.mcqs.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[var(--fg-muted)] px-2 mb-1">
                Q-Bank Vignettes
              </div>
              {matches.mcqs.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    onSwitchToPractice()
                    onClose()
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--bg-subtle)] truncate text-[var(--fg-secondary)] cursor-pointer"
                >
                  {stripRichTextMarkup(m.stem, false)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function ToolsDrawerModal({
  isOpen,
  onClose,
  theme,
  onChangeTheme,
  fontScale,
  onChangeFontScale,
  cards,
  store,
  onUpdateStore,
}: {
  isOpen: boolean
  onClose: () => void
  theme: 'light' | 'sepia' | 'dark'
  onChangeTheme: (t: 'light' | 'sepia' | 'dark') => void
  fontScale: number
  onChangeFontScale: (scale: number) => void
  cards: TheoryCard[]
  store: UserStudyStore
  onUpdateStore: (next: UserStudyStore) => void
}) {
  const allLadders: EntityDecisionLadder[] = useMemo(
    () => cards.flatMap((c) => c.subTopics.flatMap((s) => s.decisionLadders)),
    [cards],
  )
  const [leftLadderId, setLeftLadderId] = useState(allLadders[0]?.id ?? '')
  const [rightLadderId, setRightLadderId] = useState(allLadders[1]?.id ?? allLadders[0]?.id ?? '')
  const [speaking, setSpeaking] = useState(false)
  const [peerAuthor, setPeerAuthor] = useState('')
  const [mergeJsonText, setMergeJsonText] = useState('')
  const [mergeFeedback, setMergeFeedback] = useState('')

  if (!isOpen) return null

  const leftLadder = allLadders.find((l) => l.id === leftLadderId) ?? allLadders[0]
  const rightLadder = allLadders.find((l) => l.id === rightLadderId) ?? allLadders[1] ?? allLadders[0]

  const toggleCommuteTts = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const script = cards
      .map((c) => {
        const laddersText = c.subTopics
          .flatMap((s) => s.decisionLadders)
          .map((l) => `${l.entityName}: ${formatLadderSummaryPlain(l)}`)
          .join('. ')
        return `${c.title}. ${laddersText}. Trap: ${stripRichTextMarkup(c.deltaTrap.body, false)}`
      })
      .join('. Next card: ')
    const utter = new SpeechSynthesisUtterance(script)
    utter.rate = 1.02
    utter.onend = () => setSpeaking(false)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utter)
    setSpeaking(true)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Study Tools & Settings Drawer"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg h-full bg-[var(--bg-elevated)] border-l border-[var(--border-strong)] p-5 overflow-y-auto space-y-5 text-xs"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg-primary)]">
            <Sliders className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Study Tools, Comparator &amp; Notes Sync</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Theme & Typography Scale */}
        <div className="space-y-2.5">
          <div className="font-bold text-[var(--fg-primary)]">Reading Surface &amp; Root Font Scale</div>
          <div className="grid grid-cols-3 gap-2">
            {(['light', 'sepia', 'dark'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => onChangeTheme(t)}
                className={`py-2 rounded-lg border font-semibold capitalize cursor-pointer ${
                  theme === t
                    ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                    : 'bg-[var(--bg-subtle)] text-[var(--fg-secondary)] border-[var(--border-subtle)]'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[var(--fg-muted)]">Font Scale:</span>
            {[90, 100, 110, 120].map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => onChangeFontScale(sc)}
                className={`px-2.5 py-1 rounded border font-mono-med cursor-pointer ${
                  fontScale === sc
                    ? 'bg-[var(--accent-soft)] border-[var(--accent-primary)] font-bold'
                    : 'bg-[var(--bg-subtle)] border-[var(--border-subtle)]'
                }`}
              >
                {sc}%
              </button>
            ))}
          </div>
        </div>

        {/* Exam Date Triage Horizon */}
        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 space-y-2">
          <label htmlFor="exam-date-input" className="flex items-center gap-1.5 font-bold text-[var(--fg-primary)]">
            <Calendar className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Written Exam Date (Scales FSRS-5 Retrievability Horizon)</span>
          </label>
          <input
            id="exam-date-input"
            type="date"
            value={store.examDateIso}
            onChange={(e) =>
              onUpdateStore({ ...store, examDateIso: e.target.value })
            }
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs"
          />
        </div>

        {/* Offline Commute TTS */}
        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 flex items-center justify-between gap-3">
          <div>
            <div className="font-bold text-[var(--fg-primary)]">Offline Commute Audio Summary (TTS)</div>
            <div className="text-[var(--fg-muted)]">Reads active scope EntityDecisionLadders &amp; traps</div>
          </div>
          <button
            type="button"
            onClick={toggleCommuteTts}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-primary)] text-white font-semibold cursor-pointer shrink-0"
          >
            {speaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{speaking ? 'Stop' : 'Listen'}</span>
          </button>
        </div>

        {/* 2-Entity Decision Ladder Comparator */}
        {allLadders.length >= 2 && leftLadder && rightLadder && (
          <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 space-y-2.5">
            <div className="flex items-center gap-1.5 font-bold text-[var(--fg-primary)]">
              <Columns2 className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>2-Entity Decision Ladder Comparator</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={leftLadder.id}
                onChange={(e) => setLeftLadderId(e.target.value)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 text-xs"
              >
                {allLadders.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.entityName}
                  </option>
                ))}
              </select>
              <select
                value={rightLadder.id}
                onChange={(e) => setRightLadderId(e.target.value)}
                className="rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-1.5 text-xs"
              >
                {allLadders.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.entityName}
                  </option>
                ))}
              </select>
            </div>
            <table className="w-full text-[11px] border-collapse bg-[var(--bg-surface)] rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-[var(--bg-subtle)]">
                  <th className="text-left p-1.5">Step</th>
                  <th className="text-left p-1.5">{leftLadder.entityName}</th>
                  <th className="text-left p-1.5">{rightLadder.entityName}</th>
                </tr>
              </thead>
              <tbody>
                {LADDER_ORDER.map((k) => {
                  if (!leftLadder.steps[k] && !rightLadder.steps[k]) return null
                  return (
                    <tr key={k} className="border-t border-[var(--border-subtle)]">
                      <td className="p-1.5 font-semibold">{LADDER_LABELS[k]}</td>
                      <td className="p-1.5">
                        {leftLadder.steps[k]
                          ? formatMedicalTypography(stripRichTextMarkup(leftLadder.steps[k]!, false))
                          : '—'}
                      </td>
                      <td className="p-1.5">
                        {rightLadder.steps[k]
                          ? formatMedicalTypography(stripRichTextMarkup(rightLadder.steps[k]!, false))
                          : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Full JSON Backup & UTF-8 Friend Notes Merge */}
        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 space-y-2.5">
          <div className="flex items-center gap-1.5 font-bold text-[var(--fg-primary)]">
            <Share2 className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>JSON Progress Backup &amp; Friend&apos;s Notes Merge</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                triggerBrowserDownload(
                  'apex-crown-full-backup.json',
                  JSON.stringify(store, null, 2),
                  'application/json',
                )
              }
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] font-semibold cursor-pointer"
            >
              Export Full Backup (.json)
            </button>
            <input
              type="text"
              value={peerAuthor}
              onChange={(e) => setPeerAuthor(e.target.value)}
              placeholder="Your name for peer share"
              className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            />
            <button
              type="button"
              onClick={() =>
                triggerBrowserDownload(
                  'apex-friend-notes.json',
                  exportFriendNotesPayload(peerAuthor, store.personalNotes),
                  'application/json',
                )
              }
              className="px-2.5 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] font-semibold cursor-pointer"
            >
              Share My Notes Only
            </button>
          </div>

          <textarea
            rows={2}
            value={mergeJsonText}
            onChange={(e) => setMergeJsonText(e.target.value)}
            placeholder="Paste colleague's Notes JSON here to merge without overwriting your FSRS stats..."
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 text-xs"
          />
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                try {
                  const res = mergeFriendNotesIntoStore(store, mergeJsonText)
                  onUpdateStore(res.nextStore)
                  setMergeFeedback(`Merged ${res.mergedCount} peer note(s) cleanly.`)
                  setMergeJsonText('')
                } catch {
                  setMergeFeedback('Invalid JSON payload — check brackets and try again.')
                }
              }}
              className="px-3 py-1 rounded-lg bg-[var(--accent-primary)] text-white font-semibold cursor-pointer"
            >
              Merge Friend&apos;s Notes
            </button>
            {mergeFeedback && (
              <span className="text-[11px] text-[var(--accent-primary)] font-medium">
                {mergeFeedback}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ExportHubModal({
  isOpen,
  onClose,
  lectures,
  cards,
  qbank,
}: {
  isOpen: boolean
  onClose: () => void
  lectures: Lecture[]
  cards: TheoryCard[]
  qbank: McqItem[]
}) {
  const [printDensity, setPrintDensity] = useState<'std' | 'dense'>('std')
  const [hidePhotos, setHidePhotos] = useState(false)

  if (!isOpen) return null

  const executeA4Print = () => {
    document.documentElement.setAttribute('data-print-density', printDensity)
    document.documentElement.setAttribute(
      'data-print-photos',
      hidePhotos ? 'hide' : 'show',
    )
    onClose()
    setTimeout(() => window.print(), 120)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Export and True-Metric A4 Print Hub"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] p-5 shadow-2xl space-y-4 text-xs"
      >
        <div className="flex items-center justify-between pb-3 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg-primary)]">
            <Download className="w-4 h-4 text-[var(--accent-primary)]" />
            <span>Unified Export &amp; True-Metric A4 Print Hub</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* True-Metric A4 Print Section */}
        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 space-y-2.5">
          <div className="font-bold text-[var(--fg-primary)]">
            Live True-Metric A4 Print (Laser B&amp;W Safe, Auto-Reveals Ladders &amp; Keys)
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPrintDensity('std')}
              className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                printDensity === 'std'
                  ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
              }`}
            >
              100% Standard (8.5pt)
            </button>
            <button
              type="button"
              onClick={() => setPrintDensity('dense')}
              className={`px-3 py-1.5 rounded-lg border font-semibold cursor-pointer ${
                printDensity === 'dense'
                  ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-subtle)]'
              }`}
            >
              80% Exam Dense (6.8pt)
            </button>
            <label className="inline-flex items-center gap-1.5 ml-2 cursor-pointer">
              <input
                type="checkbox"
                checked={hidePhotos}
                onChange={(e) => setHidePhotos(e.target.checked)}
              />
              <span>No Photos (Ink Saver)</span>
            </label>
          </div>
          <button
            type="button"
            onClick={executeA4Print}
            className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[var(--fg-primary)] text-[var(--bg-surface)] font-bold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Launch A4 Print Dialog</span>
          </button>
        </div>

        {/* 4 Spec-Compliant File Exports */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            id="export-docx-btn"
            type="button"
            onClick={() => {
              const bytes = buildOpenXmlDocxBytes(lectures, cards, qbank)
              triggerBrowserDownload(
                'apex-crown-compendium.docx',
                bytes,
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
              )
            }}
            className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)] text-left flex items-start gap-2.5 cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[var(--fg-primary)]">Native Word (.docx)</div>
              <div className="text-[11px] text-[var(--fg-muted)]">
                OpenXML Theory + Q&amp;A Key
              </div>
            </div>
          </button>

          <button
            id="export-anki-btn"
            type="button"
            onClick={() => {
              const tsv = buildAnkiTsv(cards, qbank)
              triggerBrowserDownload(
                'apex-crown-anki.tsv',
                tsv,
                'text/tab-separated-values;charset=utf-8',
              )
            }}
            className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)] text-left flex items-start gap-2.5 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[var(--fg-primary)]">Clean Anki Deck (.tsv)</div>
              <div className="text-[11px] text-[var(--fg-muted)]">
                Ladders + Checks + Q-Bank
              </div>
            </div>
          </button>

          <button
            id="export-html-btn"
            type="button"
            onClick={() => {
              const html = buildOfflineHtmlExport(lectures, cards, qbank)
              triggerBrowserDownload(
                'apex-crown-printable.html',
                html,
                'text/html;charset=utf-8',
              )
            }}
            className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)] text-left flex items-start gap-2.5 cursor-pointer"
          >
            <FileCode className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[var(--fg-primary)]">Offline Printable (.html)</div>
              <div className="text-[11px] text-[var(--fg-muted)]">
                Zero-dependency single file
              </div>
            </div>
          </button>

          <button
            id="export-md-btn"
            type="button"
            onClick={() => {
              const md = buildMarkdownExport(lectures, cards, qbank)
              triggerBrowserDownload(
                'apex-crown-notes.md',
                md,
                'text/markdown;charset=utf-8',
              )
            }}
            className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent-primary)] text-left flex items-start gap-2.5 cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[var(--accent-primary)] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[var(--fg-primary)]">Clean Markdown (.md)</div>
              <div className="text-[11px] text-[var(--fg-muted)]">
                Obsidian / Notion ready
              </div>
            </div>
          </button>
        </div>
      </div>
    </div>
  )
}
