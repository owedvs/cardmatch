import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { CreditCard } from 'lucide-react';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center px-4 py-16">
      <Helmet>
        <title>Page Not Found - CardMatch</title>
      </Helmet>
      <div className="text-center max-w-2xl mx-auto">
        {/* Decorative 404 */}
        <div className="relative mb-8">
          <div className="text-9xl font-bold text-[#0F172A] opacity-10">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <CreditCard className="w-24 h-24 text-[#F59E0B]" />
          </div>
        </div>

        {/* Heading */}
        <h1 className="text-3xl lg:text-4xl font-bold text-[#0F172A] mb-4">
          This page does not exist
        </h1>

        {/* Subheading */}
        <p className="text-lg text-gray-600 mb-8">
          The page you are looking for may have been moved, deleted, or never
          existed. Let us get you back on track.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 bg-[#0F172A] text-white rounded-lg font-semibold hover:bg-[#1e293b] transition-colors"
          >
            Go Home
          </button>
          <button
            onClick={() => navigate('/quiz')}
            className="px-6 py-3 bg-[#F59E0B] text-[#0F172A] rounded-lg font-semibold hover:bg-[#D97706] transition-colors"
          >
            Take the Quiz
          </button>
          <button
            onClick={() => navigate('/blog')}
            className="px-6 py-3 border-2 border-[#0F172A] text-[#0F172A] rounded-lg font-semibold hover:bg-[#0F172A] hover:text-white transition-colors"
          >
            Read the Blog
          </button>
        </div>

        {/* Bottom Note */}
        <p className="text-sm text-gray-500">
          If you followed a link and ended up here, please contact us at
          support@cardmatch.com
        </p>
      </div>
    </div>
  );
}
