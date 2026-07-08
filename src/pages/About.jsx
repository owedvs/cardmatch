import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Target, Lock, Scale } from 'lucide-react';

export default function About() {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  const values = [
    {
      icon: Target,
      title: 'Honest Recommendations',
      description: `We show you the real downsides of every card, not just the perks. If a card isn't right for you, we'll tell you.`,
    },
    {
      icon: Lock,
      title: 'Your Privacy First',
      description: `We never sell your data or share it with card issuers. Your quiz answers stay on your device unless you create an account.`,
    },
    {
      icon: Scale,
      title: 'Ranked by Fit, Not Fees',
      description: `Our matching algorithm ranks cards by how well they fit your life — not by which ones pay us the most in commissions.`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <Helmet>
        <title>About - CardMatch</title>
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
            About CardMatch
          </h1>
          <p className="text-lg text-gray-600">
            Built for real people, not credit card companies
          </p>
        </div>
      </motion.section>

      {/* The Story */}
      <motion.section
        className="py-16 px-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-3xl mx-auto space-y-6 text-gray-700 leading-relaxed">
          <p className="text-lg">
            Most credit card comparison sites look helpful on the surface — but
            they're actually just affiliate link farms. They rank cards by who
            pays them the most, not what's best for you. We built CardMatch to
            fix that.
          </p>

          <p className="text-lg">
            We wanted a tool that actually listens. One that asks about your
            real life — what you spend on groceries, whether you carry a
            balance, what your goals are — and then gives you an honest answer.
            No jargon, no overwhelming tables, just your best matches explained
            in plain English.
          </p>

          <p className="text-lg">
            CardMatch is for anyone who's ever felt overwhelmed by credit card
            options. First-timers who don't know where to start. People looking
            to upgrade to something better. Anyone planning a big purchase and
            wanting the smartest way to pay for it. If you've ever Googled "best
            credit card" and felt more confused afterward — this is for you.
          </p>
        </div>
      </motion.section>

      {/* Our Values */}
      <motion.section
        className="bg-gray-100 py-16 px-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0F172A] text-center mb-12">
            What We Stand For
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.div
                  key={index}
                  className="bg-white rounded-lg p-8 text-center"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Icon className="w-12 h-12 text-[#F59E0B] mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-[#0F172A] mb-3">
                    {value.title}
                  </h3>
                  <p className="text-gray-600">{value.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* How We Make Money */}
      <motion.section
        className="bg-white py-16 px-4"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={containerVariants}
      >
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-[#0F172A] mb-6 text-center">
            How We Make Money
          </h2>
          <p className="text-lg text-gray-700 leading-relaxed">
            CardMatch makes money through display advertising and Premium
            subscriptions. We may also earn a small commission if you apply for
            a card through one of our links — this is standard practice in the
            industry. Importantly, these commissions never influence how we rank
            or recommend cards. Our algorithm treats every card equally
            regardless of whether we earn anything from it. Your best match is
            always shown first.
          </p>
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
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to find your card?
          </h2>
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
