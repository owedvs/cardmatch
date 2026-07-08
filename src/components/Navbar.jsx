import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CreditCard, Menu, X, User, LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const NAV_LINKS = [
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Blog',         to: '/blog' },
  { label: 'About',        to: '/about' },
]

export default function Navbar() {
  const [scrolled,     setScrolled]     = useState(false)
  const [menuOpen,     setMenuOpen]     = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const { user, isLoggedIn, signOut } = useAuth()
  const location = useLocation()

  // Add shadow once the user scrolls past the navbar's own height
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close the mobile menu if the user resizes to desktop width
  useEffect(() => {
    const onResize = () => { if (window.innerWidth >= 768) setMenuOpen(false) }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Get user's first initial
  const getInitial = () => {
    if (user?.user_metadata?.first_name) {
      return user.user_metadata.first_name.charAt(0).toUpperCase()
    }
    if (user?.email) {
      return user.email.charAt(0).toUpperCase()
    }
    return 'U'
  }

  // Check if link is active
  const isActiveLink = (path) => location.pathname === path

  // Handle sign out
  const handleSignOut = async () => {
    await signOut()
    setDropdownOpen(false)
    setMenuOpen(false)
  }

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${
        scrolled ? 'shadow-md' : 'shadow-none'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* ── Logo ─────────────────────────────────────────────── */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0"
            onClick={() => setMenuOpen(false)}
          >
            <CreditCard
              size={22}
              className="text-[#F59E0B]"
              strokeWidth={2.25}
            />
            <span className="text-[#0F172A] font-bold text-xl tracking-tight">
              CardMatch
            </span>
          </Link>

          {/* ── Center nav links (desktop) ────────────────────────── */}
          <ul className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map(({ label, to }) => (
              <li key={to}>
                <Link
                  to={to}
                  className={`text-sm font-medium hover:text-[#F59E0B] transition-colors duration-150 ${
                    isActiveLink(to)
                      ? 'text-[#F59E0B] border-b-2 border-[#F59E0B] pb-1'
                      : 'text-[#0F172A]'
                  }`}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          {/* ── Right side actions (desktop) ─────────────────────── */}
          <div className="hidden md:flex items-center gap-4">
            {isLoggedIn ? (
              <>
                <Link
                  to="/dashboard"
                  className="bg-[#0F172A] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#F59E0B] transition-colors duration-150"
                >
                  Dashboard
                </Link>
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="w-9 h-9 rounded-full bg-[#0F172A] text-white font-semibold flex items-center justify-center hover:bg-[#F59E0B] transition-colors duration-150"
                  >
                    {getInitial()}
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2">
                      <Link
                        to="/dashboard"
                        onClick={() => setDropdownOpen(false)}
                        className="block px-4 py-2 text-sm text-[#0F172A] hover:bg-gray-50"
                      >
                        Dashboard
                      </Link>
                      <button
                        onClick={handleSignOut}
                        className="w-full text-left px-4 py-2 text-sm text-[#0F172A] hover:bg-gray-50 flex items-center gap-2"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="text-[#0F172A] text-sm font-medium hover:text-[#F59E0B] transition-colors duration-150"
                >
                  Log In
                </Link>
                <Link
                  to="/quiz"
                  className="bg-[#0F172A] text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-[#F59E0B] transition-colors duration-150"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* ── Hamburger (mobile) ────────────────────────────────── */}
          <button
            className="md:hidden p-2 rounded-md text-[#0F172A] hover:bg-gray-100 transition-colors duration-150"
            onClick={() => setMenuOpen(prev => !prev)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

        </div>
      </nav>

      {/* ── Mobile dropdown ──────────────────────────────────────── */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-100 bg-white px-4 pb-4 pt-2">
          <ul className="flex flex-col gap-1 mb-4">
            {NAV_LINKS.map(({ label, to }) => (
              <li key={to}>
                <Link
                  to={to}
                  onClick={() => setMenuOpen(false)}
                  className="block py-2 px-2 rounded-md text-[#0F172A] font-medium hover:text-[#F59E0B] hover:bg-amber-50 transition-colors duration-150"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex flex-col gap-2 border-t border-gray-100 pt-4">
            {isLoggedIn ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="block text-center py-2 px-4 rounded-lg bg-[#0F172A] text-white font-semibold hover:bg-[#F59E0B] transition-colors duration-150"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleSignOut}
                  className="block text-center py-2 px-4 rounded-lg text-[#0F172A] font-medium border border-gray-200 hover:border-red-500 hover:text-red-500 transition-colors duration-150"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  onClick={() => setMenuOpen(false)}
                  className="block text-center py-2 px-4 rounded-lg text-[#0F172A] font-medium border border-gray-200 hover:border-[#F59E0B] hover:text-[#F59E0B] transition-colors duration-150"
                >
                  Log In
                </Link>
                <Link
                  to="/quiz"
                  onClick={() => setMenuOpen(false)}
                  className="block text-center py-2 px-4 rounded-lg bg-[#0F172A] text-white font-semibold hover:bg-[#F59E0B] transition-colors duration-150"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
