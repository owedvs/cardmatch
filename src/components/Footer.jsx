import { Link } from 'react-router-dom'
import { CreditCard } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Footer() {
  const { isLoggedIn } = useAuth()

  const COLUMNS = [
    {
      heading: 'Tool',
      links: [
        { label: 'Take the Quiz',  to: '/quiz' },
        { label: 'View Results',   to: '/results' },
        { label: 'Compare Cards',  to: '/compare' },
        { label: 'How It Works',   to: '/how-it-works' },
        ...(isLoggedIn ? [{ label: 'Dashboard', to: '/dashboard' }] : []),
      ],
    },
    {
      heading: 'Company',
      links: [
        { label: 'About',    to: '/about' },
        { label: 'Blog',     to: '/blog' },
        { label: 'Premium',  to: '/premium' },
      ],
    },
    {
      heading: 'Legal',
      links: [
        { label: 'Privacy Policy',    to: '/privacy' },
        { label: 'Terms of Service',  to: '/terms' },
        { label: 'How We Make Money', to: '/about' },
      ],
    },
  ]
  return (
    <footer className="bg-[#F8FAFC] border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

        {/* ── Column grid ────────────────────────────────────────── */}
        {/*
          Mobile:  2-column grid (brand + first link col), then remaining
                   cols wrap. Achieved with grid-cols-2 + col-span overrides.
          Desktop: 4-column grid.
        */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10">

          {/* Column 1 — Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2 mb-3">
              <CreditCard
                size={20}
                className="text-[#F59E0B]"
                strokeWidth={2.25}
              />
              <span className="text-[#0F172A] font-bold text-lg tracking-tight">
                CardMatch
              </span>
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed mb-4">
              The smarter way to find your perfect card.
            </p>
            <p className="text-xs text-gray-400">
              © {new Date().getFullYear()} CardMatch. All rights reserved.
            </p>
          </div>

          {/* Columns 2–4 — Link groups */}
          {COLUMNS.map(({ heading, links }) => (
            <div key={heading}>
              <h3 className="text-[#0F172A] font-semibold text-sm mb-4 uppercase tracking-wide">
                {heading}
              </h3>
              <ul className="space-y-3">
                {links.map(({ label, to }) => (
                  <li key={label}>
                    <Link
                      to={to}
                      className="text-sm text-gray-500 hover:text-[#0F172A] transition-colors duration-150"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

        </div>

        {/* ── Bottom disclaimer ──────────────────────────────────── */}
        <div className="mt-10 pt-6 border-t border-gray-200">
          <p className="text-xs text-gray-400 leading-relaxed">
            CardMatch is an independent comparison service, not a bank or credit card issuer.
            Card details are provided for informational purposes only and may not reflect
            current offers. Always verify terms directly with the issuer before applying.
          </p>
        </div>

      </div>
    </footer>
  )
}
