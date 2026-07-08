import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { Lock, Square, CheckSquare, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

import cards from '../data/cards.json'
import { getCardMatches } from '../utils/matchingAlgorithm'
import CardVisual from '../components/CardVisual'

// ─── Constants ────────────────────────────────────────────────────────────────

const FREE_LIMIT = 5

const FILTERS = [
  { label: 'All',               value: 'all'             },
  { label: '💵 Cash Back',      value: 'cashback'        },
  { label: '✈️ Travel',         value: 'travel'          },
  { label: '📅 0% APR',         value: 'balance_transfer'},
  { label: '📈 Credit Building', value: 'credit_building' },
]

const CREDIT_SCORE_LABELS = {
  excellent: 'Excellent',
  good:      'Good',
  fair:      'Fair',
  poor:      'Poor',
  unknown:   'Unknown',
}

const GOAL_LABELS = {
  cashback:        'Cash Back',
  travel:          'Travel Miles',
  apr:             '0% APR',
  credit_building: 'Credit Building',
  business:        'Business Rewards',
  low_fee:         'Low Fees',
}

const APPROVAL_STYLES = {
  high:   { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'High Approval Odds'   },
  medium: { bg: 'bg-amber-100',   text: 'text-amber-700',   label: 'Medium Approval Odds' },
  low:    { bg: 'bg-red-100',     text: 'text-red-700',     label: 'Low Approval Odds'    },
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function cardMatchesFilter(card, filterValue) {
  if (filterValue === 'all') return true
  return card.bestFor.includes(filterValue)
}

function totalMonthlySpend(spending = {}) {
  return Object.values(spending).reduce((a, b) => a + b, 0)
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function MatchBadge({ score }) {
  const bg = score >= 80 ? 'bg-[#F59E0B]' : score >= 60 ? 'bg-[#10B981]' : 'bg-gray-400'
  return (
    <div className={`w-[52px] h-[52px] rounded-full flex flex-col items-center justify-center shrink-0 ${bg}`}>
      <span className="text-white font-bold text-sm leading-none">{score}%</span>
      <span className="text-white/80 text-[9px] font-semibold uppercase tracking-wide leading-none mt-0.5">
        Match
      </span>
    </div>
  )
}

function ApprovalPill({ odds }) {
  const s = APPROVAL_STYLES[odds] ?? APPROVAL_STYLES.medium
  return (
    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-semibold ${s.bg} ${s.text}`}>
      {s.label}
    </span>
  )
}

// Individual result card — also rendered (blurred) inside PaywallCard
function CardResultItem({ card, isTopPick, compareIds, onToggleCompare }) {
  const isCompared = compareIds.includes(card.id)

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">

      {/* Top row: badges + compare checkbox */}
      <div className="flex items-center justify-between px-4 md:px-5 pt-3 min-h-[32px]">
        {isTopPick ? (
          <span className="inline-flex items-center gap-1 bg-[#F59E0B] text-[#0F172A] text-xs font-bold px-2.5 py-1 rounded-full">
            ⭐ Top Pick
          </span>
        ) : (
          <div />
        )}

        <button
          type="button"
          onClick={() => onToggleCompare(card.id)}
          className={`flex items-center gap-1.5 text-xs font-medium transition-colors duration-150
            ${isCompared ? 'text-[#0F172A]' : 'text-gray-400 hover:text-[#0F172A]'}`}
        >
          {isCompared
            ? <CheckSquare size={14} className="text-[#0F172A]" />
            : <Square size={14} />
          }
          Compare
        </button>
      </div>

      {/* Main content row */}
      <div className="flex flex-col md:flex-row gap-4 p-4 md:p-5 pt-2">

        {/* Left: card visual + name + issuer */}
        <div className="flex md:flex-col items-center md:items-start gap-2.5 shrink-0 md:w-[128px]">
          <CardVisual card={card} size="sm" />
          <div>
            <p className="text-[#0F172A] font-bold text-sm leading-tight line-clamp-2">{card.name}</p>
            <p className="text-gray-400 text-xs mt-0.5">{card.issuer}</p>
          </div>
        </div>

        {/* Middle: score + fee + perks + odds */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-3 mb-3">
            <MatchBadge score={card.matchScore} />
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">
                {card.annualFee === 0 ? 'No Annual Fee' : `$${card.annualFee}/year`}
              </p>
              {/* Hide "Low" odds on strong matches — avoids discouraging users from their best cards */}
              {!(card.approvalOdds === 'low' && card.matchScore > 50) && (
                <ApprovalPill odds={card.approvalOdds} />
              )}
            </div>
          </div>

          <ul className="space-y-1.5">
            {card.perks.slice(0, 3).map((perk, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-600 leading-relaxed">
                <span className="text-[#10B981] font-bold shrink-0 mt-px">✓</span>
                <span className="line-clamp-2">{perk}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Right: CTA */}
        <div className="flex flex-col items-stretch gap-2 md:w-[130px] shrink-0">
          <a
            href={card.affiliateURL}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#F59E0B] text-[#0F172A] font-bold text-sm py-2.5 rounded-xl w-full text-center hover:bg-amber-400 transition-colors duration-150"
          >
            Apply Now
          </a>
          <p className="text-[10px] text-gray-300 text-center">Ad</p>
          <Link
            to={`/card/${card.id}`}
            className="text-xs text-[#0F172A] hover:underline font-medium text-center"
          >
            See Full Details →
          </Link>
        </div>
      </div>
    </div>
  )
}

// Blurred locked card shown after FREE_LIMIT for non-premium users
function PaywallCard({ count, nextCard, onDismiss }) {
  return (
    <div className="relative mt-2">
      {/* Blurred real card — teases the content behind the paywall */}
      <div style={{ filter: 'blur(4px)', userSelect: 'none', pointerEvents: 'none' }}>
        <CardResultItem
          card={nextCard}
          isTopPick={false}
          compareIds={[]}
          onToggleCompare={() => {}}
        />
      </div>

      {/* Upgrade overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 rounded-2xl p-6 text-center">
        <Lock size={26} className="text-[#0F172A] mb-3" strokeWidth={2} />
        <h3 className="font-bold text-[#0F172A] text-lg mb-2">
          🔒 {count} more {count === 1 ? 'match' : 'matches'} waiting for you
        </h3>
        <p className="text-gray-500 text-sm mb-5 leading-relaxed max-w-xs">
          Upgrade to Premium to unlock all 10 results, retake the quiz anytime,
          and get deal alerts when better offers arrive.
        </p>
        <Link
          to="/premium"
          className="bg-[#F59E0B] text-[#0F172A] font-bold px-7 py-3 rounded-xl hover:bg-amber-400 transition-colors duration-150 text-sm"
        >
          Upgrade for $4.99/mo
        </Link>
        <button
          onClick={onDismiss}
          className="mt-3 text-gray-400 text-sm hover:text-gray-600 transition-colors duration-150"
        >
          Maybe later
        </button>
      </div>
    </div>
  )
}

// Sticky compare bar — appears when 2+ cards are selected
function CompareBar({ compareIds, setCompareIds, results }) {
  const selected = compareIds.map(id => results.find(c => c.id === id)).filter(Boolean)

  return (
    <AnimatePresence>
      {compareIds.length >= 2 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed bottom-0 inset-x-0 bg-white border-t-2 border-[#0F172A] shadow-lg z-40 px-4 py-3"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-wrap min-w-0">
              <span className="text-xs text-gray-400 font-medium shrink-0">Comparing:</span>
              {selected.map(card => (
                <span
                  key={card.id}
                  className="text-xs bg-gray-100 text-[#0F172A] px-2.5 py-1 rounded-full font-medium max-w-[160px] truncate"
                >
                  {card.name}
                </span>
              ))}
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={() => setCompareIds([])}
                className="text-sm text-gray-400 hover:text-gray-600 transition-colors duration-150"
              >
                Clear
              </button>
              <Link
                to={`/compare?cards=${compareIds.join(',')}`}
                className="bg-[#0F172A] text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-[#1e293b] transition-colors duration-150 whitespace-nowrap"
              >
                Compare Selected →
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Toast notification
function Toast({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.2 }}
          className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#0F172A] text-white text-sm font-medium px-5 py-3 rounded-xl shadow-lg whitespace-nowrap"
        >
          You can compare up to 3 cards at a time
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// Summary banner at top of page
function SummaryBanner({ quizAnswers, onRedoQuiz }) {
  if (!quizAnswers) return null

  const creditLabel  = CREDIT_SCORE_LABELS[quizAnswers.creditScore] ?? 'Unknown'
  const primaryGoal  = quizAnswers.goals?.[0]
  const goalLabel    = primaryGoal ? (GOAL_LABELS[primaryGoal] ?? primaryGoal) : 'finding the best card'
  const monthly      = totalMonthlySpend(quizAnswers.spending)

  return (
    <div className="bg-[#0F172A]">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <p className="text-white/90 text-sm md:text-base mb-4 leading-relaxed">
              Based on your{' '}
              <span className="text-[#F59E0B] font-semibold">{creditLabel}</span>
              {' '}credit score and focus on{' '}
              <span className="text-[#F59E0B] font-semibold">{goalLabel}</span>
              , here are your top matches
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs font-medium">
                {creditLabel} Credit
              </span>
              {primaryGoal && (
                <span className="px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs font-medium">
                  {goalLabel}
                </span>
              )}
              <span className="px-3 py-1 rounded-full bg-white/10 text-white/90 text-xs font-medium">
                ${monthly.toLocaleString()}/month
              </span>
            </div>
          </div>

          <button
            onClick={onRedoQuiz}
            className="shrink-0 px-4 py-2 rounded-xl border border-white/30 text-white text-sm font-medium hover:bg-white/10 transition-colors duration-150"
          >
            Redo Quiz
          </button>
        </div>
      </div>
    </div>
  )
}

// No-results fallback (edge case)
function NoResults() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-sm">
        <p className="text-4xl mb-4">🔍</p>
        <h2 className="text-[#0F172A] font-bold text-xl mb-3">
          We couldn't find matches based on your answers
        </h2>
        <p className="text-gray-500 text-sm mb-6">
          Try adjusting your quiz responses — even small changes can unlock new results.
        </p>
        <Link
          to="/quiz"
          onClick={() => localStorage.removeItem('cardmatch_quiz_answers')}
          className="inline-block bg-[#0F172A] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#1e293b] transition-colors duration-150 text-sm"
        >
          Retake the Quiz
        </Link>
      </div>
    </div>
  )
}

// Loading spinner shown while useEffect runs
function LoadingSpinner() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-[#0F172A] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400 text-sm">Loading your matches…</p>
      </div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function Results() {
  const navigate = useNavigate()
  const { isPremium } = useAuth()

  const [results,          setResults]          = useState(null)  // null = not yet loaded
  const [quizAnswers,      setQuizAnswers]      = useState(null)
  const [activeFilter,     setActiveFilter]     = useState('all')
  const [compareIds,       setCompareIds]       = useState([])
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)
  const [showToast,        setShowToast]        = useState(false)
  const [paywallDismissed, setPaywallDismissed] = useState(false)

  // ── Bootstrap ──────────────────────────────────────────────────────────────

  useEffect(() => {
    const raw = localStorage.getItem('cardmatch_quiz_answers')
    if (!raw) { navigate('/quiz'); return }

    try {
      const answers = JSON.parse(raw)
      setQuizAnswers(answers)
      setResults(getCardMatches(answers, cards))
    } catch {
      // Corrupt data — send back to quiz
      localStorage.removeItem('cardmatch_quiz_answers')
      navigate('/quiz')
    }
  }, [navigate])

  // ── Compare handlers ───────────────────────────────────────────────────────

  const toggleCompare = (id) => {
    if (compareIds.includes(id)) {
      setCompareIds(prev => prev.filter(c => c !== id))
    } else if (compareIds.length >= 3) {
      setShowToast(true)
      setTimeout(() => setShowToast(false), 2000)
    } else {
      setCompareIds(prev => [...prev, id])
    }
  }

  // ── Derived state ──────────────────────────────────────────────────────────

  if (results === null) return <LoadingSpinner />
  if (results.length === 0) return <NoResults />

  const filteredResults = results.filter(card => cardMatchesFilter(card, activeFilter))
  const displayedCards  = isPremium ? filteredResults : filteredResults.slice(0, FREE_LIMIT)
  const hasPaywall      = !isPremium && !paywallDismissed && filteredResults.length > FREE_LIMIT
  const topCardId       = results[0]?.id

  // ── Render ─────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      <Helmet>
        <title>Your Card Matches - CardMatch</title>
      </Helmet>

      {/* Toast — max-3-compare notification */}
      <Toast visible={showToast} />

      {/* Summary banner */}
      <SummaryBanner
        quizAnswers={quizAnswers}
        onRedoQuiz={() => {
          if (isPremium) {
            navigate('/quiz')
          } else {
            setShowUpgradeModal(true)
          }
        }}
      />

      {/* Upgrade Modal */}
      <AnimatePresence>
        {showUpgradeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={() => setShowUpgradeModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl p-8 max-w-md w-full shadow-xl"
            >
              <div className="flex justify-between items-start mb-4">
                <h2 className="text-2xl font-bold text-[#0F172A]">
                  Want to retake the quiz?
                </h2>
                <button
                  onClick={() => setShowUpgradeModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X size={24} />
                </button>
              </div>
              <p className="text-gray-600 mb-6">
                Upgrade to Premium to retake anytime as your financial situation changes
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => navigate('/premium')}
                  className="w-full py-3 bg-[#F59E0B] text-[#0F172A] rounded-lg font-semibold hover:bg-[#D97706] transition-colors"
                >
                  Upgrade to Premium
                </button>
                <button
                  onClick={() => setShowUpgradeModal(false)}
                  className="w-full py-3 text-[#0F172A] font-medium hover:text-[#F59E0B] transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter bar */}
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="flex items-center gap-4 py-3">
            {/* Scrollable filter pills */}
            <div className="overflow-x-auto flex-1 -mx-1 px-1">
              <div className="flex gap-2 min-w-max">
                {FILTERS.map(filter => (
                  <button
                    key={filter.value}
                    onClick={() => setActiveFilter(filter.value)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-colors duration-150
                      ${activeFilter === filter.value
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#0F172A] border-[#0F172A]/25 hover:border-[#0F172A]/60'
                      }`}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Result count */}
            <span className="text-xs text-gray-400 font-medium shrink-0 hidden sm:block">
              Showing {displayedCards.length} of {filteredResults.length} matches
            </span>
          </div>
        </div>
      </div>

      {/* Page body */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6">
        <div className="flex gap-6 items-start">

          {/* ── Main results column ────────────────────────────────────── */}
          <div className="flex-1 min-w-0">
            {filteredResults.length === 0 ? (
              <div className="py-16 text-center text-gray-400 text-sm">
                No cards match this filter —{' '}
                <button
                  onClick={() => setActiveFilter('all')}
                  className="text-[#0F172A] font-semibold hover:underline"
                >
                  show all
                </button>
              </div>
            ) : (
              <div className="space-y-4">

                {/* Visible cards */}
                {displayedCards.map((card, index) => (
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.07, duration: 0.38, ease: 'easeOut' }}
                  >
                    <CardResultItem
                      card={card}
                      isTopPick={card.id === topCardId}
                      compareIds={compareIds}
                      onToggleCompare={toggleCompare}
                    />
                  </motion.div>
                ))}

                {/* Premium paywall */}
                {hasPaywall && filteredResults[FREE_LIMIT] && (
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: displayedCards.length * 0.07, duration: 0.38, ease: 'easeOut' }}
                  >
                    <PaywallCard
                      count={filteredResults.length - FREE_LIMIT}
                      nextCard={filteredResults[FREE_LIMIT]}
                      onDismiss={() => setPaywallDismissed(true)}
                    />
                  </motion.div>
                )}

              </div>
            )}
          </div>

          {/* ── Ad sidebar (free users, desktop only) ─────────────────── */}
          {!isPremium && (
            <div className="hidden lg:block w-60 xl:w-64 shrink-0">
              <div className="sticky top-32">
                <div className="border-2 border-dashed border-gray-200 rounded-xl h-[400px] flex items-center justify-center bg-white">
                  <p className="text-[10px] text-gray-300 uppercase tracking-widest font-semibold">
                    Advertisement
                  </p>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Sticky compare bar */}
      <CompareBar
        compareIds={compareIds}
        setCompareIds={setCompareIds}
        results={results}
      />

    </div>
  )
}
