import { useState, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { TabGroup, TabList, Tab, TabPanels, TabPanel } from '@headlessui/react'
import {
  Heart, AlertTriangle, Sparkles, Check, X, ChevronLeft,
} from 'lucide-react'

import cards         from '../data/cards.json'
import CardVisual    from '../components/CardVisual'
import { calculateRewards, formatCurrency } from '../utils/rewardsCalculator'
import { getCardMatches }                   from '../utils/matchingAlgorithm'

// ─── Constants ────────────────────────────────────────────────────────────────

const SPENDING_CATEGORIES = [
  { key: 'dining',        emoji: '🍽️', label: 'Dining & Restaurants'        },
  { key: 'groceries',     emoji: '🛒', label: 'Groceries'                   },
  { key: 'gas',           emoji: '⛽', label: 'Gas & Fuel'                  },
  { key: 'travel',        emoji: '✈️', label: 'Travel (flights, hotels)'    },
  { key: 'shopping',      emoji: '🛍️', label: 'Online Shopping'             },
  { key: 'subscriptions', emoji: '📱', label: 'Subscriptions'               },
  { key: 'other',         emoji: '🏷️', label: 'Everything Else'             },
]

const DEFAULT_SPENDING = {
  dining: 0, groceries: 0, gas: 0,
  travel: 0, shopping: 0, subscriptions: 0, other: 0,
}

const APPROVAL_STYLES = {
  high:   { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'High Approval Odds'   },
  medium: { bg: 'bg-amber-100',   text: 'text-amber-700',   label: 'Medium Approval Odds' },
  low:    { bg: 'bg-red-100',     text: 'text-red-700',     label: 'Low Approval Odds'    },
}

const TAB_NAMES = ['Overview', 'Rewards Calculator', 'Perks', 'Pros & Cons']

// ─── Helpers ──────────────────────────────────────────────────────────────────

function safeParseJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback }
  catch { return fallback }
}

function generatePros(card) {
  const pros = []
  const cats = ['dining', 'groceries', 'gas', 'travel', 'shopping', 'subscriptions', 'other']
  let topRate = 0, topCat = ''
  cats.forEach(cat => {
    const r = card.rewardRates[cat] ?? 0
    if (r > topRate) { topRate = r; topCat = cat }
  })
  if (topRate > 0)
    pros.push(`Earns ${topRate}% back on ${topCat} — one of the top rates available in this category`)
  if (card.annualFee === 0)
    pros.push('No annual fee — completely free to own and hold in your wallet long term')
  else if (card.annualFee <= 95 && pros.length < 3)
    pros.push(`Modest $${card.annualFee}/yr fee that most cardholders easily offset with rewards`)
  if (card.signupBonusValue >= 200 && pros.length < 3)
    pros.push(`Strong $${card.signupBonusValue} welcome bonus adds significant first-year value`)
  if (!card.foreignTransactionFee && pros.length < 3)
    pros.push('No foreign transaction fees — saves 3% on every international purchase')
  if (card.introAPR && pros.length < 3)
    pros.push(`${card.introAPR} — ideal for managing large purchases or consolidating existing debt`)
  return pros.slice(0, 3)
}

function generateCons(card) {
  const cons = [card.honestWatchOut]
  if (card.annualFee > 0 && cons.length < 3)
    cons.push(`$${card.annualFee}/yr annual fee requires sufficient spending to justify the cost`)
  if (card.foreignTransactionFee && cons.length < 3)
    cons.push('Foreign transaction fees apply — not ideal for international travel or purchases')
  return cons.slice(0, 3)
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ApprovalPill({ odds }) {
  const s = APPROVAL_STYLES[odds] ?? APPROVAL_STYLES.medium
  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${s.bg} ${s.text}`}>
      {s.label}
    </span>
  )
}

function MatchBadge({ score }) {
  const bg = score >= 80 ? 'bg-[#F59E0B]' : score >= 60 ? 'bg-[#10B981]' : 'bg-gray-400'
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full ${bg}`}>
      <span className="text-white font-bold text-sm leading-none">{score}%</span>
      <span className="text-white/80 text-xs font-medium">Match</span>
    </span>
  )
}

