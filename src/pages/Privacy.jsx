import { Helmet } from 'react-helmet-async';

export default function Privacy() {
  const sections = [
    {
      title: 'Introduction',
      content: `CardMatch is committed to protecting your privacy. This policy explains what information we collect, how we use it, and your rights regarding your data.`,
    },
    {
      title: 'Information We Collect',
      content: `Information you provide: name, email, password when creating an account. Quiz answers: stored locally on your device for free users, in our database for account holders. Payment information: processed by Stripe. CardMatch never stores your card details. Usage data: pages visited, time on site, browser type via Google Analytics.`,
    },
    {
      title: 'How We Use Your Information',
      content: `To provide and improve the CardMatch service. To personalize your card recommendations. To process Premium subscription payments via Stripe. To send deal alert emails to Premium users who have opted in. To analyze site usage via Google Analytics.`,
    },
    {
      title: 'How We Share Your Information',
      content: `We do not sell your personal data to third parties. Data is shared only with: Stripe for payment processing, Supabase for database hosting, and Google Analytics for usage analytics. Clicking Apply Now takes you to third party sites governed by their own privacy policies.`,
    },
    {
      title: 'Cookies',
      content: `We use essential cookies for site functionality and analytics cookies via Google Analytics. We do not use advertising cookies or tracking pixels. You may opt out of analytics cookies at any time.`,
    },
    {
      title: 'Data Retention',
      content: `Account data is retained while your account is active. Deleted accounts have their data removed within 30 days. Cancelled Premium subscribers retain saved cards and tracker data for 30 days.`,
    },
    {
      title: 'Your Rights',
      content: `You have the right to access, correct, or delete your personal data at any time. To submit a data request contact us at privacy@cardmatch.com`,
    },
    {
      title: `Children's Privacy`,
      content: `CardMatch is not directed at users under 18 years of age. We do not knowingly collect data from minors.`,
    },
    {
      title: 'Changes to This Policy',
      content: `We may update this Privacy Policy from time to time. Account holders will be notified of material changes via email. Continued use of the site constitutes acceptance of the updated policy.`,
    },
    {
      title: 'Contact Us',
      content: `For privacy related questions contact us at privacy@cardmatch.com`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-4">
      <Helmet>
        <title>Privacy Policy - CardMatch</title>
      </Helmet>
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-sm p-8 lg:p-12">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-[#0F172A] mb-2">
            Privacy Policy
          </h1>
          <p className="text-gray-500">Last updated: June 1, 2026</p>
        </header>

        {/* Sections */}
        <div className="space-y-8">
          {sections.map((section, index) => (
            <div key={index}>
              <h2 className="text-2xl font-bold text-[#0F172A] mb-3">
                {section.title}
              </h2>
              <p className="text-gray-700 leading-relaxed">{section.content}</p>
              {index < sections.length - 1 && (
                <div className="border-b border-gray-200 mt-8"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
