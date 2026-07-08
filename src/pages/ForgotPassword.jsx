import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CreditCard, Check, Loader2, ArrowLeft, CheckCircle } from 'lucide-react';
import supabase from '../utils/supabase';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Email is required');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/update-password`,
      });

      if (error) {
        throw error;
      }

      setSuccess(true);
    } catch (error) {
      setError(error.message || 'Failed to send reset link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTryAgain = () => {
    setSuccess(false);
    setEmail('');
    setError('');
  };

  return (
    <div className="flex min-h-screen">
      {/* Left side - Form */}
      <div className="flex-1 flex flex-col justify-center px-6 py-12 lg:px-20 bg-white">
        <div className="w-full max-w-md mx-auto">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 mb-8">
            <CreditCard className="w-8 h-8 text-[#F59E0B]" />
            <span className="text-2xl font-bold text-[#0F172A]">CardMatch</span>
          </Link>

          {!success ? (
            <>
              {/* Heading */}
              <h1 className="text-3xl font-bold text-[#0F172A] mb-2">
                Reset Your Password
              </h1>
              <p className="text-gray-600 mb-8">
                Enter your email and we'll send you a reset link
              </p>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#F59E0B] focus:border-transparent outline-none"
                    placeholder="you@example.com"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#0F172A] text-white py-3 rounded-lg font-medium hover:bg-[#1e293b] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>

              {/* Back to Login */}
              <Link
                to="/auth?mode=login"
                className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-[#F59E0B] transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Log In
              </Link>
            </>
          ) : (
            <>
              {/* Success State */}
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>

                <h1 className="text-3xl font-bold text-[#0F172A] mb-4">
                  Check your inbox
                </h1>

                <p className="text-gray-600 mb-2">
                  A reset link is on its way to{' '}
                  <span className="font-medium text-[#0F172A]">{email}</span>
                </p>

                <p className="text-sm text-gray-500 mb-8">
                  Didn't receive it? Check your spam folder or try again
                </p>

                {/* Try Again Link */}
                <button
                  onClick={handleTryAgain}
                  className="text-[#F59E0B] font-medium hover:underline"
                >
                  Try Again
                </button>

                {/* Back to Login */}
                <div className="mt-8">
                  <Link
                    to="/auth?mode=login"
                    className="flex items-center justify-center gap-2 text-sm text-gray-600 hover:text-[#F59E0B] transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Log In
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Right side - Benefits (hidden on mobile) */}
      <div className="hidden lg:flex lg:flex-1 bg-[#0F172A] items-center justify-center px-12">
        <div className="max-w-md">
          <h2 className="text-4xl font-bold text-white mb-12">
            The smarter way to find your perfect card
          </h2>

          <div className="space-y-6 mb-12">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#F59E0B] flex items-center justify-center">
                <Check className="w-4 h-4 text-white" />
              </div>
              <p className="text-white text-lg">Save your top card matches</p>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#F59E0B] flex items-center justify-center">
                <Check className="w-4 h-4 text-white" />
              </div>
              <p className="text-white text-lg">Track your applications</p>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#F59E0B] flex items-center justify-center">
                <Check className="w-4 h-4 text-white" />
              </div>
              <p className="text-white text-lg">Retake the quiz anytime with Premium</p>
            </div>
          </div>

          <p className="text-gray-400 text-sm">
            Join thousands of users who found their perfect card
          </p>
        </div>
      </div>
    </div>
  );
}
