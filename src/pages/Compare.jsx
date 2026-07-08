import { useState, useMemo, useRef, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronLeft, X } from 'lucide-react'

import cards         from '../data/cards.json'
import CardVisual    from '../components/CardVisual'
import { calculateRewards, formatCurrency } from '../utils/rewardsCalculator'
import { getCardMatches }                   from '../utils/matchingAlgorithm'

// ─── Constants ────────────────────────────────────────────────────────────────

const DEFAULT_SPENDING = {
  dining: 0, groceries: 0, gas: 0,
  travel: 0, shopping: 0, subscriptions: 0, other: 0,
}

// Higher ordinal = better outcome for the user in each dimension
const CREDIT_ORDER = { poor: 1, fair: 2, good: 3, excellent: 4 }
const ODDS_ORDER   = { high: 3, medium: 2, low: 1 }

const ODDS_STYLE = {
  high:   'bg-emerald-100 text-emerald-700',
  medium: 'bg-amber-100 text-amber-700',
  low:    'bg-red-100 text-red-700',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function safeParseJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback }
  catch { return fallback }
}

// Extract the leading number from an APR string like "19.24%-29.99%"
function parseFirstAPR(str) {
  if (!str || /^N\/A/i.test(str)) return null
  const m = str.match(/[\d.]+/)
  return m ? parseFloat(m[0]) : null
}

/**
 * Given an array of numeric values (nulls for empty/unavailable slots),
 * return the single winner's index, or the indices of all tied-for-best values.
 * direction: 'min' = lower is better | 'max' = higher is better
 */
function getBestInfo(numericValues, direction) {
  if (!direction) return { bestSlot: null, tiedSlots: [] }

  const valid = numericValues.reduce((acc, v, i) => {
    const n = Number(v)
    if (v !== null && v !== undefined && !isNaN(n)) acc.push({ n, i })
    return acc
  }, [])

  if (valid.length < 2) return { bestSlot: null, tiedSlots: [] }

  const best = direction === 'min'
    ? Math.min(...valid.map(p => p.n))
    : Math.max(...valid.map(p => p.n))

  const tied = valid.filter(p => Math.abs(p.n - best) < 0.001).map(p => p.i)

  if (tied.length === 1) return { bestSlot: tied[0], tiedSlots: [] }
  // Multiple tied for best → show "Similar" on each, no green highlight
  return { bestSlot: null, tiedSlots: tied }
}

// ─── Sub-components ───────────────────────────────────────────────────────────

// Full-width section divider row spanning all grid columns
function SectionHeader({ children }) {
  return (
    <div className="col-span-full bg-gray-50 py-3 px-5 text-sm font-bold text-[#0F172A] border-b border-gray-100">
      {children}
    </div>
  )
}

/**
 * One comparison row: a label cell followed by N value cells.
 * Returns a Fragment so children flow directly into the parent CSS grid.
 */
function CompareRow({ label, cells, direction }) {
  const { bestSlot, tiedSlots } = useMemo(
    () => getBestInfo(cells.map(c => c.numeric), direction),
    [cells, direction]
  )

  return (
    <>
      <div className="py-4 px-5 text-xs font-medium text-gray-500 border-b border-gray-100 flex items-center">
        {label}
      </div>

      {cells.map((cell, i) => (
        <div
          key={i}
          className={`py-4 px-5 text-sm border-b border-gray-100 border-l-4 flex flex-col justify-center gap-0.5
            ${bestSlot === i
              ? 'bg-emerald-50/80 border-l-[#10B981]'
              : 'border-l-transparent'
            }`}
        >
          <span className="leading-snug">{cell.display}</span>
          {tiedSlots.includes(i) && (
            <span className="text-[10px] text-gray-400 font-medium">Similar</span>
          )}
        </div>
      ))}
    </>
  )
}

