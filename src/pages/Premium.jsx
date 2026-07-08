import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Disclosure } from '@headlessui/react';
import {
  Check,
  X,
  RefreshCw,
  LayoutGrid,
  Bell,
  EyeOff,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Premium() {
  const { isPremium, isLoggedIn, user } = useAuth();
  const navigate = useNavigate();
  const [billingPeriod, setBillingPeriod] = useState('monthly');

  const handleUpgrade = () => {
    // Check if user is logged in
    if (!isLoggedIn) {
      navigate('/auth?mode=signup&redirect=/premium');
      return;
    }

    // Stripe Payment Links with pre-filled email
    const userEmail = user?.email || '';
    const paymentLinks = {
      monthly: `https://buy.stripe.com/00w28j54G8Wm3tGfwl0RG00?prefilled_email=${encodeURIComponent(userEmail)}`,
      annual: `https://buy.stripe.com/00w9AL40Ca0qc0cck90RG01?prefilled_email=${encodeURIComponent(userEmail)}`,
    };

    // Redirect to Stripe Payment Link
    window.location.href = paymentLinks[billingPeriod];
  };

  const monthlyPrice = 4.99;
  const annualPrice = 39.99;
  const annualMonthlyEquivalent = (annualPrice / 12).toFixed(2);

  const freeFeatures = [
    { text: 'Take the quiz once', included: true },
    { text: 'See your top 5 matches', included: true },
    { text: 'View card details', included: true },
    { text: 'Compare up to 3 cards', included: true },
    { text: 'Retake the quiz', included: false },
    { text: 'See all 10 matches', included: false },
    { text: 'Save cards', included: false },
    { text: 'Application tracker', included: false },
    { text: 'Deal alerts', included: false },
    { text: 'Ad-free experience', included: false },
  ];

  const premiumFeatures = [
    'Everything in Free',
    'Unlimited quiz retakes',
    'See all 10 card matches',
    'Save your favorite cards',
    'Application tracker',
    'Card deal alerts via email',
    'Ad-free experience',
    'Downloadable results PDF',
  ];

  const whyPremiumCards = [
    {
      icon: RefreshCw,
      title: 'Unlimited Retakes',
      text: 'Life changes. Retake the quiz whenever your income, spending, or goals shift.',
    },
    {
      icon: LayoutGrid,
      title: 'All 10 Matches',
      text: 'See your full ranked list - not just the top 5 - so you never miss a better card.',
    },
    {
      icon: Bell,
      title: 'Deal Alerts',
      text: 'Get notified by email when a new sign-up bonus drops for cards that match your profile.',
    },
    {
      icon: EyeOff,
      title: 'Ad-Free',
      text: 'A clean, distraction-free experience across the entire site.',
    },
  ];

  const faqs = [
    {
      question: `Can I cancel anytime?`,
      answer: `Yes - you can cancel your Premium subscription at any time. You'll keep access until the end of your billing period.`,
    },
    {
      question: `What happens to my saved cards if I cancel?`,
      answer: `Your saved cards and application tracker history are kept for 30 days after cancellation in case you resubscribe.`,
    },
    {
      question: `Is my payment information secure?`,
      answer: `Yes - all payments are processed securely through Stripe. CardMatch never stores your card details.`,
    },
    {
      question: `What's the difference between monthly and annual billing?`,
      answer: `Monthly billing is $4.99/month. Annual billing is $39.99/year - that's the equivalent of $3.33/month, saving you 33%.`,
    },
    {
      question: `Do I need Premium just to use CardMatch?`,
      answer: `Not at all - the free plan lets you take the quiz once and see your top 5 matches with no account needed. Premium is for users who want to retake the quiz over time and get more from their results.`,
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut'
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Helmet>
        <title>Go Premium - CardMatch</title>
      </Helmet>
      {/* Header */}
      <motion.section
        className="bg-white py-16 lg:py-24"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-[#0F172A] mb-4">
            Get More From CardMatch
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Unlock unlimited quizzes, all 10 matches, and deal alerts - for less than a coffee a month
          </p>

          {/* Billing Toggle */}
          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="inline-flex rounded-full border-2 border-[#0F172A] p-1">
              <button
                onClick={() => setBillingPeriod('monthly')}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                  billingPeriod === 'monthly'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-[#0F172A]'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingPeriod('annual')}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
                  billingPeriod === 'annual'
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-[#0F172A]'
                }`}
              >
                Annual
              </button>
            </div>

            {billingPeriod === 'annual' && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="px-3 py-1 bg-[#10B981] text-white text-sm font-semibold rounded-full"
              >
                Save 33%
              </motion.span>
            )}
          </div>
        </div>
      </motion.section>

      {/* Pricing Cards */}
      <motion.section
        className="py-16 px-6"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-8">
          {/* Premium Card - shown first on mobile */}
          <div className="bg-white border-2 border-[#0F172A] rounded-xl p-8 flex flex-col shadow-lg relative order-1 lg:order-2">
            {/* Most Popular Badge */}
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <span className="px-4 py-1 bg-[#F59E0B] text-[#0F172A] text-sm font-bold rounded-full">
                Most Popular
              </span>
            </div>

            <div className="mb-6 mt-2">
              <h3 className="text-2xl font-bold text-[#0F172A] mb-2">Premium</h3>
              <div>
                <p className="text-4xl font-bold text-[#0F172A]">
                  {billingPeriod === 'monthly'
                    ? `$${monthlyPrice}`
                    : `$${annualMonthlyEquivalent}`
                  }
                  <span className="text-xl text-gray-600">/month</span>
                </p>
                {billingPeriod === 'annual' && (
                  <p className="text-sm text-gray-500 mt-1">
                    billed as ${annualPrice}/year
                  </p>
                )}
              </div>
              <p className="text-gray-600 mt-2">
                Everything you need to find and keep the best card
              </p>
            </div>

            <ul className="space-y-3 mb-8 flex-1">
              {premiumFeatures.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-[#F59E0B] flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{feature}</span>
                </li>
              ))}
            </ul>

            <button
              onClick={handleUpgrade}
              disabled={isPremium}
              className={`w-full py-3 px-6 rounded-lg font-semibold text-lg transition-colors ${
                isPremium
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'bg-[#F59E0B] text-[#0F172A] hover:bg-[#D97706]'
              }`}
            >
              {isPremium ? 'Current Plan' : 'Upgrade to Premium'}
            </button>

            <p className="text-sm text-gray-500 text-center mt-3">Cancel anytime</p>
          </div>

          {/* Free Card */}
          <div className="bg-white border border-gray-300 rounded-xl p-8 flex flex-col order-2 lg:order-1">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-[#0F172A] mb-2">Free</h3>
              <p className="text-4xl font-bold text-[#0F172A]">
                $0<span className="text-xl text-gray-600">/month</span>
              </p>
              <p className="text-gray-500 mt-2">No account needed for the quiz</p>
            </div>

            <ul className="space-y-3 mb-8 flex-1">
              {freeFeatures.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  {feature.included ? (
                    <Check className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  ) : (
                    <X className="w-5 h-5 text-gray-400 flex-shrink-0 mt-0.5" />
                  )}
                  <span className={feature.included ? 'text-gray-700' : 'text-gray-400'}>
                    {feature.text}
                  </span>
                </li>
              ))}
            </ul>

            <button
              disabled={!isPremium}
              className={`w-full py-3 px-6 rounded-lg font-semibold transition-colors ${
                !isPremium
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                  : 'border-2 border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {!isPremium ? 'Current Plan' : 'Downgrade'}
            </button>
          </div>
        </div>
      </motion.section>

      {/* Why Premium Section */}
      <motion.section
        className="py-16 px-6 bg-gray-100"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0F172A] text-center mb-12">
            Why Go Premium?
          </h2>

          <div className="grid md:grid-cols-2 gap-6">
            {whyPremiumCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={index}
                  className="bg-white rounded-lg p-6 shadow"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Icon className="w-10 h-10 text-[#F59E0B] mb-4" />
                  <h3 className="text-xl font-bold text-[#0F172A] mb-2">
                    {card.title}
                  </h3>
                  <p className="text-gray-600">{card.text}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* FAQ Section */}
      <motion.section
        className="py-16 px-6 bg-white"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0F172A] text-center mb-12">
            Common Questions
          </h2>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Disclosure key={index}>
                {({ open }) => (
                  <div className="border border-gray-200 rounded-lg">
                    <Disclosure.Button className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors">
                      <span className="font-semibold text-[#0F172A]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-gray-500 transition-transform ${
                          open ? 'transform rotate-180' : ''
                        }`}
                      />
                    </Disclosure.Button>
                    <Disclosure.Panel className="px-6 pb-4 text-gray-600">
                      {faq.answer}
                    </Disclosure.Panel>
                  </div>
                )}
              </Disclosure>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Bottom CTA Banner */}
      <motion.section
        className="bg-[#0F172A] py-16 px-6"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Ready to find your perfect card?
          </h2>
          <p className="text-gray-300 mb-8 text-lg">
            Join CardMatch Premium and never settle for the wrong card again
          </p>

          <button
            onClick={handleUpgrade}
            disabled={isPremium}
            className={`px-8 py-3 rounded-lg font-semibold text-lg transition-colors ${
              isPremium
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-[#F59E0B] text-[#0F172A] hover:bg-[#D97706]'
            }`}
          >
            {isPremium ? 'Already Premium' : 'Upgrade Now'}
          </button>

          <p className="text-sm text-gray-400 mt-4">Cancel anytime</p>
        </div>
      </motion.section>
    </div>
  );
}
