import { Fragment } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { Target, Shield, Zap } from 'lucide-react'

// ─── Shared animation variants ────────────────────────────────────────────────

// Used for every scroll-triggered section element
const fadeUp = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

// Parent variant that staggers its children
const staggerParent = (stagger = 0.12) => ({
  hidden:  {},
  visible: { transition: { staggerChildren: stagger } },
})

// Convenience wrapper so every section animates in on scroll
function ScrollReveal({ children, className = '', stagger }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-60px' }}
      variants={stagger != null ? staggerParent(stagger) : fadeUp}
    >
      {children}
    </motion.div>
  )
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const HERO_STATS = [
  { emoji: '📊', value: '20+',    label: 'Cards Analyzed' },
  { emoji: '⏱️', value: '2 Min',  label: 'Quiz'           },
  { emoji: '🇺🇸', value: 'US',    label: 'Cards Only'     },
]

const PUBLICATIONS = [
  { name: 'Forbes',           cls: 'text-xl font-black italic'              },
  { name: 'NerdWallet',       cls: 'text-lg font-extrabold'                 },
  { name: 'Business Insider', cls: 'text-base font-semibold tracking-tight' },
  { name: 'CNBC',             cls: 'text-xl font-black tracking-[0.18em]'   },
  { name: 'The Points Guy',   cls: 'text-sm font-medium italic'             },
]

const FEATURED_CARDS = [
  {
    id:        'chase-sapphire-preferred',
    name:      'Chase Sapphire Preferred',
    issuer:    'Chase',
    color:     '#1A1F71',
    topPerk:   '5x points on Chase Travel, 3x on dining worldwide',
    annualFee: 95,
  },
  {
    id:        'citi-double-cash',
    name:      'Citi Double Cash Card',
    issuer:    'Citi',
    color:     '#003B6F',
    topPerk:   '2% cash back on every purchase — 1% when you buy, 1% when you pay',
    annualFee: 0,
  },
  {
    id:        'discover-it-cash-back',
    name:      'Discover it Cash Back',
    issuer:    'Discover',
    color:     '#FF6600',
    topPerk:   '5% on rotating categories + Discover matches all cash back in year one',
    annualFee: 0,
  },
]

const WHY_FEATURES = [
  {
    Icon:    Target,
    heading: 'Truly Personalized',
    text:    'Ranked by your actual spending habits, not generic editorial picks or who pays us the most.',
  },
  {
    Icon:    Shield,
    heading: 'Honest Recommendations',
    text:    'We show you the real downsides of every card, not just the perks. No hidden bias, ever.',
  },
  {
    Icon:    Zap,
    heading: 'Fast & Simple',
    text:    'No account needed. No spam. Just your best matches in 2 minutes flat.',
  },
]

// ─── Component ────────────────────────────────────────────────────────────────

