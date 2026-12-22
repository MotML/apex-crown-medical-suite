import { Columns2, Maximize2, X } from 'lucide-react'
import { useState } from 'react'
import type { SlideScan } from '../types/schema.ts'
import { formatMedicalTypography, resolveAssetUrl } from '../utils/richTextParser.ts'

interface SlideAtlasTabProps {
  slideScans: SlideScan[]
  onOpenScan: (scan: SlideScan) => void
}

export function SlideAtlasTab({ slideScans, onOpenScan }: SlideAtlasTabProps) {
  const [modalityFilter, setModalityFilter] = useState<string>('ALL')
  const [comparePair, setComparePair] = useState<[SlideScan, SlideScan] | null>(null)

  const modalities = ['ALL', ...Array.from(new Set(slideScans.map((s) => s.modality)))]
  const filtered = slideScans.filter(
    (s) => modalityFilter === 'ALL' || s.modality === modalityFilter,
  )

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold tracking-tight text-[var(--fg-primary)]">
            Forensic Slide Atlas &amp; Evil-Twin Plate Comparator
          </h1>
          <p className="text-xs text-[var(--fg-muted)]">
            Auto-cropped balanced plates (AR ≤ 2.45) rendered strictly with object-contain
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-1.5">
          {modalities.map((mod) => (
            <button
              key={mod}
              type="button"
              onClick={() => setModalityFilter(mod)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                modalityFilter === mod
                  ? 'bg-[var(--accent-primary)] text-white border-[var(--accent-primary)]'
                  : 'bg-[var(--bg-subtle)] text-[var(--fg-secondary)] border-[var(--border-subtle)]'
              }`}
            >
              {mod}
            </button>
          ))}
        </div>
      </section>

      {/* Evil-Twin Side-by-Side Plate Comparator */}
      {comparePair && (
        <section className="rounded-2xl border-2 border-[var(--accent-primary)] bg-[var(--bg-surface)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-bold text-[var(--fg-primary)]">
              <Columns2 className="w-4 h-4 text-[var(--accent-primary)]" />
              <span>
                Evil-Twin Differential Plate Comparison: S:{comparePair[0].slideNumber} vs. S:
                {comparePair[1].slideNumber}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setComparePair(null)}
              className="p-1 rounded hover:bg-[var(--bg-subtle)] cursor-pointer"
              aria-label="Close Evil-Twin comparison"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {comparePair.map((sc) => (
              <div
                key={sc.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/50 p-3 space-y-2"
              >
                <div className="h-52 rounded-lg bg-slate-950/95 p-2 flex items-center justify-center">
                  <img
                    src={resolveAssetUrl(sc.imageUrl)}
                    alt={sc.title}
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="text-xs font-bold text-[var(--fg-primary)]">
                  [S:{sc.slideNumber}] {sc.title}
                </div>
                <p className="text-xs text-[var(--fg-secondary)]">
                  {formatMedicalTypography(sc.caption)}
                </p>
              </div>
            ))}
          </div>
          {comparePair[0].evilTwinDistinction && (
            <div className="p-2.5 rounded-lg bg-[var(--shield-bg)] border border-[var(--shield-border)] text-xs text-[var(--shield-fg)]">
              <strong>Key Exam Discriminator:</strong>{' '}
              {formatMedicalTypography(comparePair[0].evilTwinDistinction)}
            </div>
          )}
        </section>
      )}

      {/* Forensic Slide Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((scan) => {
          const twin = scan.evilTwinScanId
            ? slideScans.find((s) => s.id === scan.evilTwinScanId)
            : undefined

          return (
            <article
              key={scan.id}
              className="print-atomic rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden flex flex-col"
            >
              <div
                onClick={() => onOpenScan(scan)}
                className="print-photo-frame h-48 bg-slate-950/95 p-2.5 flex items-center justify-center relative group cursor-pointer"
              >
                <img
                  src={resolveAssetUrl(scan.imageUrl)}
                  alt={scan.title}
                  className="max-h-full max-w-full object-contain"
                />
                <span className="no-print absolute top-2 right-2 p-1.5 rounded-lg bg-slate-900/80 text-white opacity-80 group-hover:opacity-100">
                  <Maximize2 className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono-med text-[var(--fg-muted)]">
                    <span>
                      {scan.lectureId.toUpperCase()} • S:{scan.slideNumber}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">
                      {scan.modality}
                    </span>
                  </div>
                  <h2 className="text-sm font-bold text-[var(--fg-primary)] mt-1">
                    {scan.title}
                  </h2>
                  <p className="text-xs text-[var(--fg-secondary)] mt-1 leading-relaxed">
                    {formatMedicalTypography(scan.caption)}
                  </p>
                </div>

                {twin && (
                  <button
                    type="button"
                    onClick={() => setComparePair([scan, twin])}
                    className="no-print w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[var(--border-strong)] bg-[var(--bg-subtle)] text-[var(--fg-primary)] hover:border-[var(--accent-primary)] cursor-pointer"
                  >
                    <Columns2 className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                    <span>Compare Evil-Twin (S:{twin.slideNumber})</span>
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

export function SlideLightboxModal({
  scan,
  onClose,
}: {
  scan: SlideScan | null
  onClose: () => void
}) {
  if (!scan) return null
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Slide S:${scan.slideNumber} Lightbox`}
      className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-4xl w-full rounded-2xl border border-slate-700 bg-slate-900 text-slate-100 overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <div className="text-sm font-bold">
            [{scan.lectureId.toUpperCase()} • Slide S:{scan.slideNumber}] {scan.title}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 cursor-pointer"
            aria-label="Close slide lightbox"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 bg-slate-950 flex items-center justify-center max-h-[70vh]">
          <img
            src={resolveAssetUrl(scan.imageUrl)}
            alt={scan.title}
            className="max-h-[64vh] max-w-full object-contain"
          />
        </div>
        <div className="px-4 py-3 text-xs text-slate-300 border-t border-slate-800 leading-relaxed">
          {formatMedicalTypography(scan.caption)}
        </div>
      </div>
    </div>
  )
}
