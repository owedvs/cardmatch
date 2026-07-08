import { Helmet } from 'react-helmet-async';

export default function Terms() {
  const sections = [
    {
      title: 'Acceptance of Terms',
      content: `By accessing or using CardMatch you agree to be bound by these Terms of Service. If you do not agree, please do not use the service.`,
    },
    {
      title: 'Description of Service',
      content: `CardMatch provides a personalized credit card recommendation tool, blog content, and related financial information for US residents. CardMatch is not a financial advisor and does not provide regulated financial advice. Always verify card terms directly with the issuer before applying.`,
    },
    {
      title: 'User Accounts',
      content: `You must provide accurate information when creating an account. You are responsible for maintaining the security of your credentials. You must be 18 or older to create an account. CardMatch reserves the right to suspend accounts that violate these terms.`,
    },
    {
      title: 'Premium Subscription',
      content: `Premium subscriptions are billed monthly at $4.99 or annually at $39.99 via Stripe. Subscriptions renew automatically unless cancelled. You may cancel at any time and will retain access until the end of your billing period. No refunds are provided for partial billing periods.`,
    },
    {
      title: 'Intellectual Property',
      content: `All content, design, and code on CardMatch is owned by CardMatch. Users may not copy or redistribute site content without permission. Blog articles may be quoted with attribution and a link to the original.`,
    },
    {
      title: 'Third Party Links',
      content: `CardMatch contains affiliate links to credit card application pages. These are third party sites with their own terms and privacy policies. CardMatch may earn a commission when you apply through these links. This never influences our card rankings.`,
    },
    {
      title: 'Disclaimer of Warranties',
      content: `CardMatch provides information for educational purposes only. Card recommendations are based on user-provided information and may not reflect actual approval odds. Always verify card terms directly with the issuer before applying.`,
    },
    {
      title: 'Limitation of Liability',
      content: `CardMatch shall not be liable for any indirect or consequential damages arising from use of the service, including denied credit applications or financial decisions made based on CardMatch recommendations.`,
    },
    {
      title: 'Changes to Terms',
      content: `CardMatch may update these Terms at any time. Continued use of the service after changes constitutes acceptance of the updated Terms.`,
    },
    {
      title: 'Governing Law',
      content: `These Terms are governed by the laws of the United States.`,
    },
    {
      title: 'Contact Us',
      content: `For legal inquiries contact us at legal@cardmatch.com`,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-4">
      <Helmet>
        <title>Terms of Service - CardMatch</title>
      </Helmet>
      <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-sm p-8 lg:p-12">
        {/* Header */}
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-[#0F172A] mb-2">
            Terms of Service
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