export default function Home() {
  return (
    <div>
      <Helmet>
        <title>CardMatch - Find Your Perfect Credit Card</title>
      </Helmet>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 1 — HERO
      ════════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#0F172A] leading-[1.1] tracking-tight mb-6"
          >
            Find the Perfect Credit Card
            <br className="hidden sm:block" />
            {' '}for Your Life
          </motion.h1>

          {/* Sub-headline */}
          <motion.p
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
            className="text-lg md:text-xl text-gray-500 leading-relaxed mb-10 max-w-2xl mx-auto"
          >
            Answer 6 quick questions and get personalized card matches based on
            your real spending habits
          </motion.p>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut', delay: 0.28 }}
          >
            <Link
              to="/quiz"
              className="inline-block bg-[#0F172A] text-white text-lg font-semibold px-12 py-4 rounded-xl hover:bg-[#F59E0B] hover:text-[#0F172A] transition-colors duration-200 shadow-sm"
            >
              Find My Card
            </Link>
          </motion.div>

          {/* Animated stats bar */}
          <div className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-0">
            {HERO_STATS.map(({ emoji, value, label }, i) => (
              <Fragment key={label}>
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: 'easeOut', delay: 0.5 + i * 0.18 }}
                  className="flex items-center gap-3 sm:px-10"
                >
                  <span className="text-2xl leading-none" role="img" aria-hidden="true">
                    {emoji}
                  </span>
                  <div className="text-left">
                    <p className="text-[#0F172A] font-bold text-lg leading-none">{value}</p>
                    <p className="text-gray-400 text-sm mt-0.5">{label}</p>
                  </div>
                </motion.div>

                {/* Vertical divider between stats (desktop only) */}
                {i < HERO_STATS.length - 1 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.7 + i * 0.18 }}
                    className="hidden sm:block h-8 w-px bg-gray-200"
                  />
                )}
              </Fragment>
            ))}
          </div>

        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 2 — TRUSTED BY
      ════════════════════════════════════════════════════════════════ */}
      <section className="bg-gray-50 py-14 px-4 border-y border-gray-100">
        <div className="max-w-5xl mx-auto text-center">

          <p className="text-xs font-semibold text-gray-400 tracking-[0.22em] uppercase mb-9">
            As Featured In
          </p>

          <ScrollReveal stagger={0.1} className="flex flex-wrap items-center justify-center gap-8 md:gap-14">
            {PUBLICATIONS.map(({ name, cls }) => (
              <motion.span
                key={name}
                variants={fadeUp}
                className={`text-gray-300 select-none ${cls}`}
              >
                {name}
              </motion.span>
            ))}
          </ScrollReveal>

        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 3 — FEATURED CARDS
      ════════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-20 px-4">
        <div className="max-w-6xl mx-auto">

          <ScrollReveal className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A]">
              Popular Cards Right Now
            </h2>
          </ScrollReveal>

          <ScrollReveal stagger={0.13} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURED_CARDS.map(({ id, name, issuer, color, topPerk, annualFee }) => (
              <motion.div
                key={id}
                variants={fadeUp}
                whileHover={{ y: -5, transition: { duration: 0.2, ease: 'easeOut' } }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col"
              >
                {/* Card visual swatch */}
                <div
                  className="h-36 w-full relative overflow-hidden"
                  style={{ backgroundColor: color }}
                >
                  {/* Subtle gloss overlay so it reads as a card face */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
                  {/* Embossed chip dot — purely decorative */}
                  <div className="absolute bottom-4 left-5 w-8 h-6 rounded bg-white/20" />
                </div>

                {/* Card info */}
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs text-gray-400 font-medium mb-1 uppercase tracking-wide">
                    {issuer}
                  </p>
                  <h3 className="text-[#0F172A] font-bold text-base leading-snug mb-3">
                    {name}
                  </h3>

                  <ul className="flex-1 mb-4">
                    <li className="flex items-start gap-2 text-gray-600 text-sm leading-relaxed">
                      <span className="text-[#10B981] font-bold shrink-0 mt-px">✓</span>
                      {topPerk}
                    </li>
                  </ul>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-sm text-gray-400 font-medium">
                      {annualFee === 0 ? 'No annual fee' : `$${annualFee}/yr`}
                    </span>
                    <Link
                      to={`/card/${id}`}
                      className="text-sm font-semibold text-[#0F172A] bg-gray-100 hover:bg-[#F59E0B] hover:text-[#0F172A] px-4 py-1.5 rounded-lg transition-colors duration-150"
                    >
                      View Card →
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </ScrollReveal>

        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 4 — WHY CARDMATCH
      ════════════════════════════════════════════════════════════════ */}
      <section className="bg-gray-50 py-20 px-4 border-t border-gray-100">
        <div className="max-w-5xl mx-auto">

          <ScrollReveal className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0F172A]">
              Why CardMatch?
            </h2>
          </ScrollReveal>

          <ScrollReveal stagger={0.15} className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
            {WHY_FEATURES.map(({ Icon, heading, text }) => (
              <motion.div
                key={heading}
                variants={fadeUp}
                className="flex flex-col items-center text-center"
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#0F172A] text-[#F59E0B] mb-5 shrink-0">
                  <Icon size={22} strokeWidth={2} />
                </div>
                <h3 className="text-[#0F172A] font-bold text-lg mb-2">{heading}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{text}</p>
              </motion.div>
            ))}
          </ScrollReveal>

        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════════
          SECTION 5 — BOTTOM CTA BANNER
      ════════════════════════════════════════════════════════════════ */}
      <section className="bg-[#0F172A] py-24 px-4">
        <ScrollReveal className="max-w-2xl mx-auto text-center">
          <motion.h2
            variants={fadeUp}
            className="text-3xl md:text-4xl font-bold text-white mb-4 leading-tight"
          >
            Your perfect card is 2 minutes away
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="text-gray-400 text-lg mb-10 leading-relaxed"
          >
            No account needed. No spam. Just your best matches.
          </motion.p>
          <motion.div variants={fadeUp}>
            <Link
              to="/quiz"
              className="inline-block bg-[#F59E0B] text-[#0F172A] text-lg font-semibold px-12 py-4 rounded-xl hover:bg-amber-400 transition-colors duration-200 shadow-sm"
            >
              Take the Quiz
            </Link>
          </motion.div>
        </ScrollReveal>
      </section>

    </div>
  )
}
