import type { ErrorTaxonomyTag, FsrsCardState } from '../types/schema.ts'

/**
 * FSRS-5 Power-Law Forgetting Curve Constants:
 * R(t, S) = (1 + F * (t / S))^C, where R(S, S) = 0.90
 */
const FSRS_DECAY = -0.5
const FSRS_FACTOR = 19 / 81 // (0.9^(1/-0.5) - 1) = 19/81

export type FsrsRating = 1 | 2 | 3 | 4 // 1: Again, 2: Hard, 3: Good, 4: Easy

export function computeRetrievability(elapsedDays: number, stabilityDays: number): number {
  if (stabilityDays <= 0) return 0
  if (elapsedDays <= 0) return 1
  const r = Math.pow(1 + FSRS_FACTOR * (elapsedDays / stabilityDays), FSRS_DECAY)
  return Math.max(0, Math.min(1, r))
}

export function classifyQuadrant(
  isCorrect: boolean,
  confidence: 'sure' | 'guessed',
): FsrsCardState['quadrant'] {
  if (isCorrect && confidence === 'sure') return 'mastery'
  if (isCorrect && confidence === 'guessed') return 'lucky-blindspot'
  if (!isCorrect && confidence === 'sure') return 'hypercorrection'
  return 'known-gap'
}

export function deriveRating(
  isCorrect: boolean,
  confidence: 'sure' | 'guessed',
): FsrsRating {
  if (!isCorrect) return 1 // Again (with extra penalty tracked via quadrant)
  if (confidence === 'guessed') return 2 // Hard — Lucky Blindspot #2!
  return 3 // Good (Sure + Right)
}

export function reviewFsrsItem(
  prev: FsrsCardState | undefined,
  itemId: string,
  isCorrect: boolean,
  confidence: 'sure' | 'guessed',
  nowMs = Date.now(),
  errorTag?: ErrorTaxonomyTag,
): FsrsCardState {
  const rating = deriveRating(isCorrect, confidence)
  const quadrant = classifyQuadrant(isCorrect, confidence)

  // Initial FSRS-5 parameters
  const initialS: Record<FsrsRating, number> = { 1: 0.35, 2: 1.1, 3: 3.2, 4: 7.5 }
  const initialD: Record<FsrsRating, number> = { 1: 7.6, 2: 6.4, 3: 4.9, 4: 3.4 }

  if (!prev) {
    // Hypercorrection #1 (Wrong + Sure) gets shorter initial stability to force immediate re-consolidation
    const s0 = quadrant === 'hypercorrection' ? 0.22 : initialS[rating]
    return {
      itemId,
      stability: s0,
      difficulty: initialD[rating],
      reps: 1,
      lapses: isCorrect ? 0 : 1,
      lastReviewMs: nowMs,
      lastConfidence: confidence,
      lastCorrect: isCorrect,
      quadrant,
      errorTag: isCorrect ? undefined : errorTag,
    }
  }

  const elapsedDays = Math.max(0.01, (nowMs - prev.lastReviewMs) / 86_400_000)
  const r = computeRetrievability(elapsedDays, prev.stability)

  // Update Difficulty D in [1, 10]
  const deltaD = -0.75 * (rating - 3)
  const nextD = Math.max(1, Math.min(10, prev.difficulty + deltaD * ((10 - prev.difficulty) / 9 + 0.3)))

  let nextS: number
  if (rating === 1) {
    // Post-lapse stability (extra tight on Hypercorrection #1)
    const hyperPenalty = quadrant === 'hypercorrection' ? 0.72 : 0.9
    nextS = Math.max(0.2, Math.min(prev.stability * 0.45 * hyperPenalty, 2.0))
  } else {
    // Recall stability growth
    const hardFactor = rating === 2 ? 0.62 : 1.0 // Lucky Blindspot #2 grows conservatively
    const gain =
      1 +
      hardFactor *
        Math.exp(1.05) *
        (11 - nextD) *
        Math.pow(prev.stability, -0.18) *
        (Math.exp((1 - r) * 0.85) - 1)
    nextS = Math.min(180, prev.stability * Math.max(1.12, gain))
  }

  return {
    itemId,
    stability: Number(nextS.toFixed(3)),
    difficulty: Number(nextD.toFixed(2)),
    reps: prev.reps + 1,
    lapses: prev.lapses + (isCorrect ? 0 : 1),
    lastReviewMs: nowMs,
    lastConfidence: confidence,
    lastCorrect: isCorrect,
    quadrant,
    errorTag: isCorrect ? undefined : (errorTag ?? prev.errorTag),
  }
}

/**
 * Exam-Horizon Triage Score:
 * Projects retrievability onto actual exam date R(t_exam) instead of naive <= 14d clamping.
 * Lower score = MORE URGENT on exam morning.
 */
export function computeExamDayUrgency(
  state: FsrsCardState | undefined,
  tier: 1 | 2,
  examDateIso: string,
  nowMs = Date.now(),
): { projectedExamR: number; urgencyScore: number } {
  const examMs = Date.parse(examDateIso)
  const daysToExam = Number.isFinite(examMs)
    ? Math.max(0.5, Math.min(60, (examMs - nowMs) / 86_400_000))
    : 7

  if (!state) {
    return {
      projectedExamR: 0,
      urgencyScore: tier === 1 ? 100 : 82,
    }
  }

  const elapsedSoFar = Math.max(0, (nowMs - state.lastReviewMs) / 86_400_000)
  const totalElapsedAtExam = elapsedSoFar + daysToExam
  const projectedExamR = computeRetrievability(totalElapsedAtExam, state.stability)

  const quadrantBoost =
    state.quadrant === 'hypercorrection'
      ? 24
      : state.quadrant === 'lucky-blindspot'
        ? 16
        : state.quadrant === 'known-gap'
          ? 12
          : 0
  const tierBoost = tier === 1 ? 10 : 0
  const urgencyScore = Number(((1 - projectedExamR) * 70 + quadrantBoost + tierBoost).toFixed(2))

  return {
    projectedExamR: Number(projectedExamR.toFixed(3)),
    urgencyScore,
  }
}
