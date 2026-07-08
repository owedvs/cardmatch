import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { CreditCard, LayoutDashboard, Heart, ClipboardList, LogOut, Menu, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardLayout({ children }) {
  const { user, isLoggedIn, loading, signOut, isPremium } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    // Load collapsed state from localStorage
    const saved = localStorage.getItem('cardmatch_sidebar_collapsed');
    return saved === 'true';
  });

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!loading && !isLoggedIn) {
      navigate('/auth?mode=login&redirect=/dashboard');
    }
  }, [isLoggedIn, loading, navigate]);

  // Save collapsed state to localStorage
  useEffect(() => {
    localStorage.setItem('cardmatch_sidebar_collapsed', sidebarCollapsed.toString());
  }, [sidebarCollapsed]);

  const toggleSidebarCollapse = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleLogOut = async () => {
    await signOut();
    navigate('/');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Saved Cards', path: '/dashboard/saved', icon: Heart },
    { name: 'Application Tracker', path: '/dashboard/applications', icon: ClipboardList },
  ];

  const isActive = (path) => {
    if (path === '/dashboard') {
      return location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(path);
  };

  // Show loading state while checking auth
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <div className="text-center">
          <CreditCard className="w-12 h-12 text-[#F59E0B] mx-auto mb-4 animate-pulse" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Don't render if not logged in (will redirect)
  if (!isLoggedIn) {
    return null;
  }

  const firstName = user?.user_metadata?.first_name || 'there';

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Mobile Header */}
      <div className="lg:hidden sticky top-0 z-40 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <CreditCard className="w-6 h-6 text-[#F59E0B]" />
          <span className="text-xl font-bold text-[#0F172A]">CardMatch</span>
        </Link>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 text-gray-600 hover:text-gray-900"
        >
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar Overlay (Mobile) */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-white border-r border-gray-200 z-50 transition-all duration-300 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${sidebarCollapsed ? 'lg:w-[60px]' : 'lg:w-64'} w-64`}
      >
        <div className="flex flex-col h-full relative">
          {/* Desktop Toggle Button */}
          <button
            onClick={toggleSidebarCollapse}
            className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-[#0F172A] text-white rounded-full items-center justify-center hover:bg-[#1e293b] transition-colors z-10 shadow-lg"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight size={16} />
            ) : (
              <ChevronLeft size={16} />
            )}
          </button>

          {/* Logo */}
          <div className={`p-6 border-b border-gray-200 transition-all duration-300 ${sidebarCollapsed ? 'lg:px-3' : ''}`}>
            <Link to="/" className={`flex items-center gap-2 mb-4 ${sidebarCollapsed ? 'lg:justify-center' : ''}`}>
              <CreditCard className="w-8 h-8 text-[#F59E0B]" />
              <span className={`text-2xl font-bold text-[#0F172A] transition-opacity duration-300 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                CardMatch
              </span>
            </Link>

            {/* User Greeting */}
            <div className={`mt-4 transition-opacity duration-300 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
              <p className="text-lg font-semibold text-[#0F172A]">
                Hi, {firstName} 👋
              </p>
              <p className="text-sm text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className={`flex-1 py-6 transition-all duration-300 ${sidebarCollapsed ? 'lg:px-2' : 'px-4'}`}>
            <ul className="space-y-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.path);

                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 rounded-lg transition-colors relative group ${
                        sidebarCollapsed ? 'lg:justify-center lg:px-3 lg:py-3' : 'px-4 py-3'
                      } ${
                        active
                          ? 'bg-[#0F172A] text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                      title={sidebarCollapsed ? item.name : ''}
                    >
                      <Icon size={20} />
                      <span className={`font-medium transition-opacity duration-300 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                        {item.name}
                      </span>

                      {/* Tooltip for collapsed state */}
                      {sidebarCollapsed && (
                        <span className="hidden lg:block absolute left-full ml-2 px-2 py-1 bg-[#0F172A] text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                          {item.name}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}

              <li>
                <button
                  onClick={handleLogOut}
                  className={`w-full flex items-center gap-3 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors relative group ${
                    sidebarCollapsed ? 'lg:justify-center lg:px-3 lg:py-3' : 'px-4 py-3'
                  }`}
                  title={sidebarCollapsed ? 'Log Out' : ''}
                >
                  <LogOut size={20} />
                  <span className={`font-medium transition-opacity duration-300 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                    Log Out
                  </span>

                  {/* Tooltip for collapsed state */}
                  {sidebarCollapsed && (
                    <span className="hidden lg:block absolute left-full ml-2 px-2 py-1 bg-[#0F172A] text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      Log Out
                    </span>
                  )}
                </button>
              </li>
            </ul>
          </nav>

          {/* Premium Badge / Upgrade Link */}
          <div className={`border-t border-gray-200 transition-all duration-300 ${sidebarCollapsed ? 'lg:p-2' : 'p-4'}`}>
            {isPremium ? (
              <div className={`bg-gradient-to-r from-[#F59E0B]/10 to-[#F59E0B]/5 rounded-lg border border-[#F59E0B]/20 ${
                sidebarCollapsed ? 'lg:px-2 lg:py-2 lg:flex lg:justify-center' : 'px-4 py-3'
              }`}>
                <p className={`text-[#F59E0B] font-semibold flex items-center gap-2 ${sidebarCollapsed ? 'lg:flex-col lg:gap-1' : ''}`}>
                  <span>⭐</span>
                  <span className={`transition-opacity duration-300 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                    Premium Member
                  </span>
                </p>
              </div>
            ) : (
              <Link
                to="/premium"
                onClick={() => setSidebarOpen(false)}
                className={`block text-center text-[#F59E0B] font-medium hover:bg-[#F59E0B]/5 rounded-lg transition-colors ${
                  sidebarCollapsed ? 'lg:py-2' : 'px-4 py-3'
                }`}
                title={sidebarCollapsed ? 'Upgrade to Premium' : ''}
              >
                <span className={sidebarCollapsed ? 'lg:text-2xl' : ''}>✨</span>
                <span className={`transition-opacity duration-300 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
                  {' '}Upgrade to Premium
                </span>
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`min-h-screen transition-all duration-300 ${
        sidebarCollapsed ? 'lg:ml-[60px]' : 'lg:ml-64'
      }`}>
        <div className="p-6 lg:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
