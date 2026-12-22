import { strToU8, zipSync } from 'fflate'
import type {
  EntityDecisionLadder,
  LadderStepKey,
  Lecture,
  McqItem,
  TheoryCard,
  UserStudyStore,
} from '../types/schema.ts'
import { formatMedicalTypography, stripRichTextMarkup } from './richTextParser.ts'

export const LADDER_LABELS: Record<LadderStepKey, string> = {
  dx1st: 'Best Initial (DX 1ST)',
  confirm: 'Gold Standard (CONFIRM)',
  nextAction: 'Immediate Next Step (ACTION)',
  rx1st: '1st-Line Mgmt (RX 1ST)',
  escalate: '2nd-Line / Escalation (ESCALATE)',
  avoidCi: 'Avoid / Contraindicated [!CI]',
}

export const LADDER_ORDER: LadderStepKey[] = [
  'dx1st',
  'confirm',
  'nextAction',
  'rx1st',
  'escalate',
  'avoidCi',
]

function sanitizeTsvCell(raw: string): string {
  return stripRichTextMarkup(raw, true)
    .replace(/\t/g, ' ')
    .replace(/\r?\n/g, ' | ')
    .trim()
}

export function formatLadderSummaryPlain(ladder: EntityDecisionLadder): string {
  const parts: string[] = []
  for (const key of LADDER_ORDER) {
    const val = ladder.steps[key]
    if (val) {
      parts.push(`${LADDER_LABELS[key]}: ${stripRichTextMarkup(val, false)}`)
    }
  }
  return parts.join(' ; ')
}

/**
 * 1. Clean Anki .tsv Export (0 {{...}} leaks, source-present EntityDecisionLadders only)
 */
export function buildAnkiTsv(cards: TheoryCard[], qbank: McqItem[]): string {
  const rows: string[] = ['#separator:tab', '#html:false', '#columns:Front\tBack\tTags']

  for (const card of cards) {
    // Active recall gate flashcard
    if (card.retrievalGate.kind === 'three-sec-check') {
      rows.push(
        [
          sanitizeTsvCell(`[${card.lectureId.toUpperCase()} S:${card.retrievalGate.slide}] ${card.retrievalGate.question}`),
          sanitizeTsvCell(card.retrievalGate.answer),
          `${card.lectureId} tier${card.tier} three_sec_check`,
        ].join('\t'),
      )
    } else {
      rows.push(
        [
          sanitizeTsvCell(`[${card.lectureId.toUpperCase()} Written Case S:${card.retrievalGate.slide}] ${card.retrievalGate.vignette} -- ${card.retrievalGate.prompt}`),
          sanitizeTsvCell(card.retrievalGate.modelAnswer),
          `${card.lectureId} tier${card.tier} written_case`,
        ].join('\t'),
      )
    }

    // Source-present Per-Entity Decision Ladders
    for (const sub of card.subTopics) {
      for (const ladder of sub.decisionLadders) {
        const summary = formatLadderSummaryPlain(ladder)
        if (summary) {
          rows.push(
            [
              sanitizeTsvCell(`Decision Ladder: ${ladder.entityName} (${card.title})`),
              sanitizeTsvCell(summary),
              `${card.lectureId} decision_ladder`,
            ].join('\t'),
          )
        }
      }
    }
  }

  for (const q of qbank) {
    const opts = q.options
      .map((o, idx) => `${String.fromCharCode(65 + idx)}) ${stripRichTextMarkup(o, false)}`)
      .join(' | ')
    const ans = `${String.fromCharCode(65 + q.correctIndex)}) ${stripRichTextMarkup(q.options[q.correctIndex], false)} -- ${stripRichTextMarkup(q.explanation, false)}`
    rows.push(
      [
        sanitizeTsvCell(`${q.stem} [${opts}]`),
        sanitizeTsvCell(ans),
        `${q.lectureId} mcq tier${q.tier}`,
      ].join('\t'),
    )
  }

  return rows.join('\n')
}

