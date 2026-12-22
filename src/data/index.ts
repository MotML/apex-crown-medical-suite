import type {
  AudioTrack,
  ClinicalPathway,
  ComparisonMatrix,
  DoorwayVaultItem,
  GlossaryEntry,
  Lecture,
  LectureShard,
  McqItem,
  PastExamItem,
  SlideScan,
  TheoryCard,
} from '../types/schema.ts'
import { lec01Shard } from './lectures/lec01.ts'
import { lec02Shard } from './lectures/lec02.ts'
import { lec03Shard } from './lectures/lec03.ts'

/**
 * Modular Sharded Registry (Active Uploaded Syllabus):
 * - lec01Shard: Hematology Lec 01 (Dr. Ahmed)
 * - lec02Shard: Rheumatology Lec 01 (Dr. Ali Riadth)
 * - lec03Shard: Neurology Lec 01 (Dr. Hussein AL-Nakeeb)
 */
export const ACTIVE_SHARDS: LectureShard[] = [
  lec01Shard,
  lec02Shard,
  lec03Shard,
]

export const LECTURES: Lecture[] = ACTIVE_SHARDS.map((s) => s.lecture)
export const CARDS: TheoryCard[] = ACTIVE_SHARDS.flatMap((s) => s.cards)
export const SLIDE_SCANS: SlideScan[] = ACTIVE_SHARDS.flatMap((s) => s.slideScans)
export const AUDIO_TRACKS: AudioTrack[] = ACTIVE_SHARDS.flatMap((s) =>
  s.audioTrack ? [s.audioTrack] : [],
)
export const QBANK: McqItem[] = ACTIVE_SHARDS.flatMap((s) => s.qbank)
export const PAST_EXAMS: PastExamItem[] = ACTIVE_SHARDS.flatMap((s) => s.pastExams)
export const MATRICES: ComparisonMatrix[] = ACTIVE_SHARDS.flatMap((s) => s.matrices)
export const PATHWAYS: ClinicalPathway[] = ACTIVE_SHARDS.flatMap((s) => s.pathways)
export const GLOSSARY: GlossaryEntry[] = ACTIVE_SHARDS.flatMap((s) => s.glossary)
export const DOORWAY_ITEMS: DoorwayVaultItem[] = ACTIVE_SHARDS.flatMap(
  (s) => s.doorwayItems,
)
