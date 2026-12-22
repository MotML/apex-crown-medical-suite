import { BookOpen, Eye, HelpCircle, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { GlossaryEntry, SlideScan } from '../types/schema.ts'
import { parseRichTextAst } from '../utils/richTextParser.ts'

interface RichTextProps {
  text: string
  glossary?: GlossaryEntry[]
  slideScans?: SlideScan[]
  examNeutral?: boolean
  onOpenScan?: (scan: SlideScan) => void
}

const NEGATIVE_QUALIFIERS_REGEX = /\b(EXCEPT|NOT|LEAST|FALSE|INCORRECT)\b/g

function renderExamNeutralSegment(content: string, keyPrefix: string) {
  const parts: React.ReactNode[] = []
  let lastIdx = 0
  NEGATIVE_QUALIFIERS_REGEX.lastIndex = 0
  let m = NEGATIVE_QUALIFIERS_REGEX.exec(content)
  while (m !== null) {
    if (m.index > lastIdx) {
      parts.push(content.slice(lastIdx, m.index))
    }
    parts.push(
      <strong
        key={`${keyPrefix}-neg-${m.index}`}
        className="font-bold underline decoration-2 underline-offset-2"
      >
        {m[1]}
      </strong>,
    )
    lastIdx = m.index + m[0].length
    m = NEGATIVE_QUALIFIERS_REGEX.exec(content)
  }
  if (lastIdx < content.length) {
    parts.push(content.slice(lastIdx))
  }
  return parts
}

export function RichText({
  text,
  glossary = [],
  slideScans = [],
  examNeutral = false,
  onOpenScan,
}: RichTextProps) {
  const [openWhyIndex, setOpenWhyIndex] = useState<number | null>(null)
  const [revealedSet, setRevealedSet] = useState<Record<number, boolean>>({})
  const [activeGlossary, setActiveGlossary] = useState<{
    entry: GlossaryEntry
    rect: DOMRect
  } | null>(null)
  const popoverRef = useRef<HTMLDivElement | null>(null)

  const tokens = useMemo(() => parseRichTextAst(text, true), [text])

  const glossaryMatcher = useMemo(() => {
    if (examNeutral || glossary.length === 0) return null
    const map = new Map<string, GlossaryEntry>()
    const phrases: string[] = []
    for (const g of glossary) {
      const allTerms = [g.term, ...(g.aliases ?? [])]
      for (const t of allTerms) {
        const clean = t.trim()
        if (clean.length >= 3) {
          map.set(clean.toLowerCase(), g)
          phrases.push(clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        }
      }
    }
    if (phrases.length === 0) return null
    phrases.sort((a, b) => b.length - a.length)
    return {
      regex: new RegExp(`\\b(${phrases.join('|')})\\b`, 'gi'),
      map,
    }
  }, [examNeutral, glossary])

  useEffect(() => {
    if (!activeGlossary) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveGlossary(null)
    }
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setActiveGlossary(null)
      }
    }
    window.addEventListener('keydown', handleKey)
    window.addEventListener('mousedown', handleClickOutside)
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('mousedown', handleClickOutside)
    }
  }, [activeGlossary])

  const toggleReveal = (idx: number) => {
    setRevealedSet((prev) => ({ ...prev, [idx]: !prev[idx] }))
  }

  const renderPlainWithGlossary = (segment: string, tokenIdx: number) => {
    if (examNeutral) {
      return renderExamNeutralSegment(segment, `tok-${tokenIdx}`)
    }
    if (!glossaryMatcher) return segment

    const nodes: React.ReactNode[] = []
    let last = 0
    glossaryMatcher.regex.lastIndex = 0
    let match = glossaryMatcher.regex.exec(segment)
    while (match !== null) {
      if (match.index > last) {
        nodes.push(segment.slice(last, match.index))
      }
      const matchedText = match[0]
      const entry = glossaryMatcher.map.get(matchedText.toLowerCase())
      if (entry) {
        const matchOffset = match.index
        nodes.push(
          <button
            key={`gl-${tokenIdx}-${matchOffset}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
              setActiveGlossary({ entry, rect })
            }}
            className="inline border-b border-dotted border-[var(--accent-primary)] text-inherit hover:text-[var(--accent-primary)] transition-colors cursor-pointer bg-transparent p-0 font-inherit"
            title={`Glossary: ${entry.term}`}
          >
            {matchedText}
          </button>,
        )
      } else {
        nodes.push(matchedText)
      }
      last = match.index + matchedText.length
      match = glossaryMatcher.regex.exec(segment)
    }
    if (last < segment.length) {
      nodes.push(segment.slice(last))
    }
    return nodes
  }

  const linkedScan = activeGlossary?.entry.linkedScanId
    ? slideScans.find((s) => s.id === activeGlossary.entry.linkedScanId)
    : undefined

  return (
    <>
      <span className="leading-relaxed">
        {tokens.map((tok, idx) => {
          switch (tok.type) {
            case 'bold':
              return (
                <strong key={idx} className="font-semibold text-[var(--fg-primary)]">
                  {examNeutral
                    ? renderExamNeutralSegment(tok.content, `b-${idx}`)
                    : tok.content}
                </strong>
              )
            case 'underline':
              return (
                <span
                  key={idx}
                  data-revealed={revealedSet[idx] ? 'true' : 'false'}
                  onClick={() => toggleReveal(idx)}
                  className="blur-maskable underline decoration-[var(--accent-primary)] decoration-2 underline-offset-3 font-medium"
                >
                  {tok.content}
                </span>
              )
            case 'cr':
            case 'am':
            case 'em':
            case 'bl':
              return (
                <mark
                  key={idx}
                  data-revealed={revealedSet[idx] ? 'true' : 'false'}
                  onClick={() => toggleReveal(idx)}
                  className={`mildliner mild-${tok.type} blur-maskable`}
                >
                  {tok.content}
                </mark>
              )
            case 'code':
              return (
                <code
                  key={idx}
                  data-revealed={revealedSet[idx] ? 'true' : 'false'}
                  onClick={() => toggleReveal(idx)}
                  className="med-code-chip blur-maskable"
                >
                  {tok.content}
                </code>
              )
            case 'why':
              return (
                <span key={idx} className="inline-flex items-baseline align-baseline ml-1">
                  <button
                    type="button"
                    onClick={() => setOpenWhyIndex(openWhyIndex === idx ? null : idx)}
                    className="no-print inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[11px] font-medium rounded border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--fg-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
                    aria-expanded={openWhyIndex === idx}
                  >
                    <HelpCircle className="w-3 h-3" />
                    <span>Why?</span>
                  </button>
                  {openWhyIndex === idx && (
                    <span className="ml-1.5 px-2 py-0.5 text-xs rounded bg-[var(--accent-soft)] text-[var(--fg-primary)] border border-[var(--border-subtle)]">
                      {tok.content}
                    </span>
                  )}
                  <span className="hidden print-only-reveal text-xs italic text-slate-700 ml-1">
                    (Mechanism: {tok.content})
                  </span>
                </span>
              )
            default:
              return <span key={idx}>{renderPlainWithGlossary(tok.content, idx)}</span>
          }
        })}
      </span>

      {activeGlossary &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-50 pointer-events-none">
            <div
              ref={popoverRef}
              role="dialog"
              aria-label={`Glossary: ${activeGlossary.entry.term}`}
              style={
                window.innerWidth >= 640
                  ? {
                      top: Math.min(
                        window.innerHeight - 230,
                        Math.max(16, activeGlossary.rect.bottom + 8),
                      ),
                      left: Math.min(
                        window.innerWidth - 356,
                        Math.max(16, activeGlossary.rect.left),
                      ),
                    }
                  : undefined
              }
              className="pointer-events-auto fixed sm:w-[340px] max-sm:inset-x-0 max-sm:bottom-0 max-sm:rounded-t-2xl sm:rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-strong)] shadow-xl p-4 text-sm"
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
                  <span className="font-semibold text-[var(--fg-primary)]">
                    {activeGlossary.entry.term}
                  </span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)] text-[var(--fg-muted)]">
                    {activeGlossary.entry.category}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveGlossary(null)}
                  className="p-1 rounded hover:bg-[var(--bg-subtle)] text-[var(--fg-muted)] cursor-pointer"
                  aria-label="Close glossary"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[var(--fg-secondary)] text-xs leading-relaxed mb-2">
                {activeGlossary.entry.definition}
              </p>
              <div className="text-xs px-2.5 py-1.5 rounded bg-[var(--shield-bg)] text-[var(--shield-fg)] border border-[var(--shield-border)]">
                <strong>Exam Distinction:</strong> {activeGlossary.entry.examDistinction}
              </div>
              {linkedScan && onOpenScan && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenScan(linkedScan)
                    setActiveGlossary(null)
                  }}
                  className="mt-2.5 w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-subtle)] hover:bg-[var(--accent-soft)] text-xs font-medium text-[var(--fg-primary)] transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect Linked Slide S:{linkedScan.slideNumber}</span>
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
