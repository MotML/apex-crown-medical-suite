import type { ShortAnswerRubricPoint } from '../types/schema.ts'

const MEDICAL_ABBREV_MAP: Record<string, string> = {
  htn: 'hypertension',
  dm: 'diabetes mellitus',
  sob: 'dyspnea',
  mi: 'myocardial infarction',
  stemi: 'st elevation myocardial infarction',
  nstemi: 'non st elevation myocardial infarction',
  acs: 'acute coronary syndrome',
  pci: 'percutaneous coronary intervention',
  cabg: 'coronary artery bypass graft',
  asa: 'aspirin',
  ntg: 'nitroglycerin',
  bb: 'beta blocker',
  acei: 'ace inhibitor',
  hr: 'heart rate',
  bp: 'blood pressure',
  iv: 'intravenous',
  po: 'oral',
  ci: 'contraindicated',
  ecg: 'electrocardiogram',
  ekg: 'electrocardiogram',
  echo: 'echocardiography',
  cxr: 'chest radiograph',
  ct: 'computed tomography',
}

const NEGATION_CUES = [
  'no',
  'not',
  'never',
  'without',
  'avoid',
  'contraindicated',
  'withhold',
  'absent',
  'lack',
]

export function normalizeMedicalText(raw: string): string {
  const lowered = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  return lowered
    .split(' ')
    .map((tok) => MEDICAL_ABBREV_MAP[tok] ?? tok)
    .join(' ')
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0
  if (a.length === 0) return b.length
  if (b.length === 0) return a.length

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  const curr = new Array<number>(b.length + 1).fill(0)

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost)
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j]
  }
  return prev[b.length]
}

function fuzzyPhraseMatch(haystackTokens: string[], needleRaw: string): { matched: boolean; startIdx: number } {
  const needleNorm = normalizeMedicalText(needleRaw)
  if (!needleNorm) return { matched: false, startIdx: -1 }
  const needleTokens = needleNorm.split(' ')
  if (needleTokens.length > haystackTokens.length) return { matched: false, startIdx: -1 }

  for (let i = 0; i <= haystackTokens.length - needleTokens.length; i++) {
    let allMatch = true
    for (let k = 0; k < needleTokens.length; k++) {
      const hTok = haystackTokens[i + k]
      const nTok = needleTokens[k]
      const maxEdits = nTok.length >= 10 ? 2 : nTok.length >= 5 ? 1 : 0
      if (levenshteinDistance(hTok, nTok) > maxEdits) {
        allMatch = false
        break
      }
    }
    if (allMatch) {
      return { matched: true, startIdx: i }
    }
  }
  return { matched: false, startIdx: -1 }
}

function hasUnexpectedNegationWindow(
  haystackTokens: string[],
  matchStartIdx: number,
  phraseRaw: string,
): boolean {
  const phraseNorm = normalizeMedicalText(phraseRaw)
  const phraseAlreadyNegated = NEGATION_CUES.some((cue) =>
    phraseNorm.split(' ').includes(cue),
  )
  if (phraseAlreadyNegated) return false

  const windowStart = Math.max(0, matchStartIdx - 3)
  for (let i = windowStart; i < matchStartIdx; i++) {
    if (NEGATION_CUES.includes(haystackTokens[i])) {
      return true
    }
  }
  return false
}

export interface RubricPointEvaluation {
  pointId: string
  concept: string
  status: 'matched' | 'contradicted' | 'missing'
  matchedTerm?: string
  weight: number
}

export interface ShortAnswerGradeResult {
  scorePct: number
  earnedWeight: number
  totalWeight: number
  breakdown: RubricPointEvaluation[]
}

/**
 * Offline Written Case SA Rubric Grader:
 * - Expands clinical abbreviations (PCI, ASA, STEMI, ECG, etc.)
 * - Tolerates minor spelling errors (<= 1 edit per 5-9 chars, <= 2 edits for >= 10 chars)
 * - Guards against opposite/contradictory statements & preceding negations ("do NOT give aspirin")
 */
export function gradeWrittenCaseResponse(
  studentResponse: string,
  rubric: ShortAnswerRubricPoint[],
): ShortAnswerGradeResult {
  const normStudent = normalizeMedicalText(studentResponse)
  const studentTokens = normStudent ? normStudent.split(' ') : []

  let earnedWeight = 0
  let totalWeight = 0
  const breakdown: RubricPointEvaluation[] = []

  for (const pt of rubric) {
    totalWeight += pt.weight

    // 1. Check explicit forbidden contradictions first (Opposite-Guard)
    const contradictedBy = (pt.forbiddenContradictions ?? []).find(
      (bad) => fuzzyPhraseMatch(studentTokens, bad).matched,
    )
    if (contradictedBy) {
      breakdown.push({
        pointId: pt.id,
        concept: pt.concept,
        status: 'contradicted',
        matchedTerm: contradictedBy,
        weight: pt.weight,
      })
      continue
    }

    // 2. Check accepted synonyms with negation window guard
    let hitSynonym: string | undefined
    let negatedHit = false

    for (const syn of pt.acceptedSynonyms) {
      const res = fuzzyPhraseMatch(studentTokens, syn)
      if (res.matched) {
        if (hasUnexpectedNegationWindow(studentTokens, res.startIdx, syn)) {
          negatedHit = true
        } else {
          hitSynonym = syn
          break
        }
      }
    }

    if (hitSynonym) {
      earnedWeight += pt.weight
      breakdown.push({
        pointId: pt.id,
        concept: pt.concept,
        status: 'matched',
        matchedTerm: hitSynonym,
        weight: pt.weight,
      })
    } else if (negatedHit) {
      breakdown.push({
        pointId: pt.id,
        concept: pt.concept,
        status: 'contradicted',
        weight: pt.weight,
      })
    } else {
      breakdown.push({
        pointId: pt.id,
        concept: pt.concept,
        status: 'missing',
        weight: pt.weight,
      })
    }
  }

  const scorePct = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0
  return {
    scorePct,
    earnedWeight,
    totalWeight,
    breakdown,
  }
}
