import {
  BookOpen,
  CheckSquare,
  Download,
  Eye,
  EyeOff,
  Flame,
  FolderOpen,
  Headphones,
  Image as ImageIcon,
  Layers,
  Menu,
  Pause,
  Play,
  Search,
  Sliders,
  Upload,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CommandJumpModal,
  ExportHubModal,
  ToolsDrawerModal,
} from './components/ChromeModals.tsx'
import { PracticeTab } from './components/PracticeTab.tsx'
import { RapidReviewTab } from './components/RapidReviewTab.tsx'
import { SlideAtlasTab, SlideLightboxModal } from './components/SlideAtlasTab.tsx'
import { TheoryTab } from './components/TheoryTab.tsx'
import {
  AUDIO_TRACKS,
  CARDS,
  DOORWAY_ITEMS,
  GLOSSARY,
  LECTURES,
  MATRICES,
  PAST_EXAMS,
  PATHWAYS,
  QBANK,
  SLIDE_SCANS,
} from './data/index.ts'
import type {
  ErrorTaxonomyTag,
  SlideScan,
  TheoryCard,
  UserStudyStore,
} from './types/schema.ts'
import { computeRetrievability, reviewFsrsItem } from './utils/fsrs.ts'

type PrimaryTab = 'theory' | 'rapid' | 'atlas' | 'practice'

const STORAGE_KEY = 'apex_crown_v62_store'

