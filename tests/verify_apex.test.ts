import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import { unzipSync } from 'fflate'

import {
  AUDIO_TRACKS,
  CARDS,
  LECTURES,
  PAST_EXAMS,
  QBANK,
  SLIDE_SCANS,
} from '../src/data/index.ts'
import {
  buildAnkiTsv,
  buildOpenXmlDocxBytes,
  mergeFriendNotesIntoStore,
} from '../src/utils/exporters.ts'
import { computeExamDayUrgency, reviewFsrsItem } from '../src/utils/fsrs.ts'
import { gradeWrittenCaseResponse } from '../src/utils/grader.ts'
import { stripRichTextMarkup } from '../src/utils/richTextParser.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

/**
 * Pure binary JPEG Start-of-Frame (SOF0 / SOF2) dimension parser
 */
function parseJpegDimensions(buf: Buffer): { width: number; height: number } {
  assert.equal(buf[0], 0xff, 'Invalid JPEG magic byte 0')
  assert.equal(buf[1], 0xd8, 'Invalid JPEG magic byte 1')
  let offset = 2
  while (offset < buf.length) {
    if (buf[offset] !== 0xff) {
      offset += 1
      continue
    }
    const marker = buf[offset + 1]
    if (marker === 0xff) {
      offset += 1
      continue
    }
    // SOF0 (0xC0), SOF1 (0xC1), SOF2 (0xC2)
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      const height = buf.readUInt16BE(offset + 5)
      const width = buf.readUInt16BE(offset + 7)
      return { width, height }
    }
    if (marker === 0xd9 || marker === 0xda) break
    const segLen = buf.readUInt16BE(offset + 2)
    offset += 2 + segLen
  }
  throw new Error('Could not locate JPEG SOF marker')
}

function collectFilesRecursive(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const out: string[] = []
  for (const e of entries) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) out.push(...collectFilesRecursive(full))
    else if (/\.(ts|tsx|css|html)$/.test(e.name)) out.push(full)
  }
  return out
}

test('TIER-A GATE 1: Pure Written Theory Lock, Zero Legacy Fields & Lean package.json', () => {
  const srcFiles = collectFilesRecursive(path.join(ROOT, 'src'))
  const bannedModePattern = new RegExp('\\b(?:' + 'osce' + '|' + 'viva' + ')\\b', 'i')

  for (const file of srcFiles) {
    const content = fs.readFileSync(file, 'utf8')
    assert.equal(
      bannedModePattern.test(content),
      false,
      `Prohibited non-written mode reference found in ${path.relative(ROOT, file)}`,
    )
    assert.equal(
      content.includes('.examLadder'),
      false,
      `Legacy .examLadder reference found in ${path.relative(ROOT, file)}`,
    )
  }

  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
  const deps = Object.keys(pkg.dependencies ?? {}).sort()
  assert.deepEqual(
    deps,
    ['fflate', 'lucide-react', 'react', 'react-dom'],
    `Unexpected runtime dependencies in package.json: ${deps.join(', ')}`,
  )
})

