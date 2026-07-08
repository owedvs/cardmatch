import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Disclosure } from '@headlessui/react';
import {
  ClipboardList,
  Search,
  Trophy,
  ChevronDown,
  Lightbulb,
} from 'lucide-react';

export default function HowItWorks() {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  const steps = [
    {
      number: '01',
      icon: ClipboardList,
      title: 'Tell Us About Yourself',
      description: `Answer 6 quick questions about your credit score, monthly spending, financial goals, and whether you have a big purchase coming up. No account needed.`,
    },
    {
      number: '02',
      icon: Search,
      title: 'We Analyze 20+ Cards',
      description: `Our matching algorithm scores every card in our database against your answers — weighing your goals, spending habits, approval odds, and the real value each card would bring you.`,
    },
    {
      number: '03',
      icon: Trophy,
      title: 'See Your Personalized Matches',
      description: `We show you your top matched cards ranked by fit score, with estimated annual rewards based on your actual spending — not generic averages.`,
    },
  ];

  const algorithmDetails = [
    {
      question: '1. Credit Score Eligibility (Pass/Fail)',
      answer: `First we filter out any cards you are unlikely to be approved for based on your stated credit score range. There is no point recommending a card you cannot get.`,
    },
    {
      question: '2. Goal Alignment (30 points)',
      answer: `We heavily weight cards that match what you told us matters most. If you said cashback is your priority, cashback cards score much higher. If you want 0% APR, cards with strong intro offers rise to the top.`,
    },
    {
      question: '3. Rewards Value (30 points)',
      answer: `We calculate your estimated annual rewards for every card using your actual spending amounts by category — not industry averages. The card that earns you the most real dollars scores highest here.`,
    },
    {
      question: '4. Annual Fee vs Value (20 points)',
      answer: `A high annual fee is not automatically bad — but it needs to be justified by rewards. We calculate the net value of each card so you are never surprised by a fee that wipes out your earnings.`,
    },
    {
      question: '5. Sign Up Bonus Achievability (10 points)',
      answer: `Many sign-up bonuses require spending $3,000-$5,000 in the first 3 months. We check whether your stated monthly spending would realistically hit that threshold and only give full bonus points if you would actually earn it.`,
    },
    {
      question: '6. Upcoming Purchase Bonus (10 points)',
      answer: `If you told us you have a big purchase coming up, cards with 0% intro APR periods score extra points — and we calculate exactly how much interest you would save by using them.`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Helmet>
        <title>How It Works - CardMatch</title>
      </Helmet>
      {/* Header */}
      <motion.section
        className="bg-white py-16 px-4"
        initial="hidden"
        animate="visible"
        variants={containerVariants}
      >
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-[#0F172A] mb-4">
            How CardMatch Works
          </h1>
          <p className="text-lg text-gray-600">
            A transparent look at how we match you to the right credit card
          </p>
        </div>
      </motion.section>

      {/* Simple Overview - 3 Steps */}
      <motion.section
        className="bg-white py-16 px-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={index}
                  className="text-center"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                >
                  <div className="text-6xl font-bold text-[#F59E0B] mb-4">
                    {step.number}
                  </div>
                  <Icon className="w-16 h-16 text-[#0F172A] mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-[#0F172A] mb-3">
                    {step.title}
                  </h3>
                  <p className="text-gray-600">{step.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Detailed Breakdown - Algorithm */}
      <motion.section
        className="bg-gray-100 py-16 px-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0F172A] text-center mb-4">
            Inside the Matching Algorithm
          </h2>
          <p className="text-center text-gray-600 mb-12 text-lg">
            Here is exactly how we score each card for you
          </p>

          <div className="space-y-4">
            {algorithmDetails.map((item, index) => (
              <Disclosure key={index}>
                {({ open }) => (
                  <div className="bg-white border border-gray-200 rounded-lg">
                    <Disclosure.Button className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors">
                      <span className="font-semibold text-[#0F172A]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-gray-500 transition-transform ${
                          open ? 'transform rotate-180' : ''
                        }`}
                      />
                    </Disclosure.Button>
                    <Disclosure.Panel className="px-6 pb-4 text-gray-600">
                      {item.answer}
                    </Disclosure.Panel>
                  </div>
                )}
              </Disclosure>
            ))}
          </div>
        </div>
      </motion.section>

      {/* Honesty Note */}
      <motion.section
        className="bg-white py-16 px-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-3xl mx-auto">
          <div className="bg-gray-100 rounded-lg p-8 flex gap-4">
            <Lightbulb className="w-8 h-8 text-[#F59E0B] flex-shrink-0" />
            <p className="text-gray-700 leading-relaxed">
              One thing we are proud of: our algorithm treats every card
              equally. A card that pays us an affiliate commission gets the same
              score as one that does not. We never adjust rankings based on
              commercial relationships — your best match is always shown first.
            </p>
          </div>
        </div>
      </motion.section>

      {/* Bottom CTA */}
      <motion.section
        className="bg-[#0F172A] py-16 px-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-3">
            See the algorithm in action
          </h2>
          <p className="text-gray-300 mb-6 text-lg">
            Take the 2-minute quiz and see exactly why each card matched you
          </p>
          <button
            onClick={() => navigate('/quiz')}
            className="bg-[#F59E0B] text-[#0F172A] px-8 py-3 rounded-lg font-semibold text-lg hover:bg-[#D97706] transition-colors"
          >
            Take the Quiz
          </button>
        </div>
      </motion.section>
    </div>
  );
}