function SaveModal({ onClose }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="bg-white rounded-2xl p-7 max-w-sm w-full text-center shadow-xl"
      >
        <div className="text-3xl mb-3">❤️</div>
        <h3 className="font-bold text-[#0F172A] text-lg mb-2">
          Create a free account to save cards
        </h3>
        <p className="text-gray-500 text-sm mb-6 leading-relaxed">
          Sign up to save your favourite cards and access them anytime across devices.
        </p>
        <div className="flex flex-col gap-2">
          <Link
            to="/auth?mode=signup"
            className="block w-full py-3 rounded-xl bg-[#0F172A] text-white font-semibold text-sm hover:bg-[#1e293b] transition-colors text-center"
          >
            Sign Up — It's Free
          </Link>
          <button
            onClick={onClose}
            className="w-full py-2.5 text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Maybe Later
          </button>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function CardDetail() {
  const { id } = useParams()

  // ── Data (synchronous, no useEffect needed) ───────────────────────────────

  const card = useMemo(() => cards.find(c => c.id === id) ?? null, [id])

  const quizAnswers = useMemo(() => safeParseJSON('cardmatch_quiz_answers', null), [])

  const isLoggedIn = Boolean(localStorage.getItem('cardmatch_user'))

  // ── State ─────────────────────────────────────────────────────────────────

  // Calculator spending — starts from quiz answers so results are pre-filled
  const [spending, setSpending] = useState(
    () => quizAnswers?.spending ?? DEFAULT_SPENDING
  )

  const [isSaved,       setIsSaved]       = useState(
    () => (safeParseJSON('cardmatch_saved_cards', []) ?? []).includes(id)
  )
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [isComparing,   setIsComparing]   = useState(false)

  // ── Derived values ────────────────────────────────────────────────────────

  // Card's personalised match data (only available if user has taken the quiz)
  const matchData = useMemo(() => {
    if (!quizAnswers || !card) return null
    return getCardMatches(quizAnswers, cards).find(c => c.id === id) ?? null
  }, [quizAnswers, card, id])

  // Live rewards from the calculator sliders
  const rewards = useMemo(() => calculateRewards(spending, card), [spending, card])

  // 3-month spend from quiz answers for signup bonus eligibility
  const quizThreeMonthSpend = useMemo(() => {
    if (!quizAnswers) return 0
    return Object.values(quizAnswers.spending).reduce((a, b) => a + b, 0) * 3
  }, [quizAnswers])

  const canEarnBonus = card
    ? card.signupBonusSpend === 0 || quizThreeMonthSpend >= card.signupBonusSpend
    : false

  // A different card from the same category to suggest
  const suggestedCard = useMemo(() => {
    if (!card) return null
    return (
      cards.find(c => c.id !== id && c.bestFor.some(bf => card.bestFor.includes(bf))) ??
      cards.find(c => c.id !== id)
    )
  }, [card, id])

  // ── Save toggle ───────────────────────────────────────────────────────────

  const toggleSave = () => {
    if (!isLoggedIn) { setShowSaveModal(true); return }
    const saved    = safeParseJSON('cardmatch_saved_cards', []) ?? []
    const newSaved = isSaved ? saved.filter(c => c !== id) : [...saved, id]
    localStorage.setItem('cardmatch_saved_cards', JSON.stringify(newSaved))
    setIsSaved(!isSaved)
  }

  const updateSpending = (key, value) =>
    setSpending(prev => ({ ...prev, [key]: value }))

  // ── Not found ─────────────────────────────────────────────────────────────

  if (!card) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <div className="text-center">
          <p className="text-4xl mb-4">🔍</p>
          <h2 className="text-[#0F172A] font-bold text-xl mb-3">Card not found</h2>
          <p className="text-gray-500 text-sm mb-6">
            The card you're looking for doesn't exist or may have been removed.
          </p>
          <Link
            to="/results"
            className="inline-block bg-[#0F172A] text-white font-semibold px-6 py-3 rounded-xl hover:bg-[#1e293b] transition-colors text-sm"
          >
            ← Back to Results
          </Link>
        </div>
      </div>
    )
  }

  const pros = generatePros(card)
  const cons = generateCons(card)

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#F8FAFC]">

      {/* Save modal */}
      {showSaveModal && <SaveModal onClose={() => setShowSaveModal(false)} />}

      {/* ── Breadcrumb ────────────────────────────────────────────── */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 md:px-8 py-3">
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
            <span className="text-gray-600">{card.name}</span>
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 md:px-8 py-8">

        {/* ── Header: two-column ────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_268px] gap-6 md:gap-8 mb-10">

          {/* Left: visual + identity + match info */}
          <div>
            <CardVisual card={card} size="md" />

            <h1 className="text-[#0F172A] font-bold text-2xl md:text-3xl mt-5 mb-1 leading-tight">
              {card.name}
            </h1>
            <p className="text-gray-400 text-sm font-medium">{card.issuer}</p>

            {/* Match score + approval odds (only if user has quiz data) */}
            {matchData && (
              <div className="flex flex-wrap items-center gap-2 mt-4">
                <MatchBadge score={matchData.matchScore} />
                {!(matchData.approvalOdds === 'low' && matchData.matchScore > 50) && (
                  <ApprovalPill odds={matchData.approvalOdds} />
                )}
              </div>
            )}
          </div>

          {/* Right: action sidebar */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-4 self-start">

            {/* Apply Now */}
            <div>
              <a
                href={card.affiliateURL}
                target="_blank"
                rel="noopener noreferrer"
                className="block w-full py-3.5 text-center bg-[#F59E0B] text-[#0F172A] font-bold rounded-xl hover:bg-amber-400 transition-colors duration-150 text-sm"
              >
                Apply Now
              </a>
              <p className="text-[10px] text-gray-300 text-center mt-1.5">Ad — Sponsored</p>
            </div>

            {/* Save card */}
            <button
              onClick={toggleSave}
              className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border-2 font-semibold text-sm transition-colors duration-150
                ${isSaved
                  ? 'border-[#F59E0B] text-[#F59E0B] bg-amber-50'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                }`}
            >
              <Heart
                size={15}
                fill={isSaved ? '#F59E0B' : 'none'}
                className={isSaved ? 'text-[#F59E0B]' : 'text-gray-400'}
              />
              {isSaved ? 'Saved ✓' : 'Save Card'}
            </button>

            {/* Annual fee */}
            <div className="text-center py-3 border-t border-gray-100">
              <p className="text-xs text-gray-400 mb-1">Annual Fee</p>
              <p className="text-3xl font-bold text-[#0F172A] leading-none">
                {card.annualFee === 0 ? 'Free' : `$${card.annualFee}`}
              </p>
              {card.annualFee > 0 && (
                <p className="text-xs text-gray-400 mt-1">per year</p>
              )}
            </div>

            {/* Add to Compare */}
            <div className="border-t border-gray-100 pt-3 flex items-center gap-2.5">
              <input
                type="checkbox"
                id="compare-chk"
                checked={isComparing}
                onChange={e => setIsComparing(e.target.checked)}
                className="accent-[#0F172A] w-4 h-4 cursor-pointer"
              />
              <label htmlFor="compare-chk" className="text-sm text-gray-600 cursor-pointer select-none">
                Add to Compare
              </label>
              {isComparing && (
                <Link
                  to={`/compare?cards=${card.id}`}
                  className="ml-auto text-xs text-[#0F172A] font-semibold hover:underline"
                >
                  Open →
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* ── Tabs ──────────────────────────────────────────────────── */}
        <TabGroup>
          <TabList className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto mb-6">
            {TAB_NAMES.map(name => (
              <Tab
                key={name}
                className={({ selected }) =>
                  `shrink-0 px-4 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-150 outline-none whitespace-nowrap
                  ${selected
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-gray-500 hover:text-[#0F172A]'
                  }`
                }
              >
                {name}
              </Tab>
            ))}
          </TabList>

          <TabPanels>

            {/* ── Tab 1: Overview ──────────────────────────────── */}
            <TabPanel className="outline-none">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                  {/* Rates & Fees */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="font-bold text-[#0F172A] text-base mb-4">Rates & Fees</h3>
                    <dl className="space-y-3">
                      {[
                        ['Regular APR',  card.regularAPR],
                        ['Annual Fee',   card.annualFee === 0 ? 'None' : `$${card.annualFee}/year`],
                        ['Foreign Fee',  card.foreignTransactionFee ? '3% per transaction' : 'None'],
                      ].map(([label, value]) => (
                        <div key={label} className="flex items-center justify-between gap-4">
                          <dt className="text-sm text-gray-500 shrink-0">{label}</dt>
                          <dd className="text-sm font-medium text-[#0F172A] text-right">{value}</dd>
                        </div>
                      ))}

                      {/* Intro APR gets special highlight if present */}
                      <div className="flex items-start justify-between gap-4">
                        <dt className="text-sm text-gray-500 shrink-0 mt-0.5">Intro APR</dt>
                        <dd className="text-right">
                          {card.introAPR ? (
                            <span className="inline-block bg-emerald-50 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-lg border border-emerald-200">
                              {card.introAPR}
                            </span>
                          ) : (
                            <span className="text-sm text-gray-400">None</span>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Sign-Up Bonus */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="font-bold text-[#0F172A] text-base mb-3">Sign-Up Bonus</h3>
                    <p className="text-sm text-gray-600 leading-relaxed mb-4">{card.signupBonus}</p>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Spend requirement</span>
                        <span className="font-semibold text-[#0F172A]">
                          {card.signupBonusSpend === 0
                            ? 'No minimum'
                            : `$${card.signupBonusSpend.toLocaleString()}`}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Estimated value</span>
                        <span className="font-bold text-[#0F172A]">
                          {formatCurrency(card.signupBonusValue)}
                        </span>
                      </div>
                    </div>

                    {/* Personalised bonus eligibility (only shown when quiz data exists) */}
                    {quizAnswers && canEarnBonus && card.signupBonusSpend > 0 && (
                      <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-700 font-medium leading-relaxed">
                        ✅ Based on your spending you'd easily earn this bonus
                      </div>
                    )}
                  </div>
                </div>

                {/* Honest Watch Out — full width */}
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex gap-3.5">
                  <AlertTriangle size={20} className="text-amber-500 shrink-0 mt-0.5" strokeWidth={2} />
                  <div>
                    <h3 className="font-bold text-amber-900 text-sm mb-1.5">Honest Watch Out</h3>
                    <p className="text-sm text-amber-800 leading-relaxed">{card.honestWatchOut}</p>
                  </div>
                </div>
              </motion.div>
            </TabPanel>

            {/* ── Tab 2: Rewards Calculator ─────────────────────── */}
            <TabPanel className="outline-none">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <p className="text-sm text-gray-500 mb-6">
                  Adjust sliders to see your personalised annual rewards estimate.
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-6 items-start">

                  {/* Sliders */}
                  <div className="space-y-5">
                    {SPENDING_CATEGORIES.map(({ key, emoji, label }) => {
                      const val = spending[key]
                      const pct = (val / 2000) * 100
                      return (
                        <div key={key}>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-sm font-medium text-[#0F172A] flex items-center gap-2">
                              <span className="text-base leading-none">{emoji}</span>
                              {label}
                            </span>
                            <span className="text-sm font-bold text-[#0F172A] tabular-nums min-w-[52px] text-right">
                              ${val.toLocaleString()}
                            </span>
                          </div>
                          <input
                            type="range"
                            min={0}
                            max={2000}
                            step={50}
                            value={val}
                            onChange={e => updateSpending(key, Number(e.target.value))}
                            style={{
                              background: `linear-gradient(to right, #0F172A 0%, #0F172A ${pct}%, #e5e7eb ${pct}%, #e5e7eb 100%)`,
                            }}
                            className="w-full rounded-full"
                          />
                          <div className="flex justify-between text-xs text-gray-300 mt-1 select-none">
                            <span>$0</span>
                            <span>$2,000</span>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Summary card (sticky on desktop) */}
                  <div className="lg:sticky lg:top-32 space-y-3">
                    <div className="bg-white rounded-2xl border border-gray-100 p-5">
                      <h4 className="font-bold text-[#0F172A] text-sm mb-4 uppercase tracking-wide">
                        Your Estimate
                      </h4>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-500">Monthly rewards</span>
                          <span className="font-semibold text-[#0F172A]">
                            {formatCurrency(rewards.totalMonthlyRewards)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Annual rewards</span>
                          <span className="font-semibold text-[#0F172A]">
                            {formatCurrency(rewards.totalAnnualRewards)}
                          </span>
                        </div>
                        {card.annualFee > 0 && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Annual fee</span>
                            <span className="font-semibold text-[#EF4444]">
                              − {formatCurrency(card.annualFee)}
                            </span>
                          </div>
                        )}
                        <div className="border-t border-gray-100 pt-3 flex justify-between items-center">
                          <span className="text-gray-700 font-semibold">Net annual value</span>
                          <span
                            className={`text-lg font-bold ${
                              rewards.netAnnualValue >= 0 ? 'text-[#10B981]' : 'text-[#EF4444]'
                            }`}
                          >
                            {rewards.netAnnualValue >= 0 ? '' : '−'}
                            {formatCurrency(Math.abs(rewards.netAnnualValue))}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Upcoming purchase callout */}
                    {card.introAPR && quizAnswers?.upcomingPurchase?.amount > 0 && (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-blue-800 leading-relaxed">
                        💡 Your{' '}
                        <strong>
                          {formatCurrency(quizAnswers.upcomingPurchase.amount)}{' '}
                          {quizAnswers.upcomingPurchase.category}
                        </strong>{' '}
                        purchase would be{' '}
                        <strong>interest-free for {card.introAPRMonths} months</strong>{' '}
                        with this card's intro APR.
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </TabPanel>

            {/* ── Tab 3: Perks ─────────────────────────────────── */}
            <TabPanel className="outline-none">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <ul className="space-y-3">
                  {card.perks.map((perk, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3.5 bg-white rounded-xl border border-gray-100 p-4"
                    >
                      <Sparkles
                        size={18}
                        className="text-[#F59E0B] shrink-0 mt-0.5"
                        strokeWidth={1.75}
                      />
                      <span className="text-sm text-gray-700 leading-relaxed">{perk}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </TabPanel>

            {/* ── Tab 4: Pros & Cons ───────────────────────────── */}
            <TabPanel className="outline-none">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                  {/* Pros */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="font-bold text-[#0F172A] text-base mb-4 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-100 flex items-center justify-center">
                        <Check size={13} className="text-emerald-600" strokeWidth={2.5} />
                      </span>
                      Pros
                    </h3>
                    <ul className="space-y-3">
                      {pros.map((pro, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700 leading-relaxed">
                          <Check size={14} className="text-[#10B981] shrink-0 mt-0.5" strokeWidth={2.5} />
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Cons */}
                  <div className="bg-white rounded-2xl border border-gray-100 p-5">
                    <h3 className="font-bold text-[#0F172A] text-base mb-4 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center">
                        <X size={13} className="text-red-600" strokeWidth={2.5} />
                      </span>
                      Cons
                    </h3>
                    <ul className="space-y-3">
                      {cons.map((con, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700 leading-relaxed">
                          <X size={14} className="text-[#EF4444] shrink-0 mt-0.5" strokeWidth={2.5} />
                          {con}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="mt-5 text-xs text-gray-400 italic text-center">
                  CardMatch shows honest pros and cons on every card — we never hide the downsides
                </p>
              </motion.div>
            </TabPanel>

          </TabPanels>
        </TabGroup>

        {/* ── You Might Also Like ────────────────────────────────────── */}
        {suggestedCard && (
          <div className="mt-12 pt-8 border-t border-gray-200">
            <h2 className="font-bold text-[#0F172A] text-xl mb-4">You Might Also Like</h2>
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <CardVisual card={suggestedCard} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[#0F172A] text-sm leading-tight">{suggestedCard.name}</p>
                <p className="text-gray-400 text-xs mt-0.5">{suggestedCard.issuer}</p>
                <p className="text-gray-600 text-xs mt-2 flex items-start gap-1.5 leading-relaxed">
                  <Check size={11} className="text-[#10B981] shrink-0 mt-0.5" strokeWidth={2.5} />
                  <span className="line-clamp-2">{suggestedCard.perks[0]}</span>
                </p>
              </div>
              <Link
                to={`/card/${suggestedCard.id}`}
                className="shrink-0 bg-[#0F172A] text-white text-xs font-semibold px-5 py-2.5 rounded-xl hover:bg-[#1e293b] transition-colors duration-150"
              >
                See Details →
              </Link>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
