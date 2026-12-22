export type ClinicalSlotCategory =
  | 'Epidemiology & Risk'
  | 'Etiology & Mechanism'
  | 'Anatomy & Physiology'
  | 'Clinical & Imaging Findings'
  | 'Diagnostic Workup'
  | 'Management & Contraindications'
  | 'Complications & Exam Traps'

export type BulletBadge =
  | '[!CI]'
  | '[Emerg]'
  | '[Shield]'
  | '[Age-Flip]'
  | '[1st-Line]'
  | '[Trap]'
  | '[Slide-Only]'

export interface ProfTimestampRef {
  label: string // e.g., "04:15"
  timeSec: number
}

export interface StudyBullet {
  id: string
  text: string // Flat AST tokens: {{b:...}}, {{ul:...}}, {{cr/am/em/bl:...}}, {{code:...}}, {{why:...}}
  conciseText?: string
  slide: number
  tier: 1 | 2
  badges?: BulletBadge[]
  profRef?: ProfTimestampRef
  profOriginalNote?: string // Optional verbatim Arabic/local professor phrase for episodic recall
}

export type LadderStepKey =
  | 'dx1st'
  | 'confirm'
  | 'nextAction'
  | 'rx1st'
  | 'escalate'
  | 'avoidCi'

export interface EntityDecisionLadder {
  id: string
  entityName: string
  sourceSlides: number[]
  steps: Partial<Record<LadderStepKey, string>>
}

export type VisualArchetype =
  | 'flow-conduit'
  | 'organ-mechanics'
  | 'signal-cascade'
  | 'compartment-hub'
  | 'triage-algorithm'
  | 'evil-twin-split'
  | 'staging-timeline'
  | 'territory-map'
  | 'slide-hotspot-occlusion'

export interface VisualStage {
  id: string
  label: string
  detail: string
  metric?: string
  alert?: 'normal' | 'warn' | 'critical'
  // Optional percentage coordinates (0-100) for slide-hotspot-occlusion
  x?: number
  y?: number
  w?: number
  h?: number
}

export interface VisualComparisonTable {
  leftTitle: string
  rightTitle: string
  rows: { feature: string; left: string; right: string }[]
}

export interface VisualSpec {
  id: string
  archetype: VisualArchetype
  title: string
  summary: string
  slideImage?: string // e.g., "/slides/lec00_s02.jpg" for slide-hotspot-occlusion
  stages: VisualStage[] // >= 3 clinical phases or anatomical hotspots
  comparisons?: VisualComparisonTable
}

export interface ClinicalSlot {
  category: ClinicalSlotCategory
  bullets: StudyBullet[]
}

export interface SubTopic {
  id: string
  index: number
  title: string
  pureBasicScience?: boolean // If true, decisionLadders MUST be []
  slides: number[]
  slots: ClinicalSlot[]
  decisionLadders: EntityDecisionLadder[]
  visual: VisualSpec
  inlineScans: number[]
}

export interface ShortAnswerRubricPoint {
  id: string
  concept: string
  acceptedSynonyms: string[]
  forbiddenContradictions?: string[]
  weight: number
}

export interface WrittenCaseGate {
  kind: 'written-case'
  id: string
  vignette: string
  prompt: string
  modelAnswer: string
  slide: number
  rubric: ShortAnswerRubricPoint[]
}

export interface ThreeSecCheckGate {
  kind: 'three-sec-check'
  id: string
  question: string
  answer: string
  slide: number
}

export type RetrievalGate = WrittenCaseGate | ThreeSecCheckGate

export interface DualTruthShield {
  topic: string
  localExamKey: string
  internationalStandard: string
  reconciliation: string
  slide: number
}

export interface SaEnumerationList {
  id: string
  title: string
  slide: number
  items: string[] // >= 4 items when source contains a list
}

export interface QuickTable {
  id: string
  title: string
  headers: string[]
  rows: string[][]
}

export interface TheoryCard {
  id: string
  lectureId: string
  index: number
  title: string
  pillar: string
  tier: 1 | 2
  slides: number[]
  clincher?: string // Omitted on multi-sub-topic clinical ladder cards
  subTopics: SubTopic[]
  deltaTrap: {
    kind: 'evil-twin' | 'exam-trap' | 'shield'
    title: string
    body: string
    shield?: DualTruthShield
  }
  quickTable?: QuickTable
  saList?: SaEnumerationList
  retrievalGate: RetrievalGate // Strict XOR: WrittenCaseGate | ThreeSecCheckGate
}

export interface SlideRefRow {
  slideNumber: number
  topic: string
  coreTakeaway: string
  coverageStatus: 'Prof Emphasized' | 'Exam Alert' | 'Slide Covered'
  linkedCardId: string
}

