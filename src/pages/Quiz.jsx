import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronLeft, CreditCard } from 'lucide-react'

// ─── Constants ────────────────────────────────────────────────────────────────

const STEP_NAMES = [
  'Credit Score',
  'Monthly Spending',
  'Balance Habits',
  'Your Goals',
  'Upcoming Purchase',
  'Income Range',
]

const SPENDING_CATEGORIES = [
  { key: 'dining',        emoji: '🍽️', label: 'Dining & Restaurants' },
  { key: 'groceries',     emoji: '🛒', label: 'Groceries' },
  { key: 'gas',           emoji: '⛽', label: 'Gas & Fuel' },
  { key: 'travel',        emoji: '✈️', label: 'Travel (flights, hotels)' },
  { key: 'shopping',      emoji: '🛍️', label: 'Online Shopping' },
  { key: 'subscriptions', emoji: '📱', label: 'Subscriptions (streaming, software)' },
  { key: 'other',         emoji: '🏷️', label: 'Everything Else' },
]

const BALANCE_OPTIONS = [
  { emoji: '✅', label: 'Yes, always — I pay in full',         value: 'always' },
  { emoji: '〰️', label: 'Sometimes — I carry a small balance', value: 'sometimes' },
  { emoji: '❌', label: 'No — I usually carry a balance',      value: 'never' },
]

const GOAL_OPTIONS = [
  { emoji: '💵', label: 'Maximize cash back',         value: 'cashback' },
  { emoji: '✈️', label: 'Earn travel miles or points', value: 'travel' },
  { emoji: '📅', label: '0% intro APR',                value: 'apr' },
  { emoji: '📈', label: 'Build or rebuild my credit',  value: 'credit_building' },
  { emoji: '💼', label: 'Business expenses',            value: 'business' },
  { emoji: '💰', label: 'Low or no annual fee',         value: 'low_fee' },
]

const INCOME_OPTIONS = [
  { label: 'Under $30,000',      value: 'under30k'   },
  { label: '$30,000 – $59,999',  value: '30k-60k'    },
  { label: '$60,000 – $99,999',  value: '60k-100k'   },
  { label: '$100,000+',          value: '100k+'       },
  { label: 'Prefer not to say',  value: 'prefer_not' },
]

const PURCHASE_CATEGORIES = [
  'Electronics', 'Home & Furniture', 'Travel', 'Medical', 'Other',
]

const LOADING_MESSAGES = [
  'Analyzing your spending habits...',
  'Comparing 20+ cards...',
  'Ranking your best matches...',
]

const INITIAL_ANSWERS = {
  creditScore: '',
  spending: {
    dining: 0, groceries: 0, gas: 0,
    travel: 0, shopping: 0, subscriptions: 0, other: 0,
  },
  balanceHabit: '',
  goals: [],
  upcomingPurchase: null,
  incomeRange: '',
}

// ─── Slide animation ──────────────────────────────────────────────────────────

const EASE = [0.25, 0.46, 0.45, 0.94]

const slideVariants = {
  enter:  (dir) => ({ x: dir > 0 ?  52 : -52, opacity: 0 }),
  center: { x: 0, opacity: 1, transition: { duration: 0.2, ease: EASE } },
  exit:   (dir) => ({ x: dir > 0 ? -52 :  52, opacity: 0,
                      transition: { duration: 0.18, ease: EASE } }),
}

// ─── Progress bar ─────────────────────────────────────────────────────────────