// Shown when the URL contains fewer than 2 valid card IDs
function EmptyState() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <p className="text-5xl mb-4">⚖️</p>
        <h2 className="font-bold text-[#0F172A] text-xl mb-3">
          Select at least 2 cards to compare them side by side
        </h2>
        <p className="text-gray-500 text-sm mb-6 leading-relaxed">
          Go to your results and check the Compare box on 2 or more cards.
        </p>
        <Link
          to="/results"
          className="inline-block bg-[#0F172A] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#1e293b] transition-colors text-sm"
        >
          Go to My Results
        </Link>
      </div>
    </div>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Compare() {
  const [searchParams, setSearchParams] = useSearchParams()

  /*
   * Scroll-sync refs
   *
   * The sticky header sits OUTSIDE the overflow-x-auto table wrapper so
   * position: sticky is relative to the viewport (not a scroll container).
   * The header uses overflow-x: clip (which clips without creating a scroll
   * container — unlike overflow: hidden). When the table scrolls horizontally,
   * JS translates the header's inner div to match, keeping columns aligned.
   */
  const headerInnerRef  = useRef(null)
  const tableWrapperRef = useRef(null)

  useEffect(() => {
    const table = tableWrapperRef.current
    if (!table) return
    const sync = () => {
      if (headerInnerRef.current) {
        headerInnerRef.current.style.transform = `translateX(-${table.scrollLeft}px)`
      }
    }
    table.addEventListener('scroll', sync, { passive: true })
    return () => table.removeEventListener('scroll', sync)
  }, [])

  // ── Slot management ───────────────────────────────────────────────────────

  // Slots are seeded from the URL once on mount.
  // Removing a card nulls that slot; the column stays as an "Add a card" box.
  const [slots, setSlots] = useState(() => {
    const ids = (new URLSearchParams(window.location.search).get('cards') ?? '')
      .split(',').filter(Boolean).slice(0, 3)
    while (ids.length < 2) ids.push(null)  // always maintain ≥ 2 slot positions
    return ids
  })

  const activeCards = slots.map(id =>
    id ? (cards.find(c => c.id === id) ?? null) : null
  )
  const validCards = activeCards.filter(Boolean)

  // ── Personalised data ─────────────────────────────────────────────────────

  const quizAnswers = useMemo(() => safeParseJSON('cardmatch_quiz_answers', null), [])

  const matchDataMap = useMemo(() => {
    if (!quizAnswers) return {}
    return Object.fromEntries(
      getCardMatches(quizAnswers, cards).map(c => [c.id, c])
    )
  }, [quizAnswers])

  const rewardsDataMap = useMemo(() => {
    const sp = quizAnswers?.spending ?? DEFAULT_SPENDING
    return Object.fromEntries(
      validCards.map(card => [card.id, calculateRewards(sp, card)])
    )
  }, [validCards, quizAnswers])

  const removeSlot = (slotIndex) => {
    const next = [...slots]
    next[slotIndex] = null
    setSlots(next)
    const active = next.filter(Boolean)
    setSearchParams(active.length > 0 ? { cards: active.join(',') } : {})
  }

  // ── Early exits ───────────────────────────────────────────────────────────

  if (validCards.length < 2) return <EmptyState />

  // ── Grid dimensions ───────────────────────────────────────────────────────

  const N           = slots.length  // 2 or 3
  const colTemplate = `160px repeat(${N}, minmax(200px, 1fr))`
  const minWidth    = N === 2 ? '568px' : '768px'

  // ── Cell data for each comparison row ─────────────────────────────────────

  const feeCells = activeCards.map(c => ({
    display: c ? (c.annualFee === 0 ? 'No Annual Fee' : `$${c.annualFee}/year`) : '—',
    numeric: c ? c.annualFee : null,
  }))

  const aprCells = activeCards.map(c => ({
    display: c ? c.regularAPR : '—',
    numeric: c ? parseFirstAPR(c.regularAPR) : null,
  }))

  const bonusCells = activeCards.map(c => ({
    display: c
      ? <span className="text-xs leading-relaxed line-clamp-3">{c.signupBonus}</span>
      : '—',
    numeric: null,  // display-only row, no winner highlight
  }))

  const bonusSpendCells = activeCards.map(c => ({
    display: c
      ? (c.signupBonusSpend === 0 ? 'No minimum' : `$${c.signupBonusSpend.toLocaleString()}`)
      : '—',
    numeric: c ? c.signupBonusSpend : null,
  }))

  const topRateCells = activeCards.map(c => {
    if (!c) return { display: '—', numeric: null }
    const [topCat, topRate] = Object.entries(c.rewardRates).reduce(
      (best, [cat, rate]) => (rate > best[1] ? [cat, rate] : best),
      ['other', 0]
    )
    return { display: `${topRate}% on ${topCat}`, numeric: topRate }
  })

  const rewardsCells = activeCards.map(c => {
    if (!c) return { display: '—', numeric: null }
    if (!quizAnswers) return { display: 'Take the quiz first', numeric: null }
    const val = rewardsDataMap[c.id]?.totalAnnualRewards ?? 0
    return { display: formatCurrency(val), numeric: val }
  })

  const oddsCells = activeCards.map(c => {
    if (!c || !quizAnswers) return { display: '—', numeric: null }
    const match = matchDataMap[c.id]
    if (!match) return { display: '—', numeric: null }
    const odds = match.approvalOdds
    return {
      display: (
        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${ODDS_STYLE[odds] ?? ''}`}>
          {odds.charAt(0).toUpperCase() + odds.slice(1)}
        </span>
      ),
      numeric: ODDS_ORDER[odds] ?? null,
    }
  })

  const creditCells = activeCards.map(c => ({
    display: c
      ? c.creditScoreRequired.charAt(0).toUpperCase() + c.creditScoreRequired.slice(1)
      : '—',
    // Lower ordinal = easier to qualify for = better for the user
    numeric: c ? CREDIT_ORDER[c.creditScoreRequired] : null,
  }))

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">

      {/* ── Page header ───────────────────────────────────────────── */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3">
          <Link
            to="/results"
            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#0F172A] transition-colors font-medium mb-1"
          >
            <ChevronLeft size={15} strokeWidth={2.5} />
            Back to Results
          </Link>
          <p className="text-xs text-gray-400">
            <Link to="/" className="hover:text-[#0F172A] transition-colors">Home</Link>
            {' → '}
            <Link to="/results" className="hover:text-[#0F172A] transition-colors">Results</Link>
            {' → '}
            <span className="text-gray-600">Compare</span>
          </p>
          <div className="mt-3">
            <h1 className="font-bold text-[#0F172A] text-2xl md:text-3xl">Compare Cards</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Comparing {validCards.length} card{validCards.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      {/*
        ── Sticky card header ───────────────────────────────────────
        Sits OUTSIDE the overflow-x-auto table so position: sticky
        remains relative to the viewport (not a scroll container).
        overflow-x: clip clips horizontally without creating a scroll
        context, preserving vertical sticky behaviour.
        JS translates the inner content to match the table's scrollLeft.
      */}
      <div
        className="sticky top-16 z-30 bg-white border-b border-gray-200 shadow-sm"
        style={{ overflowX: 'clip' }}
      >
        <div ref={headerInnerRef} style={{ minWidth }}>
          <div className="grid" style={{ gridTemplateColumns: colTemplate }}>

            {/* Empty label-column spacer */}
            <div className="border-r border-gray-100" />

            {/* One column per slot */}
            {activeCards.map((card, i) => (
              <div key={slots[i] ?? `empty-${i}`} className="py-4 px-4 border-l border-gray-100">
                {card ? (
                  <div className="flex flex-col gap-2">
                    <CardVisual card={card} size="sm" />

                    <div>
                      <p className="font-bold text-[#0F172A] text-sm leading-tight line-clamp-2">
                        {card.name}
                      </p>
                      <p className="text-gray-400 text-xs mt-0.5">{card.issuer}</p>
                    </div>

                    {/* Match score — only available when quiz has been taken */}
                    {(() => {
                      const match = matchDataMap[card.id]
                      if (!match) return null
                      const score = match.matchScore
                      const bg = score >= 80 ? 'bg-[#F59E0B]' : score >= 60 ? 'bg-[#10B981]' : 'bg-gray-400'
                      return (
                        <span className={`inline-flex items-center gap-1 self-start px-2 py-1 rounded-full ${bg}`}>
                          <span className="text-white font-bold text-xs">{score}%</span>
                          <span className="text-white/75 text-[10px]">Match</span>
                        </span>
                      )
                    })()}

                    {/* Apply Now */}
                    <a
                      href={card.affiliateURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block w-full py-2 text-center bg-[#F59E0B] text-[#0F172A] font-bold text-xs rounded-lg hover:bg-amber-400 transition-colors duration-150"
                    >
                      Apply Now
                    </a>
                    <p className="text-[9px] text-gray-300 text-center -mt-1.5">Ad</p>

                    {/* Remove + Full Details */}
                    <div className="flex items-center justify-between">
                      <button
                        onClick={() => removeSlot(i)}
                        className="flex items-center gap-0.5 text-[10px] text-gray-400 hover:text-red-500 transition-colors duration-150"
                      >
                        <X size={11} strokeWidth={2} />
                        Remove
                      </button>
                      <Link
                        to={`/card/${card.id}`}
                        className="text-[10px] text-[#0F172A] font-semibold hover:underline"
                      >
                        Full Details →
                      </Link>
                    </div>
                  </div>
                ) : (
                  /* Empty slot — stays visible after a card is removed */
                  <div className="min-h-[180px] border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center gap-2 p-4">
                    <span className="text-gray-300 text-xl leading-none">+</span>
                    <Link
                      to="/results"
                      className="text-xs text-gray-400 text-center hover:text-[#0F172A] transition-colors leading-snug"
                    >
                      Add a card
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/*
        ── Horizontally scrollable comparison content ───────────────
        overflow-x: auto lets this scroll independently from the sticky
        header. JS syncs the header's translateX to this element's
        scrollLeft so columns remain aligned during horizontal scroll.
      */}
      <div className="overflow-x-auto" ref={tableWrapperRef}>
        <div style={{ minWidth }}>

          {/* ── Comparison table ──────────────────────────────────── */}
          <div
            className="grid bg-white mt-4 mx-4 rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
            style={{ gridTemplateColumns: colTemplate }}
          >
            {/* Costs */}
            <SectionHeader>💰 Costs</SectionHeader>
            <CompareRow label="Annual Fee"  cells={feeCells} direction="min" />
            <CompareRow label="Regular APR" cells={aprCells} direction="min" />

            {/* Sign-Up Bonus */}
            <SectionHeader>🎁 Sign-Up Bonus</SectionHeader>
            <CompareRow label="Bonus"          cells={bonusCells}      direction={null} />
            <CompareRow label="Spend Required" cells={bonusSpendCells} direction="min"  />

            {/* Rewards */}
            <SectionHeader>💵 Rewards</SectionHeader>
            <CompareRow label="Top Rate"            cells={topRateCells} direction="max" />
            <CompareRow label="Est. Annual Rewards" cells={rewardsCells} direction="max" />

            {/* Eligibility */}
            <SectionHeader>✅ Eligibility</SectionHeader>
            {quizAnswers && (
              <CompareRow label="Approval Odds"   cells={oddsCells}   direction="max" />
            )}
            <CompareRow label="Min. Credit Score" cells={creditCells} direction="min" />
          </div>

          {/* ── Bottom Apply row ───────────────────────────────────── */}
          <div
            className="grid bg-white mt-4 mx-4 rounded-2xl border border-gray-100 shadow-sm"
            style={{ gridTemplateColumns: colTemplate }}
          >
            <div className="py-5 px-5 flex items-center text-sm font-semibold text-[#0F172A]">
              Ready to apply?
            </div>
            {activeCards.map((card, i) => (
              <div key={i} className="py-4 px-4 border-l border-gray-100 flex items-center">
                {card ? (
                  <a
                    href={card.affiliateURL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full py-3 text-center bg-[#F59E0B] text-[#0F172A] font-bold text-sm rounded-xl hover:bg-amber-400 transition-colors duration-150"
                  >
                    Apply — {card.issuer}
                  </a>
                ) : (
                  <div className="w-full py-3 rounded-xl border-2 border-dashed border-gray-200" />
                )}
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ── Back to Results ───────────────────────────────────────── */}
      <div className="text-center mt-8">
        <Link
          to="/results"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-[#0F172A] transition-colors font-medium"
        >
          <ChevronLeft size={15} strokeWidth={2.5} />
          Back to Results
        </Link>
      </div>

    </div>
  )
}