export interface Lecture {
  id: string
  code: string
  title: string
  specialty: string
  pillar: string
  totalSlides: number
  nonBlankSlides: number[]
  isCalibrationSeed?: boolean
  onePageSummary: {
    anchorPearls: string[]
    topTraps: string[]
    rapidNumbers: { label: string; value: string; slide: number }[]
  }
  profAudioAudit?: {
    hasAudio: boolean
    emphasizedSlides: number[]
    examAlertSlides: number[]
    slideOnlySlides: number[]
    auditNotes: string[]
  }
  completeSlideRef: SlideRefRow[]
}

export interface SlideScan {
  id: string
  lectureId: string
  slideNumber: number
  imageUrl: string // "/slides/lecXX_sYY.jpg"
  title: string
  caption: string
  modality: 'Clinical' | 'Imaging' | 'Histology' | 'Anatomy' | 'Diagram' | 'Table'
  width: number
  height: number
  fullSlideFallback?: boolean
  evilTwinScanId?: string
  evilTwinDistinction?: string
  ownerCardId: string
}

export interface AudioChapter {
  id: string
  title: string
  cardId: string
  timeSec: number
  isExamAlert?: boolean
}

export interface AudioTrack {
  id: string
  lectureId: string
  title: string
  audioUrl: string
  durationSec: number
  fileSizeBytes: number
  chapters: AudioChapter[]
}

export type ErrorTaxonomyTag =
  | 'Forgot Fact'
  | 'Misread Stem'
  | 'Confused Evil-Twin'
  | 'Local Prof Key Trap'

export interface McqItem {
  id: string
  lectureId: string
  cardId: string
  tier: 1 | 2
  stem: string
  imageScanId?: string
  options: string[] // 4 or 5 balanced options
  correctIndex: number
  explanation: string
  optionRationales: string[]
  shieldNote?: string
  slide: number
  variantOfId?: string
  hardenedFromPastId?: string
}

export type PastItemKind = 'official-past' | 'recalled-pearl' | 'official-sa'

export interface PastExamItem {
  id: string
  lectureId: string
  cardId: string
  kind: PastItemKind
  yearLabel: string
  highFreqCount?: number // >= 2 only when genuinely repeated across papers
  externalScope?: boolean
  stem: string
  options?: string[] // Present ONLY for official-past
  correctIndex?: number
  revealAnswer: string
  shieldReconciliation?: string
  saRubric?: ShortAnswerRubricPoint[]
  hardenedVariantId?: string
  slide?: number
}

export interface ComparisonMatrix {
  id: string
  lectureId: string
  title: string
  subtitle: string
  entities: string[]
  rows: {
    feature: string
    values: string[]
  }[]
}

export interface PathwayNode {
  id: string
  stage: number
  label: string
  detail: string
  kind: 'entry' | 'decision' | 'action' | 'critical'
  branches?: { choiceLabel: string; targetNodeId: string }[]
}

export interface ClinicalPathway {
  id: string
  lectureId: string
  title: string
  entryNodeId: string
  nodes: PathwayNode[]
}

export interface GlossaryEntry {
  id: string
  term: string
  aliases?: string[]
  category: string
  definition: string
  examDistinction: string
  linkedScanId?: string
}

export interface DoorwayVaultItem {
  id: string
  lectureId: string
  category: 'critical-number' | 'pathognomonic' | 'shield-alert'
  label: string
  value: string
  pearl: string
  slide: number
}

export interface FsrsCardState {
  itemId: string
  stability: number // S in days
  difficulty: number // D in [1..10]
  reps: number
  lapses: number
  lastReviewMs: number
  lastConfidence: 'sure' | 'guessed'
  lastCorrect: boolean
  quadrant: 'mastery' | 'lucky-blindspot' | 'hypercorrection' | 'known-gap'
  errorTag?: ErrorTaxonomyTag
}

export interface UserStudyStore {
  examDateIso: string
  personalNotes: Record<string, string> // cardId -> UTF-8 markdown/plain note
  friendNotes: Record<string, { author: string; text: string; updatedAt: string }>
  fsrs: Record<string, FsrsCardState>
  completedThreeSecIds: string[]
  saScores: Record<string, { scorePct: number; selfOverride?: 'correct' | 'partial' | 'missed' }>
}

export interface LectureShard {
  lecture: Lecture
  cards: TheoryCard[]
  slideScans: SlideScan[]
  audioTrack?: AudioTrack
  qbank: McqItem[]
  pastExams: PastExamItem[]
  matrices: ComparisonMatrix[]
  pathways: ClinicalPathway[]
  glossary: GlossaryEntry[]
  doorwayItems: DoorwayVaultItem[]
}