function ProgressBar({ step }) {
  const pct = (step / 6) * 100
  return (
    <div className="px-6 pt-5 pb-3">
      {/* Track wrapper — h-5 gives room for the gold dot without clipping */}
      <div className="relative h-5 flex items-center">
        <div className="absolute inset-x-0 h-1.5 rounded-full bg-gray-100 overflow-hidden">
          <motion.div
            className="h-full bg-[#0F172A] rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
          />
        </div>
        {/* Gold leading-edge accent */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-[#F59E0B] shadow-sm z-10 pointer-events-none"
          initial={{ left: '0%' }}
          animate={{ left: `calc(${pct}% - 7px)` }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
        />
      </div>
      <p className="text-xs text-gray-400 font-medium mt-2">
        Step {step} of 6 — {STEP_NAMES[step - 1]}
      </p>
    </div>
  )
}

// ─── Privacy note ─────────────────────────────────────────────────────────────

function PrivacyNote() {
  return (
    <p className="text-center text-xs text-gray-400 py-4 border-t border-gray-100 px-6">
      🔒 We never sell your data or share it with card issuers
    </p>
  )
}

// ─── Loading screen ───────────────────────────────────────────────────────────

function LoadingScreen({ answers }) {
  const navigate = useNavigate()
  const [msgIdx, setMsgIdx] = useState(0)

  useEffect(() => {
    const t1 = setTimeout(() => setMsgIdx(1),  800)
    const t2 = setTimeout(() => setMsgIdx(2), 1600)
    const t3 = setTimeout(() => {
      localStorage.setItem('cardmatch_quiz_answers', JSON.stringify(answers))
      navigate('/results')
    }, 2500)
    return () => [t1, t2, t3].forEach(clearTimeout)
  }, [answers, navigate])

  return (
    <div className="fixed inset-0 bg-[#0F172A] flex flex-col items-center justify-center z-50">
      {/* Logo */}
      <div className="flex items-center gap-2.5 mb-14">
        <CreditCard size={28} strokeWidth={2} className="text-[#F59E0B]" />
        <span className="text-[#F59E0B] font-bold text-2xl tracking-tight">CardMatch</span>
      </div>

      {/* Cycling message */}
      <AnimatePresence mode="wait">
        <motion.p
          key={msgIdx}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="text-white text-base md:text-lg font-medium text-center px-8"
        >
          {LOADING_MESSAGES[msgIdx]}
        </motion.p>
      </AnimatePresence>

      {/* Pulsing dots */}
      <div className="flex gap-2 mt-8">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 rounded-full bg-[#F59E0B]"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2, ease: 'easeInOut' }}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Lock modal ───────────────────────────────────────────────────────────────

function LockModal() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="bg-white rounded-2xl shadow-md border border-gray-100 p-8 md:p-10 max-w-md w-full text-center"
      >
        <div className="text-4xl mb-4">🔒</div>
        <h2 className="text-[#0F172A] font-bold text-xl mb-3">
          You've already taken the quiz
        </h2>
        <p className="text-gray-500 text-sm leading-relaxed mb-8">
          Your results are saved. Upgrade to Premium to retake the quiz anytime
          as your financial situation changes.
        </p>
        <div className="flex flex-col gap-3">
          <Link
            to="/results"
            className="block w-full py-3 rounded-xl bg-[#0F172A] text-white font-semibold text-sm hover:bg-[#1e293b] transition-colors duration-150 text-center"
          >
            See My Results
          </Link>
          <Link
            to="/premium"
            className="block w-full py-3 rounded-xl bg-[#F59E0B] text-[#0F172A] font-semibold text-sm hover:bg-amber-400 transition-colors duration-150 text-center"
          >
            Upgrade to Premium
          </Link>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Reusable option card ─────────────────────────────────────────────────────

function OptionCard({ selected, onClick, children, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left border-2 rounded-xl transition-all duration-150 font-medium text-sm
        ${selected
          ? 'border-[#0F172A] bg-[#0F172A]/[0.04] text-[#0F172A]'
          : 'border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
        } ${className}`}
    >
      {children}
    </button>
  )
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function Quiz() {
  const navigate = useNavigate()

  const [step,      setStep]      = useState(1)
  const [direction, setDirection] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [showLock,  setShowLock]  = useState(false)
  const [goalError, setGoalError] = useState(false)
  const [answers,   setAnswers]   = useState(INITIAL_ANSWERS)

  // Block re-entry if answers already exist in localStorage
  useEffect(() => {
    if (localStorage.getItem('cardmatch_quiz_answers')) setShowLock(true)
  }, [])

  // ── Answer helpers ─────────────────────────────────────────────────────────

  const update = (field, value) =>
    setAnswers(prev => ({ ...prev, [field]: value }))

  const updateSpending = (category, value) =>
    setAnswers(prev => ({
      ...prev,
      spending: { ...prev.spending, [category]: value },
    }))

  // ── Navigation ─────────────────────────────────────────────────────────────

  const canProceed = () => {
    switch (step) {
      case 1: return answers.creditScore !== ''
      case 2: return true   // zero spend is valid
      case 3: return answers.balanceHabit !== ''
      case 4: return answers.goals.length >= 1
      case 5: return true   // optional step
      case 6: return answers.incomeRange !== ''
      default: return false
    }
  }

  const goNext = () => {
    if (!canProceed()) return
    if (step === 6) { setIsLoading(true); return }
    setDirection(1)
    setStep(s => s + 1)
  }

  const goBack = () => {
    setGoalError(false)
    setDirection(-1)
    setStep(s => s - 1)
  }

  // ── Step renderers ─────────────────────────────────────────────────────────

  const renderStep = () => {
    switch (step) {

      // ── 1 · Credit Score ────────────────────────────────────────────────────
      case 1:
        return (
          <div>
            <h2 className="text-[#0F172A] font-bold text-xl md:text-2xl mb-2">
              What is your current credit score range?
            </h2>
            <p className="text-sm text-gray-400 mb-6">
              Not sure? Check your bank app or Credit Karma for free
            </p>
            <div className="relative">
              <select
                value={answers.creditScore}
                onChange={e => update('creditScore', e.target.value)}
                className={`w-full px-4 py-3.5 rounded-xl border-2 text-sm font-medium transition-colors duration-150 outline-none appearance-none cursor-pointer bg-white pr-10
                  ${answers.creditScore === ''
                    ? 'text-gray-400 border-gray-200'
                    : 'text-[#0F172A] border-[#0F172A]'
                  }`}
              >
                <option value="" disabled>Select your credit score range</option>
                <option value="excellent">Excellent (740+)</option>
                <option value="good">Good (670–739)</option>
                <option value="fair">Fair (580–669)</option>
                <option value="poor">Poor (Below 580)</option>
                <option value="unknown">I don't know</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        )

      // ── 2 · Monthly Spending ─────────────────────────────────────────────────
      case 2: {
        const totalMonthly = Object.values(answers.spending).reduce((a, b) => a + b, 0)
        return (
          <div>
            <h2 className="text-[#0F172A] font-bold text-xl md:text-2xl mb-6">
              How much do you spend per month in each category?
            </h2>
            <div className="space-y-6">
              {SPENDING_CATEGORIES.map(({ key, emoji, label }) => {
                const val = answers.spending[key]
                const pct = (val / 2000) * 100
                return (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-[#0F172A] flex items-center gap-2">
                        <span className="text-base leading-none">{emoji}</span>
                        {label}
                      </span>
                      <span className="text-sm font-bold text-[#0F172A] tabular-nums min-w-[54px] text-right">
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
            {/* Live running total */}
            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
              <span className="text-sm text-gray-500 font-medium">Total monthly spend</span>
              <span className="text-[#0F172A] font-bold text-lg tabular-nums">
                ${totalMonthly.toLocaleString()}
              </span>
            </div>
          </div>
        )
      }

      // ── 3 · Balance Habits ───────────────────────────────────────────────────
      case 3:
        return (
          <div>
            <h2 className="text-[#0F172A] font-bold text-xl md:text-2xl mb-2">
              Do you pay your full credit card balance each month?
            </h2>
            <p className="text-sm text-gray-400 mb-6">
              This helps us find the best APR for your situation
            </p>
            <div className="space-y-3">
              {BALANCE_OPTIONS.map(({ emoji, label, value }) => (
                <OptionCard
                  key={value}
                  selected={answers.balanceHabit === value}
                  onClick={() => update('balanceHabit', value)}
                  className="flex items-center gap-4 px-5 py-4"
                >
                  <span className="text-xl shrink-0 leading-none">{emoji}</span>
                  {label}
                </OptionCard>
              ))}
            </div>
          </div>
        )

      // ── 4 · Goals (up to 2) ──────────────────────────────────────────────────
      case 4:
        return (
          <div>
            <h2 className="text-[#0F172A] font-bold text-xl md:text-2xl mb-1">
              What's most important to you in a credit card?
            </h2>
            <p className="text-sm text-gray-400 mb-6">Select up to 2</p>
            <div className="grid grid-cols-2 gap-3">
              {GOAL_OPTIONS.map(({ emoji, label, value }) => {
                const selected = answers.goals.includes(value)
                return (
                  <OptionCard
                    key={value}
                    selected={selected}
                    className="flex flex-col items-start gap-2 p-4"
                    onClick={() => {
                      setGoalError(false)
                      if (selected) {
                        update('goals', answers.goals.filter(g => g !== value))
                      } else if (answers.goals.length < 2) {
                        update('goals', [...answers.goals, value])
                      } else {
                        setGoalError(true)
                      }
                    }}
                  >
                    <span className="text-2xl leading-none">{emoji}</span>
                    <span className="text-xs font-semibold leading-snug">{label}</span>
                  </OptionCard>
                )
              })}
            </div>
            <AnimatePresence>
              {goalError && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="text-red-500 text-xs mt-3 font-medium"
                >
                  You can select up to 2 goals
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )

      // ── 5 · Upcoming Purchase ────────────────────────────────────────────────
      case 5: {
        const hasPurchase = answers.upcomingPurchase !== null
        return (
          <div>
            <h2 className="text-[#0F172A] font-bold text-xl md:text-2xl mb-2">
              Do you have a big purchase coming up?
            </h2>
            <p className="text-sm text-gray-400 mb-6">
              We'll find the best 0% APR card to cover your purchase interest-free
            </p>

            {/* Yes / No toggle */}
            <div className="grid grid-cols-2 gap-3">
              {['Yes', 'No'].map(opt => {
                const isYes  = opt === 'Yes'
                const active = isYes ? hasPurchase : !hasPurchase
                return (
                  <OptionCard
                    key={opt}
                    selected={active}
                    className="py-4 text-center font-semibold"
                    onClick={() => {
                      if (isYes && !hasPurchase) {
                        update('upcomingPurchase', { amount: '', category: '' })
                      } else if (!isYes) {
                        update('upcomingPurchase', null)
                      }
                    }}
                  >
                    {opt}
                  </OptionCard>
                )
              })}
            </div>

            {/* Amount + category — animated in when Yes selected */}
            <AnimatePresence>
              {hasPurchase && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="overflow-hidden"
                >
                  <div className="space-y-3 pt-4">
                    <input
                      type="number"
                      min={0}
                      placeholder="Purchase amount ($)"
                      value={answers.upcomingPurchase?.amount ?? ''}
                      onChange={e =>
                        update('upcomingPurchase', {
                          ...answers.upcomingPurchase,
                          amount: e.target.value === '' ? '' : Number(e.target.value),
                        })
                      }
                      className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-[#0F172A] outline-none text-sm text-[#0F172A] font-medium transition-colors duration-150 placeholder:text-gray-400"
                    />
                    <div className="relative">
                      <select
                        value={answers.upcomingPurchase?.category ?? ''}
                        onChange={e =>
                          update('upcomingPurchase', {
                            ...answers.upcomingPurchase,
                            category: e.target.value,
                          })
                        }
                        className={`w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-[#0F172A] outline-none text-sm font-medium transition-colors duration-150 appearance-none cursor-pointer bg-white pr-10
                          ${answers.upcomingPurchase?.category === '' ? 'text-gray-400' : 'text-[#0F172A]'}`}
                      >
                        <option value="" disabled>Select a category</option>
                        {PURCHASE_CATEGORIES.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      }

      // ── 6 · Income Range ─────────────────────────────────────────────────────
      case 6:
        return (
          <div>
            <h2 className="text-[#0F172A] font-bold text-xl md:text-2xl mb-2">
              What is your annual household income?
            </h2>
            <p className="text-sm text-gray-400 mb-6">
              Used only to filter cards you're likely to qualify for — never stored or shared
            </p>
            <div className="space-y-3">
              {INCOME_OPTIONS.map(({ label, value }) => (
                <OptionCard
                  key={value}
                  selected={answers.incomeRange === value}
                  onClick={() => update('incomeRange', value)}
                  className="px-5 py-4"
                >
                  {label}
                </OptionCard>
              ))}
            </div>
          </div>
        )

      default:
        return null
    }
  }

  // ── Early returns ──────────────────────────────────────────────────────────

  if (showLock)  return <LockModal />
  if (isLoading) return <LoadingScreen answers={answers} />

  // ── Main render ────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4">
      <Helmet>
        <title>Take the Quiz - CardMatch</title>
      </Helmet>
      <div className="max-w-[600px] mx-auto">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

          {/* Progress bar */}
          <ProgressBar step={step} />

          {/* Back button row — min-height prevents layout shift when hidden on step 1 */}
          <div className="px-6 md:px-8 pt-2 pb-1 min-h-[36px] flex items-center">
            <AnimatePresence>
              {step > 1 && (
                <motion.button
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15 }}
                  onClick={goBack}
                  className="flex items-center gap-1 text-sm font-medium text-gray-400 hover:text-[#0F172A] transition-colors duration-150"
                >
                  <ChevronLeft size={17} strokeWidth={2.5} />
                  Back
                </motion.button>
              )}
            </AnimatePresence>
          </div>

          {/* Step content with slide-in/out animation */}
          <div className="overflow-hidden">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="px-6 md:px-8 pb-6"
              >
                {renderStep()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Next / Submit */}
          <div className="px-6 md:px-8 pb-6 flex justify-end">
            <button
              type="button"
              onClick={goNext}
              disabled={!canProceed()}
              className={`px-8 py-3 rounded-xl font-semibold text-sm transition-all duration-150
                ${canProceed()
                  ? 'bg-[#0F172A] text-white hover:bg-[#1e293b] cursor-pointer shadow-sm'
                  : 'bg-gray-100 text-gray-300 cursor-not-allowed'
                }`}
            >
              {step === 6 ? 'See My Matches →' : 'Continue →'}
            </button>
          </div>

          {/* Privacy note */}
          <PrivacyNote />
        </div>
      </div>
    </div>
  )
}
