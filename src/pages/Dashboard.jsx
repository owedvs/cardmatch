import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Heart, Sparkles, X } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import CardVisual from '../components/CardVisual';
import { useAuth } from '../context/AuthContext';
import cardsData from '../data/cards.json';

export default function Dashboard() {
  const { user, isPremium } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [savedCards, setSavedCards] = useState([]);
  const [quizAnswers, setQuizAnswers] = useState(null);
  const [applications, setApplications] = useState([]);
  const [showUpgradeBanner, setShowUpgradeBanner] = useState(false);

  const firstName = user?.user_metadata?.first_name || 'there';

  // Get today's date formatted nicely
  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Check for upgrade success
  useEffect(() => {
    if (searchParams.get('upgraded') === 'true') {
      // Set premium status in localStorage
      localStorage.setItem('cardmatch_premium', 'true');

      // Show success banner
      setShowUpgradeBanner(true);

      // Remove the query parameter from URL
      navigate('/dashboard', { replace: true });
    }
  }, [searchParams, navigate]);

  // Load data from localStorage
  useEffect(() => {
    // Load saved cards
    const savedCardIds = JSON.parse(localStorage.getItem('cardmatch_saved_cards') || '[]');
    const savedCardsData = savedCardIds
      .map((id) => cardsData.find((card) => card.id === id))
      .filter(Boolean)
      .slice(0, 3);
    setSavedCards(savedCardsData);

    // Load quiz answers
    const answers = JSON.parse(localStorage.getItem('cardmatch_quiz_answers') || 'null');
    setQuizAnswers(answers);

    // Load applications
    const apps = JSON.parse(localStorage.getItem('cardmatch_applications') || '[]');
    setApplications(apps.slice(0, 3));
  }, []);

  const removeSavedCard = (cardId) => {
    const savedCardIds = JSON.parse(localStorage.getItem('cardmatch_saved_cards') || '[]');
    const updatedIds = savedCardIds.filter((id) => id !== cardId);
    localStorage.setItem('cardmatch_saved_cards', JSON.stringify(updatedIds));
    setSavedCards(savedCards.filter((card) => card.id !== cardId));
  };

  const handleRedoQuiz = () => {
    if (isPremium) {
      navigate('/quiz');
    } else {
      navigate('/premium');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Applied: 'bg-blue-100 text-blue-800',
      Pending: 'bg-yellow-100 text-yellow-800',
      Approved: 'bg-green-100 text-green-800',
      Denied: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <DashboardLayout>
      <Helmet>
        <title>Dashboard - CardMatch</title>
      </Helmet>
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Upgrade Success Banner */}
        {showUpgradeBanner && (
          <div className="bg-[#F59E0B] text-[#0F172A] rounded-xl p-6 flex items-start justify-between shadow-lg">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🎉</span>
              <div>
                <h3 className="font-bold text-lg mb-1">Welcome to Premium!</h3>
                <p className="text-sm">
                  You now have unlimited quizzes and all 10 matches unlocked
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowUpgradeBanner(false)}
              className="text-[#0F172A] hover:opacity-70 transition-opacity"
            >
              <X size={20} />
            </button>
          </div>
        )}

        {/* Welcome Banner */}
        <div className="bg-white rounded-xl shadow-sm p-6 lg:p-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-[#0F172A] mb-2">
            Welcome back, {firstName}!
          </h1>
          <p className="text-gray-500 mb-4">{today}</p>

          {!isPremium && (
            <p className="text-sm text-gray-600">
              You're on the free plan.{' '}
              <Link to="/premium" className="text-[#F59E0B] hover:underline font-medium">
                Upgrade
              </Link>
            </p>
          )}
        </div>

        {/* Saved Cards Snapshot */}
        <section className="bg-white rounded-xl shadow-sm p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#0F172A]">Your Saved Cards</h2>
            <Link
              to="/dashboard/saved"
              className="text-[#F59E0B] hover:underline font-medium flex items-center gap-1"
            >
              View All →
            </Link>
          </div>

          {savedCards.length === 0 ? (
            <div className="text-center py-12">
              <Heart className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">You haven't saved any cards yet</p>
              <button
                onClick={() => navigate('/results')}
                className="px-6 py-2 bg-[#F59E0B] text-white rounded-lg font-medium hover:bg-[#D97706] transition-colors"
              >
                Browse Results
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {savedCards.map((card) => (
                <div
                  key={card.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 border border-gray-200 rounded-lg hover:border-[#F59E0B]/50 transition-colors"
                >
                  <CardVisual card={card} size="sm" />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[#0F172A] mb-1">{card.name}</h3>
                    <p className="text-sm text-gray-600 line-clamp-2">{card.perks[0]}</p>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <a
                      href={card.affiliateURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 sm:flex-initial px-4 py-2 bg-[#F59E0B] text-white rounded-lg font-medium hover:bg-[#D97706] transition-colors text-center"
                    >
                      Apply Now
                    </a>
                    <button
                      onClick={() => removeSavedCard(card.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove from saved"
                    >
                      <Heart className="w-5 h-5 fill-current" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Quiz Results */}
        <section className="bg-white rounded-xl shadow-sm p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#0F172A]">Your Last Quiz Results</h2>
            <Link
              to="/results"
              className="text-[#F59E0B] hover:underline font-medium flex items-center gap-1"
            >
              View Results →
            </Link>
          </div>

          {!quizAnswers ? (
            <div className="text-center py-12">
              <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">Take the quiz to see your matches</p>
              <button
                onClick={() => navigate('/quiz')}
                className="px-6 py-2 bg-[#F59E0B] text-white rounded-lg font-medium hover:bg-[#D97706] transition-colors"
              >
                Take the Quiz
              </button>
            </div>
          ) : (
            <div>
              <div className="mb-6">
                <p className="text-sm text-gray-500 mb-4">
                  Last taken: {new Date().toLocaleDateString()}
                </p>

                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                    Credit Score: {quizAnswers.creditScore}
                  </span>
                  <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
                    Goal: {quizAnswers.goals?.[0] || 'Not specified'}
                  </span>
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                    Monthly Spend: ${quizAnswers.monthlySpend || 0}
                  </span>
                </div>
              </div>

              <button
                onClick={handleRedoQuiz}
                className="px-6 py-2 bg-[#0F172A] text-white rounded-lg font-medium hover:bg-[#1e293b] transition-colors"
              >
                {isPremium ? 'Redo Quiz' : 'Upgrade to Redo Quiz'}
              </button>

              {!isPremium && (
                <p className="text-sm text-gray-500 mt-2">
                  Premium members can retake the quiz anytime
                </p>
              )}
            </div>
          )}
        </section>

        {/* Application Tracker Snapshot */}
        <section className="bg-white rounded-xl shadow-sm p-6 lg:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-[#0F172A]">Application Tracker</h2>
            <Link
              to="/dashboard/applications"
              className="text-[#F59E0B] hover:underline font-medium flex items-center gap-1"
            >
              View All →
            </Link>
          </div>

          {applications.length === 0 ? (
            <div className="text-center py-12">
              <svg
                className="w-12 h-12 text-gray-300 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
              <p className="text-gray-600 mb-4">No applications tracked yet</p>
              <button
                onClick={() => navigate('/dashboard/applications')}
                className="px-6 py-2 bg-[#F59E0B] text-white rounded-lg font-medium hover:bg-[#D97706] transition-colors"
              >
                Add Application
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app, index) => (
                <div
                  key={index}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 border border-gray-200 rounded-lg"
                >
                  <div className="flex-1">
                    <h3 className="font-bold text-[#0F172A]">{app.cardName}</h3>
                    <p className="text-sm text-gray-500">
                      Applied: {new Date(app.dateApplied).toLocaleDateString()}
                    </p>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(app.status)} w-fit`}>
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