test('TIER-A GATE 2: ISMP Medication Unit Safety & Zero Raw Leaked Markdown', () => {
  const badUnitRegex = /\b\d+(?:\.\d+)?\s*(?:ug|µg|IU)\b/
  const trailingZeroDoseRegex = /\b\d+\.0\s*(?:mg|mcg|g|mL|units)\b/
  const rawMarkdownLeak = /(\*\*|`)/

  for (const card of CARDS) {
    for (const sub of card.subTopics) {
      for (const slot of sub.slots) {
        for (const b of slot.bullets) {
          const plain = stripRichTextMarkup(b.text, true)
          assert.equal(badUnitRegex.test(plain), false, `Unsafe ISMP unit in bullet ${b.id}: ${plain}`)
          assert.equal(
            trailingZeroDoseRegex.test(plain),
            false,
            `Trailing .0 dose in bullet ${b.id}: ${plain}`,
          )
          assert.equal(
            rawMarkdownLeak.test(plain),
            false,
            `Leaked raw markdown in bullet ${b.id}: ${plain}`,
          )
        }
      }
    }
  }
})

test('TIER-A GATE 3: 100% Non-Blank Slide Parity, Zero Orphan Tags & 100% Sub-Topic Parametric Visuals', () => {
  for (const lec of LECTURES) {
    const lecCards = CARDS.filter((c) => c.lectureId === lec.id)
    assert.ok(lecCards.length >= 1, `Lecture ${lec.id} must have >= 1 theory card`)

    const coveredByBullets = new Set<number>()
    const coveredByRefTable = new Set(lec.completeSlideRef.map((r) => r.slideNumber))

    let writtenCaseCount = 0

    for (const card of lecCards) {
      if (card.retrievalGate.kind === 'written-case') writtenCaseCount += 1

      for (const sub of card.subTopics) {
        // 100% sub-topic parametric visual coverage (>= 3 stages)
        assert.ok(sub.visual, `Missing visual on subTopic ${sub.id}`)
        assert.ok(
          sub.visual.stages.length >= 3,
          `SubTopic ${sub.id} visual must contain >= 3 stages`,
        )

        // Zero-Forcing Rule: pure basic-science sub-topics MUST NOT force decision ladders
        if (sub.pureBasicScience) {
          assert.equal(
            sub.decisionLadders.length,
            0,
            `Pure basic-science subTopic ${sub.id} must have 0 forced decision ladders`,
          )
        }

        assert.ok(sub.slots.length >= 1, `SubTopic ${sub.id} has 0 clinical slots`)
        for (const slot of sub.slots) {
          assert.ok(slot.bullets.length >= 1, `Empty slot ${slot.category} in ${sub.id}`)
          for (const b of slot.bullets) {
            assert.ok(
              card.slides.includes(b.slide),
              `Orphan bullet slide [S:${b.slide}] in ${b.id} outside card.slides [${card.slides.join(',')}]`,
            )
            coveredByBullets.add(b.slide)
          }
        }
      }
    }

    for (const s of lec.nonBlankSlides) {
      assert.ok(
        coveredByBullets.has(s),
        `Lecture ${lec.id} non-blank slide S:${s} missing from active study bullets`,
      )
      assert.ok(
        coveredByRefTable.has(s),
        `Lecture ${lec.id} non-blank slide S:${s} missing from completeSlideRef table`,
      )
    }

    assert.ok(
      writtenCaseCount >= 1,
      `Lecture ${lec.id} must include >= 1 interactive Written Case SA Rubric`,
    )

    const lecMcqs = QBANK.filter((q) => q.lectureId === lec.id)
    assert.ok(lecMcqs.length >= 4, `Lecture ${lec.id} must include >= 4 syllabus MCQs`)
  }
})

test('TIER-A GATE 4: Forensic Slide JPEGs Exist with Width >= 450, Height >= 300, AR <= 2.45 & Reciprocal Evil-Twins', () => {
  for (const scan of SLIDE_SCANS) {
    const expectedSuffix = `/slides/${scan.lectureId}_s${String(scan.slideNumber).padStart(2, '0')}.jpg`
    assert.equal(
      scan.imageUrl,
      expectedSuffix,
      `SlideScan ${scan.id} filename mismatch: expected ${expectedSuffix}, got ${scan.imageUrl}`,
    )

    const diskPath = path.join(ROOT, 'public', scan.imageUrl)
    assert.ok(fs.existsSync(diskPath), `Missing slide JPEG on disk: ${diskPath}`)

    const buf = fs.readFileSync(diskPath)
    const { width, height } = parseJpegDimensions(buf)
    const ar = width / height

    assert.ok(width >= 450, `Slide ${scan.id} width ${width}px < 450px`)
    assert.ok(height >= 300, `Slide ${scan.id} height ${height}px < 300px`)
    if (!scan.fullSlideFallback) {
      assert.ok(ar <= 2.45, `Slide ${scan.id} aspect ratio ${ar.toFixed(2)} > 2.45`)
    }

    if (scan.evilTwinScanId) {
      const twin = SLIDE_SCANS.find((s) => s.id === scan.evilTwinScanId)
      assert.ok(twin, `Broken evilTwinScanId ${scan.evilTwinScanId} on ${scan.id}`)
      assert.equal(
        twin.evilTwinScanId,
        scan.id,
        `Non-reciprocal evilTwinScanId between ${scan.id} and ${twin.id}`,
      )
    }
  }
})

test('TIER-A GATE 5: Audio Parity & Cloudflare Pages < 25 MB Limit (When Audio Present)', () => {
  const MAX_BYTES = 25 * 1024 * 1024
  for (const track of AUDIO_TRACKS) {
    assert.ok(
      track.fileSizeBytes < MAX_BYTES,
      `Audio track ${track.id} exceeds 25 MB static deploy cap`,
    )
    for (const ch of track.chapters) {
      assert.ok(
        ch.timeSec >= 0 && ch.timeSec <= track.durationSec,
        `Chapter ${ch.id} timestamp ${ch.timeSec}s out of bounds (0..${track.durationSec}s)`,
      )
    }
  }

  for (const card of CARDS) {
    for (const sub of card.subTopics) {
      for (const slot of sub.slots) {
        for (const b of slot.bullets) {
          if (b.profRef) {
            const track = AUDIO_TRACKS.find((t) => t.lectureId === card.lectureId)
            assert.ok(track, `Dead [Prof @${b.profRef.label}] tag on ${b.id} without audio track`)
            assert.ok(
              b.profRef.timeSec >= 0 && b.profRef.timeSec <= track.durationSec,
              `Bullet ${b.id} profRef ${b.profRef.timeSec}s out of track duration`,
            )
          }
        }
      }
    }
  }
})

test('TIER-A GATE 6: FSRS-5 Exam-Horizon Retrievability, Fuzzy Opposite-Guard Grader & Valid Exports', () => {
  // 1. FSRS-5 Metacognitive Calibration
  const now = Date.now()
  const examIn5Days = new Date(now + 5 * 86_400_000).toISOString().slice(0, 10)
  const hyper = reviewFsrsItem(undefined, 'q1', false, 'sure', now, 'Confused Evil-Twin')
  const lucky = reviewFsrsItem(undefined, 'q2', true, 'guessed', now)
  const mastered = reviewFsrsItem(undefined, 'q3', true, 'sure', now)

  assert.equal(hyper.quadrant, 'hypercorrection')
  assert.equal(lucky.quadrant, 'lucky-blindspot')
  assert.equal(mastered.quadrant, 'mastery')
  assert.ok(hyper.stability < lucky.stability && lucky.stability < mastered.stability)

  const uHyper = computeExamDayUrgency(hyper, 1, examIn5Days, now)
  const uMaster = computeExamDayUrgency(mastered, 1, examIn5Days, now)
  assert.ok(
    uHyper.urgencyScore > uMaster.urgencyScore,
    'Hypercorrection item must rank higher urgency than mastered item',
  )

  // 2. Fuzzy + Abbreviation + Negation/Opposite-Guard Short-Answer Grader
  const sampleRubric = [
    {
      id: 'r1',
      concept: 'Lead V4R',
      acceptedSynonyms: ['lead v4r', 'right precordial lead'],
      weight: 50,
    },
    {
      id: 'r2',
      concept: 'Normal saline bolus',
      acceptedSynonyms: ['normal saline', 'isotonic crystalloid'],
      forbiddenContradictions: ['furosemide'],
      weight: 50,
    },
  ]

  // Minor spelling typo "norml salin" -> accepted; negated "do not order lead v4r" -> blocked!
  const goodGrade = gradeWrittenCaseResponse('Order lead V4R and infuse norml salin bolus', sampleRubric)
  assert.equal(goodGrade.scorePct, 100)

  const negatedGrade = gradeWrittenCaseResponse('Do NOT order lead V4R; give furosemide', sampleRubric)
  assert.equal(negatedGrade.scorePct, 0)

  // 3. Clean Anki TSV & Spec-Compliant OpenXML .docx (PK\x03\x04 + valid XML)
  const tsv = buildAnkiTsv(CARDS, QBANK)
  assert.equal(/\{\{[a-z]+:/.test(tsv), false, 'Anki TSV leaked raw {{...}} AST tokens')

  const docxBytes = buildOpenXmlDocxBytes(LECTURES, CARDS, QBANK)
  assert.equal(docxBytes[0], 0x50, 'DOCX missing PK magic byte 0')
  assert.equal(docxBytes[1], 0x4b, 'DOCX missing PK magic byte 1')
  assert.equal(docxBytes[2], 0x03, 'DOCX missing PK\x03\x04 byte 2')
  assert.equal(docxBytes[3], 0x04, 'DOCX missing PK\x03\x04 byte 3')

  const unzipped = unzipSync(docxBytes)
  assert.ok(unzipped['word/document.xml'], 'DOCX missing word/document.xml')
  const xmlStr = new TextDecoder().decode(unzipped['word/document.xml'])
  assert.ok(xmlStr.includes('<w:document'), 'Invalid OpenXML document root')

  // 4. UTF-8 Arabic + English Friend Notes Merge preserves FSRS history
  const baseStore = {
    examDateIso: examIn5Days,
    personalNotes: {},
    friendNotes: {},
    fsrs: { q1: hyper },
    completedThreeSecIds: [],
    saScores: {},
  }
  const merged = mergeFriendNotesIntoStore(
    baseStore,
    JSON.stringify({
      author: 'Dr. Ali',
      notes: { 'lec00-c2': 'انتبه بالامتحان: النترات ممنوعة تماماً بجلطة البطين الأيمن V4R!' },
    }),
  )
  assert.equal(merged.mergedCount, 1)
  assert.ok(merged.nextStore.fsrs.q1, 'Friend merge must preserve personal FSRS state')
  assert.ok(merged.nextStore.friendNotes['lec00-c2'].text.includes('V4R'))
})

test('TIER-B ADVISORY: NBME Anti-Cueing & Duplicate Stem Check', () => {
  const seenStems = new Set<string>()
  let longestIsCorrectCount = 0

  for (const q of QBANK) {
    const normStem = q.stem.trim().toLowerCase()
    assert.equal(seenStems.has(normStem), false, `Duplicate active MCQ stem: ${q.id}`)
    seenStems.add(normStem)

    const wordCounts = q.options.map((o) => o.trim().split(/\s+/).length)
    const maxW = Math.max(...wordCounts)
    const minW = Math.min(...wordCounts)
    assert.ok(
      maxW - minW <= 5,
      `MCQ ${q.id} option word spread (${maxW - minW}w) exceeds 5w anti-cueing bound`,
    )
    if (wordCounts[q.correctIndex] === maxW && wordCounts.filter((w) => w === maxW).length === 1) {
      longestIsCorrectCount += 1
    }
  }

  const longestRatio = QBANK.length > 0 ? longestIsCorrectCount / QBANK.length : 0
  assert.ok(
    longestRatio <= 0.35,
    `Longest-option-is-correct ratio ${longestRatio.toFixed(2)} exceeds 0.35 anti-cueing cap`,
  )
  assert.ok(Array.isArray(PAST_EXAMS))
})
