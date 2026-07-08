import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ArrowUpDown } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import CardVisual from '../components/CardVisual';
import cardsData from '../data/cards.json';

export default function SavedCards() {
  const navigate = useNavigate();
  const [savedCards, setSavedCards] = useState([]);
  const [sortBy, setSortBy] = useState('date');

  // Load saved cards from localStorage
  useEffect(() => {
    const savedCardIds = JSON.parse(localStorage.getItem('cardmatch_saved_cards') || '[]');
    const savedCardsData = savedCardIds
      .map((id) => cardsData.find((card) => card.id === id))
      .filter(Boolean);
    setSavedCards(savedCardsData);
  }, []);

  const removeSavedCard = (cardId) => {
    const savedCardIds = JSON.parse(localStorage.getItem('cardmatch_saved_cards') || '[]');
    const updatedIds = savedCardIds.filter((id) => id !== cardId);
    localStorage.setItem('cardmatch_saved_cards', JSON.stringify(updatedIds));
    setSavedCards(savedCards.filter((card) => card.id !== cardId));
  };

  const sortedCards = [...savedCards].sort((a, b) => {
    if (sortBy === 'date') {
      return 0;
    } else if (sortBy === 'fee') {
      return a.annualFee - b.annualFee;
    }
    return 0;
  });

  const getApprovalOdds = (creditScore) => {
    const requiredScore = {
      excellent: 'Excellent (750+)',
      good: 'Good (670-749)',
      fair: 'Fair (580-669)',
      poor: 'Poor (<580)',
    };
    return requiredScore[creditScore] || 'Unknown';
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl lg:text-4xl font-bold text-[#0F172A] mb-2">
            Saved Cards
          </h1>
          <p className="text-gray-600">
            Your collection of favorite credit card matches
          </p>
        </div>

        {savedCards.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-[#0F172A] mb-2">
              No saved cards yet
            </h2>
            <p className="text-gray-600 mb-6">
              Start saving cards to build your collection
            </p>
            <button
              onClick={() => navigate('/results')}
              className="px-6 py-3 bg-[#F59E0B] text-white rounded-lg font-medium hover:bg-[#D97706] transition-colors"
            >
              Go to Results
            </button>
          </div>
        ) : (
          <>
            {/* Sort Options */}
            <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-5 h-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Sort by:</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSortBy('date')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      sortBy === 'date'
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Date Saved
                  </button>
                  <button
                    onClick={() => setSortBy('fee')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      sortBy === 'fee'
                        ? 'bg-[#0F172A] text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Annual Fee
                  </button>
                </div>
              </div>
            </div>

            {/* Cards List */}
            <div className="space-y-6">
              {sortedCards.map((card) => (
                <div
                  key={card.id}
                  className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Card Visual */}
                    <div className="flex-shrink-0">
                      <CardVisual card={card} size="md" />
                    </div>

                    {/* Card Details */}
                    <div className="flex-1 min-w-0">
                      <div className="mb-4">
                        <h2 className="text-2xl font-bold text-[#0F172A] mb-1">
                          {card.name}
                        </h2>
                        <p className="text-gray-600">{card.issuer}</p>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm text-gray-500 mb-1">Annual Fee</p>
                        <p className="text-lg font-semibold text-[#0F172A]">
                          {card.annualFee === 0 ? '$0' : `$${card.annualFee}`}
                        </p>
                      </div>

                      {/* Top 3 Perks */}
                      <div className="mb-4">
                        <p className="text-sm font-medium text-gray-700 mb-2">
                          Top Perks
                        </p>
                        <ul className="space-y-1">
                          {card.perks.slice(0, 3).map((perk, index) => (
                            <li
                              key={index}
                              className="text-sm text-gray-600 flex items-start gap-2"
                            >
                              <span className="text-[#10B981] mt-0.5">✓</span>
                              <span>{perk}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Approval Odds */}
                      <div className="mb-4">
                        <p className="text-sm text-gray-500 mb-1">
                          Recommended Credit Score
                        </p>
                        <p className="text-sm font-medium text-[#0F172A]">
                          {getApprovalOdds(card.creditScoreRequired)}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-3">
                        <a
                          href={card.affiliateURL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-6 py-2 bg-[#F59E0B] text-white rounded-lg font-medium hover:bg-[#D97706] transition-colors"
                        >
                          Apply Now
                        </a>
                        <button
                          onClick={() => removeSavedCard(card.id)}
                          className="px-6 py-2 border border-red-500 text-red-500 rounded-lg font-medium hover:bg-red-50 transition-colors flex items-center gap-2"
                        >
                          <Heart className="w-4 h-4 fill-current" />
                          Remove
                        </button>
                        <Link
                          to={`/card/${card.id}`}
                          className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                        >
                          See Full Details
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
