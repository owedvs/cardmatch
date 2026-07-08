import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CreditCard } from 'lucide-react'
import { useAuth } from './context/AuthContext'

import Navbar from './components/Navbar'
import Footer from './components/Footer'

import Home               from './pages/Home'
import Quiz               from './pages/Quiz'
import Results            from './pages/Results'
import CardDetail         from './pages/CardDetail'
import Compare            from './pages/Compare'
import Auth               from './pages/Auth'
import ForgotPassword     from './pages/ForgotPassword'
import Dashboard          from './pages/Dashboard'
import SavedCards         from './pages/SavedCards'
import ApplicationTracker from './pages/ApplicationTracker'
import Premium            from './pages/Premium'
import Blog               from './pages/Blog'
import BlogPost           from './pages/BlogPost'
import About              from './pages/About'
import HowItWorks         from './pages/HowItWorks'
import Privacy            from './pages/Privacy'
import Terms              from './pages/Terms'
import NotFound           from './pages/NotFound'

export default function App() {
  const { loading } = useAuth()

  // Show loading spinner while auth state is being determined
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center">
          <div className="relative inline-block">
            <CreditCard className="w-16 h-16 text-[#0F172A]" />
            <div className="absolute inset-0 border-4 border-[#F59E0B] border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="mt-4 text-[#0F172A] font-semibold">Loading CardMatch...</p>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <div className="flex flex-col min-h-screen bg-[#F8FAFC]">
        <Navbar />

        {/* Page content grows to fill remaining vertical space */}
        <main className="flex-1">
          <Routes>
            <Route path="/"                          element={<Home />} />
            <Route path="/quiz"                      element={<Quiz />} />
            <Route path="/results"                   element={<Results />} />
            <Route path="/card/:id"                  element={<CardDetail />} />
            <Route path="/compare"                   element={<Compare />} />
            <Route path="/auth"                      element={<Auth />} />
            <Route path="/auth/reset-password"       element={<ForgotPassword />} />
            <Route path="/dashboard"                 element={<Dashboard />} />
            <Route path="/dashboard/saved"           element={<SavedCards />} />
            <Route path="/dashboard/applications"    element={<ApplicationTracker />} />
            <Route path="/premium"                   element={<Premium />} />
            <Route path="/blog"                      element={<Blog />} />
            <Route path="/blog/:slug"                element={<BlogPost />} />
            <Route path="/about"                     element={<About />} />
            <Route path="/how-it-works"              element={<HowItWorks />} />
            <Route path="/privacy"                   element={<Privacy />} />
            <Route path="/terms"                     element={<Terms />} />
            <Route path="*"                          element={<NotFound />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  )
}