/**
 * 2. Clean Markdown .md Study Guide + Q&A Key
 */
export function buildMarkdownExport(
  lectures: Lecture[],
  cards: TheoryCard[],
  qbank: McqItem[],
): string {
  const lines: string[] = ['# APEX CROWN v62.0 — Written Medical Theory Study Compendium', '']

  for (const lec of lectures) {
    lines.push(`## ${lec.code}: ${lec.title} (${lec.specialty})`)
    lines.push('')
    const lecCards = cards.filter((c) => c.lectureId === lec.id)
    for (const card of lecCards) {
      lines.push(`### ${card.index}. ${card.title} [Slides ${card.slides.join(', ')}]`)
      for (const sub of card.subTopics) {
        lines.push(`#### ${sub.index}. ${sub.title}`)
        for (const slot of sub.slots) {
          lines.push(`- **${slot.category}**`)
          for (const b of slot.bullets) {
            lines.push(`  - ${formatMedicalTypography(stripRichTextMarkup(b.text, true))} [S:${b.slide}]`)
          }
        }
        for (const ladder of sub.decisionLadders) {
          lines.push(`- **Decision Ladder — ${ladder.entityName}**: ${formatLadderSummaryPlain(ladder)}`)
        }
      }
      lines.push(`> **${card.deltaTrap.title}**: ${stripRichTextMarkup(card.deltaTrap.body, false)}`)
      lines.push('')
    }

    const lecQs = qbank.filter((q) => q.lectureId === lec.id)
    if (lecQs.length > 0) {
      lines.push(`### ${lec.code} Written Q&A Key`)
      lecQs.forEach((q, idx) => {
        lines.push(`${idx + 1}. **${stripRichTextMarkup(q.stem, false)}**`)
        q.options.forEach((opt, oIdx) => {
          const mark = oIdx === q.correctIndex ? '[CORRECT]' : '   '
          lines.push(`   - ${String.fromCharCode(65 + oIdx)}) ${stripRichTextMarkup(opt, false)} ${mark}`)
        })
        lines.push(`   - *Explanation*: ${stripRichTextMarkup(q.explanation, false)}`)
      })
      lines.push('')
    }
  }

  return lines.join('\n')
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * 3. Standalone Offline Printable .html
 */
export function buildOfflineHtmlExport(
  lectures: Lecture[],
  cards: TheoryCard[],
  qbank: McqItem[],
): string {
  const sections = lectures
    .map((lec) => {
      const lecCards = cards.filter((c) => c.lectureId === lec.id)
      const cardsHtml = lecCards
        .map((card) => {
          const subsHtml = card.subTopics
            .map((sub) => {
              const slotsHtml = sub.slots
                .map(
                  (slot) =>
                    `<div class="slot"><strong>${escapeHtml(slot.category)}</strong><ul>${slot.bullets
                      .map(
                        (b) =>
                          `<li>${escapeHtml(formatMedicalTypography(stripRichTextMarkup(b.text, true)))} <span class="slide">[S:${b.slide}]</span></li>`,
                      )
                      .join('')}</ul></div>`,
                )
                .join('')
              const laddersHtml = sub.decisionLadders
                .map(
                  (l) =>
                    `<div class="ladder"><strong>Decision Ladder (${escapeHtml(l.entityName)}):</strong> ${escapeHtml(formatLadderSummaryPlain(l))}</div>`,
                )
                .join('')
              return `<div class="subtopic"><h4>${sub.index}. ${escapeHtml(sub.title)}</h4>${slotsHtml}${laddersHtml}</div>`
            })
            .join('')
          return `<article class="card"><h3>${card.index}. ${escapeHtml(card.title)}</h3>${subsHtml}<div class="trap"><strong>${escapeHtml(card.deltaTrap.title)}:</strong> ${escapeHtml(stripRichTextMarkup(card.deltaTrap.body, false))}</div></article>`
        })
        .join('')

      const lecQs = qbank.filter((q) => q.lectureId === lec.id)
      const qHtml = lecQs
        .map(
          (q, idx) =>
            `<div class="qitem"><p><strong>Q${idx + 1}.</strong> ${escapeHtml(stripRichTextMarkup(q.stem, false))}</p><p class="ans"><strong>Answer:</strong> ${String.fromCharCode(65 + q.correctIndex)}) ${escapeHtml(stripRichTextMarkup(q.options[q.correctIndex], false))} — ${escapeHtml(stripRichTextMarkup(q.explanation, false))}</p></div>`,
        )
        .join('')

      return `<section><h2>${escapeHtml(lec.code)}: ${escapeHtml(lec.title)}</h2>${cardsHtml}<h3>Written Q&amp;A Key</h3>${qHtml}</section>`
    })
    .join('')

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>APEX CROWN Offline Printable Study Guide</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; background: #fff; font-size: 9pt; line-height: 1.42; max-width: 860px; margin: 0 auto; padding: 16px; }
  h1 { font-size: 15pt; border-bottom: 1.5pt solid #0f172a; padding-bottom: 4px; }
  h2 { font-size: 12pt; margin-top: 18px; color: #0c4a6e; }
  h3 { font-size: 10.5pt; margin-bottom: 4px; }
  h4 { font-size: 9.5pt; margin: 6px 0 3px; }
  ul { margin: 3px 0 6px 18px; padding: 0; }
  .card { border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; margin-bottom: 10px; }
  .ladder, .trap, .qitem { break-inside: avoid; background: #f8fafc; border-left: 3px solid #0284c7; padding: 6px 8px; margin-top: 6px; }
  .trap { border-left-color: #d97706; }
  .slide { color: #475569; font-size: 8pt; font-family: monospace; }
</style>
</head>
<body>
  <h1>APEX CROWN v62.0 — Printable Written Theory &amp; Q&amp;A Key</h1>
  ${sections}
</body>
</html>`
}

function escapeXml(raw: string): string {
  // Strip invalid XML 1.0 control characters and escape 5 canonical entities
  return raw
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function docxParagraph(text: string, style?: 'Heading1' | 'Heading2' | 'Bold'): string {
  const safe = escapeXml(text)
  if (style === 'Heading1') {
    return `<w:p><w:pPr><w:spacing w:before="240" w:after="100"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="0F172A"/></w:rPr><w:t xml:space="preserve">${safe}</w:t></w:r></w:p>`
  }
  if (style === 'Heading2') {
    return `<w:p><w:pPr><w:spacing w:before="180" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:sz w:val="24"/><w:color w:val="0369A1"/></w:rPr><w:t xml:space="preserve">${safe}</w:t></w:r></w:p>`
  }
  if (style === 'Bold') {
    return `<w:p><w:r><w:rPr><w:b/><w:sz w:val="20"/></w:rPr><w:t xml:space="preserve">${safe}</w:t></w:r></w:p>`
  }
  return `<w:p><w:r><w:rPr><w:sz w:val="19"/></w:rPr><w:t xml:space="preserve">${safe}</w:t></w:r></w:p>`
}

/**
 * 4. Spec-Compliant Native OpenXML .docx Export (PK\x03\x04 ZIP via fflate)
 */
export function buildOpenXmlDocxBytes(
  lectures: Lecture[],
  cards: TheoryCard[],
  qbank: McqItem[],
): Uint8Array {
  const bodyParas: string[] = [
    docxParagraph('APEX CROWN v62.0 — Written Medical Theory & Q&A Compendium', 'Heading1'),
  ]

  for (const lec of lectures) {
    bodyParas.push(docxParagraph(`${lec.code}: ${lec.title} (${lec.specialty})`, 'Heading1'))
    const lecCards = cards.filter((c) => c.lectureId === lec.id)
    for (const card of lecCards) {
      bodyParas.push(
        docxParagraph(`${card.index}. ${card.title} [Slides ${card.slides.join(', ')}]`, 'Heading2'),
      )
      for (const sub of card.subTopics) {
        bodyParas.push(docxParagraph(`${sub.index}. ${sub.title}`, 'Bold'))
        for (const slot of sub.slots) {
          bodyParas.push(docxParagraph(`[${slot.category}]`, 'Bold'))
          for (const b of slot.bullets) {
            bodyParas.push(
              docxParagraph(
                `• ${formatMedicalTypography(stripRichTextMarkup(b.text, true))} [S:${b.slide}]`,
              ),
            )
          }
        }
        for (const ladder of sub.decisionLadders) {
          bodyParas.push(
            docxParagraph(
              `Decision Ladder (${ladder.entityName}): ${formatLadderSummaryPlain(ladder)}`,
              'Bold',
            ),
          )
        }
      }
      bodyParas.push(
        docxParagraph(
          `${card.deltaTrap.title}: ${stripRichTextMarkup(card.deltaTrap.body, false)}`,
        ),
      )
    }

    const lecQs = qbank.filter((q) => q.lectureId === lec.id)
    if (lecQs.length > 0) {
      bodyParas.push(docxParagraph(`${lec.code} Written Q&A Answer Key`, 'Heading2'))
      lecQs.forEach((q, idx) => {
        bodyParas.push(
          docxParagraph(`Q${idx + 1}. ${stripRichTextMarkup(q.stem, false)}`, 'Bold'),
        )
        q.options.forEach((opt, oIdx) => {
          const tag = oIdx === q.correctIndex ? ' [CORRECT]' : ''
          bodyParas.push(
            docxParagraph(
              `   ${String.fromCharCode(65 + oIdx)}) ${stripRichTextMarkup(opt, false)}${tag}`,
            ),
          )
        })
        bodyParas.push(
          docxParagraph(`   Rationale: ${stripRichTextMarkup(q.explanation, false)}`),
        )
      })
    }
  }

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyParas.join('\n    ')}
    <w:sectPr>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="720" w:right="720" w:bottom="720" w:left="720"/>
    </w:sectPr>
  </w:body>
</w:document>`

  return zipSync({
    '[Content_Types].xml': strToU8(contentTypesXml),
    '_rels/.rels': strToU8(relsXml),
    'word/document.xml': strToU8(documentXml),
  })
}

/**
 * 5. UTF-8-Safe Friend Notes Merge (never overwrites user's personal FSRS progress)
 */
export interface FriendNotesPayload {
  author: string
  notes: Record<string, string>
}

export function exportFriendNotesPayload(
  author: string,
  personalNotes: Record<string, string>,
): string {
  const payload: FriendNotesPayload = {
    author: author.trim() || 'Colleague',
    notes: personalNotes,
  }
  return JSON.stringify(payload, null, 2)
}

export function mergeFriendNotesIntoStore(
  currentStore: UserStudyStore,
  rawJson: string,
): { nextStore: UserStudyStore; mergedCount: number } {
  const parsed = JSON.parse(rawJson) as Partial<FriendNotesPayload & UserStudyStore>
  const incomingNotes = parsed.notes ?? parsed.personalNotes ?? {}
  const author = typeof parsed.author === 'string' && parsed.author.trim() ? parsed.author.trim() : 'Peer Note'

  const nextFriendNotes = { ...currentStore.friendNotes }
  let mergedCount = 0

  for (const [cardId, text] of Object.entries(incomingNotes)) {
    if (typeof text === 'string' && text.trim().length > 0) {
      nextFriendNotes[cardId] = {
        author,
        text: text.trim(),
        updatedAt: new Date().toISOString().slice(0, 10),
      }
      mergedCount += 1
    }
  }

  return {
    nextStore: {
      ...currentStore,
      friendNotes: nextFriendNotes,
    },
    mergedCount,
  }
}

export function triggerBrowserDownload(
  filename: string,
  content: string | Uint8Array,
  mimeType: string,
): void {
  const blobPart =
    typeof content === 'string'
      ? content
      : new Uint8Array(content)
  const blob = new Blob([blobPart], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
