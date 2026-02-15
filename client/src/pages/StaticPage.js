import React from 'react';
import { Link } from 'react-router-dom';
import { Brain, Shield, FileText, ArrowLeft } from 'lucide-react';

const pages = {
  about: {
    title: 'About CareerAI',
    icon: Brain,
    content: (
      <>
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-3">Our Mission</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            CareerAI is an AI-powered career discovery platform designed to help professionals navigate the rapidly evolving 
            AI job market. We provide personalized role recommendations, skill assessments, and learning roadmaps to help 
            you future-proof your career.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Built with insights from the World Economic Forum's Future of Jobs Report, Forbes, Built In, and OpenAI research, 
            our platform covers 20+ emerging AI roles across operations, strategy, governance, infrastructure, healthcare, 
            education, and creative domains.
          </p>
        </section>
        <section className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-3">What We Offer</h2>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { title: 'AI Role Explorer', desc: 'Browse 20+ curated AI roles across 12 career domains with detailed skill requirements and salary data.' },
              { title: 'Skill Assessments', desc: 'Take role-specific quizzes to discover your match percentage and identify skill gaps.' },
              { title: 'Personalized Roadmaps', desc: 'Get AI-generated learning paths with curated courses, certifications, and resources.' },
              { title: 'Community & Insights', desc: 'Connect with peers, access career trend data, and get job vulnerability assessments.' },
            ].map(item => (
              <div key={item.title} className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-1">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-3">Our Team</h2>
          <p className="text-gray-600 leading-relaxed">
            We are a team of AI practitioners, career coaches, and education technologists passionate about making 
            AI career pathways accessible to everyone. Our content is reviewed quarterly to ensure accuracy and relevance.
          </p>
        </section>
      </>
    ),
  },
  privacy: {
    title: 'Privacy Policy',
    icon: Shield,
    content: (
      <>
        <p className="text-sm text-gray-500 mb-6">Last updated: February 2026</p>
        {[
          { heading: '1. Information We Collect', body: 'We collect information you provide directly: display name, email address (optional), quiz responses, and roadmap preferences. We also collect usage data including pages visited, features used, and session duration for analytics purposes.' },
          { heading: '2. How We Use Your Information', body: 'Your data is used to: provide personalized role recommendations and skill gap analysis, generate customized learning roadmaps, track your progress across sessions, improve our platform through aggregated analytics, and send relevant career insights (with your consent).' },
          { heading: '3. Data Storage & Security', body: 'Your data is stored securely in encrypted databases. Guest accounts are automatically purged after 7 days. We use industry-standard security practices including HTTPS encryption, JWT authentication, and regular security audits.' },
          { heading: '4. Data Sharing', body: 'We do not sell your personal data. Aggregated, anonymized analytics may be used for research and platform improvement. We may share data with third-party course providers only when you explicitly click through to their platforms.' },
          { heading: '5. Your Rights', body: 'You can: access, update, or delete your account data at any time, export your quiz results and roadmaps, opt out of analytics tracking, and request complete data deletion by contacting us.' },
          { heading: '6. Cookies', body: 'We use essential cookies for authentication (JWT tokens stored in localStorage). We do not use third-party tracking cookies. Analytics events are processed server-side.' },
          { heading: '7. Contact', body: 'For privacy inquiries, contact us at privacy@careerai.com.' },
        ].map(section => (
          <div key={section.heading} className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">{section.heading}</h2>
            <p className="text-gray-600 leading-relaxed">{section.body}</p>
          </div>
        ))}
      </>
    ),
  },
  terms: {
    title: 'Terms of Service',
    icon: FileText,
    content: (
      <>
        <p className="text-sm text-gray-500 mb-6">Last updated: February 2026</p>
        {[
          { heading: '1. Acceptance of Terms', body: 'By accessing CareerAI, you agree to these Terms of Service. If you do not agree, please do not use the platform.' },
          { heading: '2. Service Description', body: 'CareerAI provides AI career discovery tools including role exploration, skill assessments, learning roadmaps, and community features. Our content is for informational purposes and should not be considered professional career advice.' },
          { heading: '3. User Accounts', body: 'Guest accounts are temporary (7-day expiry) and provide limited functionality. Email accounts offer persistent data storage. You are responsible for maintaining the confidentiality of your account credentials.' },
          { heading: '4. Acceptable Use', body: 'You agree to: use the platform for lawful purposes only, provide accurate information in your profile and assessments, not attempt to reverse-engineer or scrape our platform, and respect other community members in discussions.' },
          { heading: '5. Content & Data', body: 'Role descriptions, salary data, and career insights are sourced from reputable third parties (Glassdoor, LinkedIn, WEF) and are provided as estimates. Actual salaries and job availability may vary by region, experience, and market conditions.' },
          { heading: '6. Intellectual Property', body: 'All platform content, designs, and features are owned by CareerAI. User-generated content in discussions remains the property of the author but grants CareerAI a license to display and distribute it within the platform.' },
          { heading: '7. Limitation of Liability', body: 'CareerAI is provided "as is" without warranties. We are not liable for career decisions made based on platform recommendations. Always conduct your own research and consult with qualified career advisors.' },
          { heading: '8. Changes to Terms', body: 'We may update these terms periodically. Continued use after changes constitutes acceptance of the new terms.' },
          { heading: '9. Contact', body: 'For questions about these terms, contact us at legal@careerai.com.' },
        ].map(section => (
          <div key={section.heading} className="mb-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">{section.heading}</h2>
            <p className="text-gray-600 leading-relaxed">{section.body}</p>
          </div>
        ))}
      </>
    ),
  },
};

export default function StaticPage({ page }) {
  const data = pages[page];
  if (!data) return null;
  const Icon = data.icon;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-blue-600 mb-6">
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </Link>
      <div className="flex items-center gap-3 mb-8">
        <div className="p-2.5 bg-blue-100 rounded-xl">
          <Icon className="h-6 w-6 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">{data.title}</h1>
      </div>
      <div className="prose max-w-none">
        {data.content}
      </div>
    </div>
  );
}