function loadInitialStore(): UserStudyStore {
  const defaultExamDate = new Date(Date.now() + 10 * 86_400_000)
    .toISOString()
    .slice(0, 10)
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserStudyStore>
      return {
        examDateIso: parsed.examDateIso ?? defaultExamDate,
        personalNotes: parsed.personalNotes ?? {},
        friendNotes: parsed.friendNotes ?? {},
        fsrs: parsed.fsrs ?? {},
        completedThreeSecIds: parsed.completedThreeSecIds ?? [],
        saScores: parsed.saScores ?? {},
      }
    }
  } catch {
    // fallback to clean initial store
  }
  return {
    examDateIso: defaultExamDate,
    personalNotes: {},
    friendNotes: {},
    fsrs: {},
    completedThreeSecIds: [],
    saScores: {},
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<PrimaryTab>('theory')
  // Unified Global Scope: 'ALL' | 'PILLAR:<name>' | 'LEC:<id>'
  const [globalScope, setGlobalScope] = useState<string>('ALL')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [examBlur, setExamBlur] = useState(false)
  const [theme, setTheme] = useState<'light' | 'sepia' | 'dark'>('light')
  const [fontScale, setFontScale] = useState<number>(100)
  const [store, setStore] = useState<UserStudyStore>(loadInitialStore)

  // Modals
  const [lightboxScan, setLightboxScan] = useState<SlideScan | null>(null)
  const [jumpOpen, setJumpOpen] = useState(false)
  const [toolsOpen, setToolsOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)

  // Conditional Audio Bar (only active if AUDIO_TRACKS.length > 0 or user links local file)
  const [audioBarOpen, setAudioBarOpen] = useState(false)
  const [activeAudioLecId, setActiveAudioLecId] = useState<string>(
    AUDIO_TRACKS[0]?.lectureId ?? LECTURES[0]?.id ?? '',
  )
  const [localAudioBlobUrl, setLocalAudioBlobUrl] = useState<string | null>(null)
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [playbackRate, setPlaybackRate] = useState(1)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontScale}%`
  }, [fontScale])

  useEffect(() => {
    document.documentElement.setAttribute(
      'data-exam-blur',
      examBlur ? 'true' : 'false',
    )
  }, [examBlur])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
    } catch {
      // ignore storage quota errors
    }
  }, [store])

  // Modal-safe global hotkeys: Ctrl+K -> Jump, [B] -> Exam Blur (disabled during Practice Q-Bank where A-E answers!)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setJumpOpen((v) => !v)
        return
      }
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          target.closest('[role="dialog"]'))
      ) {
        return
      }
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key.toUpperCase() === 'B' && activeTab !== 'practice') {
          e.preventDefault()
          setExamBlur((b) => !b)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activeTab])

  // Unified Global Scope Filtering across ALL 4 tabs
  const scopedLectures = useMemo(() => {
    if (globalScope === 'ALL') return LECTURES
    if (globalScope.startsWith('PILLAR:')) {
      const p = globalScope.slice('PILLAR:'.length)
      return LECTURES.filter((l) => l.pillar === p)
    }
    if (globalScope.startsWith('LEC:')) {
      const id = globalScope.slice('LEC:'.length)
      return LECTURES.filter((l) => l.id === id)
    }
    return LECTURES
  }, [globalScope])

  const scopedLectureIds = useMemo(
    () => new Set(scopedLectures.map((l) => l.id)),
    [scopedLectures],
  )

  const scopedCards = useMemo(
    () => CARDS.filter((c) => scopedLectureIds.has(c.lectureId)),
    [scopedLectureIds],
  )
  const scopedScans = useMemo(
    () =>
      SLIDE_SCANS.filter((s) => scopedLectureIds.has(s.lectureId)).sort(
        (a, b) =>
          a.lectureId.localeCompare(b.lectureId) || a.slideNumber - b.slideNumber,
      ),
    [scopedLectureIds],
  )
  const scopedQbank = useMemo(
    () => QBANK.filter((q) => scopedLectureIds.has(q.lectureId)),
    [scopedLectureIds],
  )
  const scopedPast = useMemo(
    () => PAST_EXAMS.filter((p) => scopedLectureIds.has(p.lectureId)),
    [scopedLectureIds],
  )
  const scopedMatrices = useMemo(
    () => MATRICES.filter((m) => scopedLectureIds.has(m.lectureId)),
    [scopedLectureIds],
  )
  const scopedPathways = useMemo(
    () => PATHWAYS.filter((p) => scopedLectureIds.has(p.lectureId)),
    [scopedLectureIds],
  )
  const scopedDoorway = useMemo(
    () => DOORWAY_ITEMS.filter((d) => scopedLectureIds.has(d.lectureId)),
    [scopedLectureIds],
  )

  // Honest Scope Readiness % (45% Q-Bank + 25% FSRS + 15% SA + 15% Theory 3-Sec Checks)
  const readinessPct = useMemo(() => {
    const qTotal = Math.max(1, scopedQbank.length)
    const qCorrect = scopedQbank.filter((q) => store.fsrs[q.id]?.lastCorrect).length
    const qRatio = qCorrect / qTotal

    const now = Date.now()
    const fsrsSum = scopedQbank.reduce((acc, q) => {
      const st = store.fsrs[q.id]
      if (!st) return acc
      const elapsed = Math.max(0, (now - st.lastReviewMs) / 86_400_000)
      return acc + computeRetrievability(elapsed, st.stability)
    }, 0)
    const fsrsRatio = fsrsSum / qTotal

    const saCards = scopedCards.filter((c) => c.retrievalGate.kind === 'written-case')
    const saRatio =
      saCards.length === 0
        ? qRatio
        : saCards.reduce(
            (acc, c) => acc + (store.saScores[c.retrievalGate.id]?.scorePct ?? 0) / 100,
            0,
          ) / saCards.length

    const threeSecCards = scopedCards.filter(
      (c) => c.retrievalGate.kind === 'three-sec-check',
    )
    const threeSecRatio =
      threeSecCards.length === 0
        ? qRatio
        : threeSecCards.filter((c) =>
            store.completedThreeSecIds.includes(c.retrievalGate.id),
          ).length / threeSecCards.length

    return Math.round(
      (qRatio * 0.45 + fsrsRatio * 0.25 + saRatio * 0.15 + threeSecRatio * 0.15) * 100,
    )
  }, [scopedQbank, scopedCards, store])

  const pillars = useMemo(
    () => Array.from(new Set(LECTURES.map((l) => l.pillar))),
    [],
  )

  const activeTrack = AUDIO_TRACKS.find((a) => a.lectureId === activeAudioLecId)
  const effectiveAudioSrc = localAudioBlobUrl ?? activeTrack?.audioUrl

  const handleSeekAudio = (lectureId: string, timeSec: number) => {
    setActiveAudioLecId(lectureId)
    setAudioBarOpen(true)
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.currentTime = timeSec
        audioRef.current.play().catch(() => {})
        setIsPlayingAudio(true)
      }
    }, 80)
  }

  const handleGradeMcq = (
    itemId: string,
    isCorrect: boolean,
    confidence: 'sure' | 'guessed',
    errorTag?: ErrorTaxonomyTag,
  ) => {
    setStore((prev) => ({
      ...prev,
      fsrs: {
        ...prev.fsrs,
        [itemId]: reviewFsrsItem(
          prev.fsrs[itemId],
          itemId,
          isCorrect,
          confidence,
          Date.now(),
          errorTag,
        ),
      },
    }))
  }

  const handleJumpToCard = (card: TheoryCard) => {
    if (!scopedLectureIds.has(card.lectureId)) {
      setGlobalScope('ALL')
    }
    setActiveTab('theory')
    setTimeout(() => {
      document.getElementById(`card-${card.id}`)?.scrollIntoView({ behavior: 'smooth' })
    }, 80)
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--fg-primary)]">
      {/* CALM SINGLE-ROW STICKY HEADER (h-12, 0px overflow at 390px) */}
      <header className="no-print sticky top-0 z-40 h-12 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-xs px-2.5 sm:px-4 flex items-center justify-between gap-1.5">
        {/* Left: Scope Sidebar Toggle + Brand */}
        <div className="flex items-center gap-1.5 min-w-0">
          <button
            id="btn-toggle-scope-sidebar"
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--fg-secondary)] cursor-pointer shrink-0"
            aria-label="Toggle Global Lecture Scope Sidebar"
          >
            <Menu className="w-4 h-4" />
          </button>
          <span className="font-bold text-xs sm:text-sm tracking-tight truncate">
            APEX CROWN
          </span>
          <span className="hidden md:inline-block font-mono-med text-[10px] px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent-primary)] font-bold">
            v62.0
          </span>
        </div>

        {/* Center: 4 Primary Tabs */}
        <nav
          aria-label="Primary study views"
          className="flex items-center gap-0.5 sm:gap-1 bg-[var(--bg-subtle)] p-0.5 rounded-lg"
        >
          {[
            { id: 'theory', label: 'Theory', short: 'Theory', icon: BookOpen },
            { id: 'rapid', label: 'Rapid Review', short: 'Rapid', icon: Flame },
            { id: 'atlas', label: 'Slide Atlas', short: 'Atlas', icon: ImageIcon },
            { id: 'practice', label: 'Practice', short: 'Q-Bank', icon: CheckSquare },
          ].map((t) => {
            const Icon = t.icon
            const active = activeTab === t.id
            return (
              <button
                key={t.id}
                id={`nav-tab-${t.id}`}
                type="button"
                onClick={() => setActiveTab(t.id as PrimaryTab)}
                className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--fg-primary)] shadow-2xs'
                    : 'text-[var(--fg-secondary)] hover:text-[var(--fg-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 hidden sm:inline" />
                <span className="sm:hidden">{t.short}</span>
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Right: Blur [B] | Audio (if available) | Search | Tools | Export */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            id="btn-toggle-exam-blur"
            type="button"
            onClick={() => setExamBlur((b) => !b)}
            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
              examBlur
                ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                : 'bg-[var(--bg-subtle)] text-[var(--fg-secondary)] border-[var(--border-subtle)]'
            }`}
            title="Toggle Active-Recall Blur [B]"
          >
            {examBlur ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden lg:inline">{examBlur ? 'Recall Blur' : 'Study'}</span>
          </button>

          {AUDIO_TRACKS.length > 0 && (
            <button
              id="btn-toggle-audio-bar"
              type="button"
              onClick={() => setAudioBarOpen((a) => !a)}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--fg-secondary)] cursor-pointer"
              title="Toggle Professor Audio Player"
              aria-label="Toggle Professor Audio Player"
            >
              <Headphones className="w-4 h-4" />
            </button>
          )}

          <button
            id="btn-open-jump"
            type="button"
            onClick={() => setJumpOpen(true)}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--fg-secondary)] cursor-pointer"
            title="Quick Jump (Ctrl+K)"
            aria-label="Quick Jump Search"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            id="btn-open-tools"
            type="button"
            onClick={() => setToolsOpen(true)}
            className="p-1.5 rounded-lg hover:bg-[var(--bg-subtle)] text-[var(--fg-secondary)] cursor-pointer"
            title="Study Tools & Settings"
            aria-label="Open Study Tools Drawer"
          >
            <Sliders className="w-4 h-4" />
          </button>

          <button
            id="btn-open-export"
            type="button"
            onClick={() => setExportOpen(true)}
            className="p-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)] hover:opacity-90 cursor-pointer"
            title="Unified Export & A4 Print Hub"
            aria-label="Open Export and Print Hub"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* CONDITIONAL STICKY AUDIO BAR (top-12, rendered ONLY when uploaded audio exists) */}
      {AUDIO_TRACKS.length > 0 && audioBarOpen && (
        <div className="no-print sticky top-12 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <audio
            ref={audioRef}
            src={effectiveAudioSrc}
            preload="metadata"
            playsInline
            onPlay={() => setIsPlayingAudio(true)}
            onPause={() => setIsPlayingAudio(false)}
          />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (!audioRef.current) return
                if (audioRef.current.paused) audioRef.current.play().catch(() => {})
                else audioRef.current.pause()
              }}
              className="p-1.5 rounded-lg bg-[var(--accent-primary)] text-white cursor-pointer"
            >
              {isPlayingAudio ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => {
                if (audioRef.current) audioRef.current.currentTime -= 15
              }}
              className="px-2 py-1 rounded bg-[var(--bg-subtle)] font-mono-med cursor-pointer"
            >
              -15s
            </button>
            <button
              type="button"
              onClick={() => {
                if (audioRef.current) audioRef.current.currentTime += 15
              }}
              className="px-2 py-1 rounded bg-[var(--bg-subtle)] font-mono-med cursor-pointer"
            >
              +15s
            </button>
            <button
              type="button"
              onClick={() => {
                const rates = [1, 1.25, 1.5, 1.75, 2]
                const next = rates[(rates.indexOf(playbackRate) + 1) % rates.length]
                setPlaybackRate(next)
                if (audioRef.current) audioRef.current.playbackRate = next
              }}
              className="px-2 py-1 rounded bg-[var(--bg-subtle)] font-mono-med font-bold cursor-pointer"
            >
              {playbackRate}x
            </button>
          </div>

          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] cursor-pointer">
              <Upload className="w-3 h-3" />
              <span>Relink Local Audio</span>
              <input
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) {
                    setLocalAudioBlobUrl(URL.createObjectURL(file))
                  }
                }}
              />
            </label>
            <button
              type="button"
              onClick={() => setAudioBarOpen(false)}
              className="p-1 rounded hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* BODY LAYOUT: COLLAPSIBLE UNIFIED GLOBAL SCOPE SIDEBAR + MAIN VIEW */}
      <div className="flex-1 flex relative max-w-7xl w-full mx-auto">
        {sidebarOpen && (
          <aside className="no-print w-68 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-4 text-xs max-md:fixed max-md:inset-y-12 max-md:left-0 max-md:z-40 max-md:shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-[var(--fg-primary)]">
                <Layers className="w-4 h-4 text-[var(--accent-primary)]" />
                <span>Unified Global Scope</span>
              </div>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="md:hidden p-1 rounded hover:bg-[var(--bg-subtle)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Honest Scope Readiness Meter */}
            <div className="p-3 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-subtle)] space-y-1.5">
              <div className="flex items-center justify-between font-semibold">
                <span>Honest Exam Readiness</span>
                <span className="font-mono-med text-[var(--accent-primary)] font-bold">
                  {readinessPct}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--border-subtle)] overflow-hidden">
                <div
                  style={{ width: `${readinessPct}%` }}
                  className="h-full bg-[var(--accent-primary)] transition-all"
                />
              </div>
              <div className="text-[10.5px] text-[var(--fg-muted)]">
                45% Q-Bank • 25% FSRS • 15% SA • 15% Checks
              </div>
            </div>

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setGlobalScope('ALL')}
                className={`w-full text-left px-3 py-2 rounded-lg font-semibold flex items-center justify-between cursor-pointer ${
                  globalScope === 'ALL'
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <span>All {LECTURES.length} Lecture(s)</span>
                <span className="font-mono-med text-[11px]">{CARDS.length}c</span>
              </button>

              {pillars.map((pil) => (
                <div key={pil} className="pt-2 space-y-1">
                  <button
                    type="button"
                    onClick={() => setGlobalScope(`PILLAR:${pil}`)}
                    className={`w-full text-left px-3 py-1.5 rounded-lg font-bold text-[11px] uppercase tracking-wider flex items-center gap-1.5 cursor-pointer ${
                      globalScope === `PILLAR:${pil}`
                        ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                        : 'text-[var(--fg-muted)] hover:text-[var(--fg-primary)]'
                    }`}
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    <span className="truncate">{pil}</span>
                  </button>

                  {LECTURES.filter((l) => l.pillar === pil).map((lec) => (
                    <button
                      key={lec.id}
                      type="button"
                      onClick={() => setGlobalScope(`LEC:${lec.id}`)}
                      className={`w-full text-left pl-6 pr-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                        globalScope === `LEC:${lec.id}`
                          ? 'bg-[var(--accent-primary)] text-white font-semibold'
                          : 'text-[var(--fg-secondary)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <div className="font-mono-med text-[10px] opacity-80">{lec.code}</div>
                      <div className="truncate">{lec.title}</div>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* Main Active Tab View */}
        <main className="flex-1 min-w-0 p-3.5 sm:p-6">
          {activeTab === 'theory' && (
            <TheoryTab
              lectures={scopedLectures}
              cards={scopedCards}
              glossary={GLOSSARY}
              slideScans={scopedScans}
              audioTracks={AUDIO_TRACKS}
              store={store}
              onOpenScan={setLightboxScan}
              onSeekAudio={handleSeekAudio}
              onSavePersonalNote={(cardId, text) =>
                setStore((prev) => ({
                  ...prev,
                  personalNotes: { ...prev.personalNotes, [cardId]: text },
                }))
              }
              onCompleteThreeSec={(gateId) =>
                setStore((prev) => ({
                  ...prev,
                  completedThreeSecIds: prev.completedThreeSecIds.includes(gateId)
                    ? prev.completedThreeSecIds
                    : [...prev.completedThreeSecIds, gateId],
                }))
              }
              onRecordSaScore={(gateId, scorePct, selfOverride) =>
                setStore((prev) => ({
                  ...prev,
                  saScores: {
                    ...prev.saScores,
                    [gateId]: { scorePct, selfOverride },
                  },
                }))
              }
            />
          )}

          {activeTab === 'rapid' && (
            <RapidReviewTab
              lectures={scopedLectures}
              cards={scopedCards}
              doorwayItems={scopedDoorway}
              matrices={scopedMatrices}
              pathways={scopedPathways}
            />
          )}

          {activeTab === 'atlas' && (
            <SlideAtlasTab
              slideScans={scopedScans}
              onOpenScan={setLightboxScan}
            />
          )}

          {activeTab === 'practice' && (
            <PracticeTab
              lectures={scopedLectures}
              qbank={scopedQbank}
              pastExams={scopedPast}
              slideScans={scopedScans}
              store={store}
              onGradeMcq={handleGradeMcq}
              onOpenScan={setLightboxScan}
            />
          )}
        </main>
      </div>

      {/* Portal / Overlay Modals */}
      <SlideLightboxModal
        scan={lightboxScan}
        onClose={() => setLightboxScan(null)}
      />
      <CommandJumpModal
        isOpen={jumpOpen}
        onClose={() => setJumpOpen(false)}
        cards={CARDS}
        qbank={QBANK}
        onJumpToCard={handleJumpToCard}
        onSwitchToPractice={() => setActiveTab('practice')}
      />
      <ToolsDrawerModal
        isOpen={toolsOpen}
        onClose={() => setToolsOpen(false)}
        theme={theme}
        onChangeTheme={setTheme}
        fontScale={fontScale}
        onChangeFontScale={setFontScale}
        cards={scopedCards}
        store={store}
        onUpdateStore={setStore}
      />
      <ExportHubModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        lectures={scopedLectures}
        cards={scopedCards}
        qbank={scopedQbank}
      />
    </div>
  )
}

export default App
