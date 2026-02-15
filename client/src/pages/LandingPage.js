import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getDomains } from '../api';
import {
  Brain, Cpu, Target, Shield, Settings, Compass, BarChart2,
  FlaskConical, Megaphone, HeartPulse, TrendingUp,
  GraduationCap, ArrowRight, Sparkles, Users, BookOpen, Zap
} from 'lucide-react';

const domainIcons = {
  'AI Operations': Settings,
  'AI Strategy': Compass,
  'AI Interaction': Megaphone,
  'AI Governance': Shield,
  'AI Infrastructure': Cpu,
  'AI Product Management': Target,
  'AI Ethics & Governance': Shield,
  'Data Science & Analytics': BarChart2,
  'AI Research': FlaskConical,
  'AI Sales & Marketing': Megaphone,
  'AI Healthcare': HeartPulse,
  'AI Finance': TrendingUp,
  'AI Education & Training': GraduationCap,
};

const domainColors = {
  'AI Operations': 'from-orange-500 to-amber-500',
  'AI Strategy': 'from-indigo-500 to-violet-500',
  'AI Interaction': 'from-pink-500 to-rose-500',
  'AI Governance': 'from-emerald-500 to-teal-500',
  'AI Infrastructure': 'from-blue-500 to-cyan-500',
  'AI Product Management': 'from-purple-500 to-pink-500',
  'AI Ethics & Governance': 'from-emerald-500 to-teal-500',
  'Data Science & Analytics': 'from-sky-500 to-blue-500',
  'AI Research': 'from-rose-500 to-pink-500',
  'AI Sales & Marketing': 'from-yellow-500 to-orange-500',
  'AI Healthcare': 'from-red-500 to-rose-500',
  'AI Finance': 'from-green-500 to-emerald-500',
  'AI Education & Training': 'from-teal-500 to-cyan-500',
};

const JOURNEY_STEPS = [
  {
    step: '01',
    title: 'Role Signal Mapping',
    desc: 'Start with role, demand, and transition signals so you know where your energy should go first.',
    icon: Compass,
  },
  {
    step: '02',
    title: 'Deep Readiness Scan',
    desc: 'Run multi-layer assessment (skills, work habits, confidence, and weekly capacity), not just a simple quiz.',
    icon: Brain,
  },
  {
    step: '03',
    title: 'Career Path Qualification',
    desc: 'Get matched into the most realistic trajectory based on your current context and future-fit potential.',
    icon: Target,
  },
  {
    step: '04',
    title: 'Skill Tree + Learning Missions',
    desc: 'Convert goals into practical missions, resources, and portfolio signals that prove growth over time.',
    icon: BookOpen,
  },
  {
    step: '05',
    title: 'Weekly Pulse Tracking',
    desc: 'Track execution rhythm, blockers, and momentum weekly so progress stays visible and measurable.',
    icon: Zap,
  },
  {
    step: '06',
    title: 'Mentor + Community Layer',
    desc: 'Stay accountable with guided reflection, peer benchmarks, and insight loops that keep you moving.',
    icon: Users,
  },
  {
    step: '07',
    title: 'Adaptive Recalibration',
    desc: 'As markets and AI tools change, your roadmap updates so your direction stays relevant.',
    icon: TrendingUp,
  },
];

const UNIQUENESS_PILLARS = [
  {
    title: 'Not a one-time event',
    text: 'Workshops can inspire a day, webinars can inspire a week. CareerAI is built for your day-to-day decisions, so confidence compounds over months.',
    icon: Sparkles,
  },
  {
    title: 'Beyond generic training',
    text: 'Instead of static lessons, you build a living career signal from your weekly actions, evidence, and consistency.',
    icon: Shield,
  },
  {
    title: 'Built for real emotions',
    text: 'When uncertainty rises, the platform anchors you with small wins, clear next moves, and proof that you are progressing.',
    icon: HeartPulse,
  },
  {
    title: 'A memory of your growth',
    text: 'Your journey is remembered and refined over time, giving you a strategic edge that isolated sessions rarely capture.',
    icon: Cpu,
  },
];

export default function LandingPage() {
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDomains()
      .then(res => setDomains(res.data))
      .catch(() => {
        setDomains(Object.keys(domainIcons).map(d => ({ domain: d, count: 0 })));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-blue-400 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-400 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm mb-8">
              <Sparkles className="h-4 w-4 text-yellow-400" />
              <span>AI-Powered Career Discovery</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-6">
              Discover Your Future in the{' '}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-400">
                AI-Driven Job Market
              </span>
            </h1>
            <p className="text-lg sm:text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
              When AI headlines move faster than career confidence, CareerAI helps you translate uncertainty
              into a clear weekly path: assess deeply, execute consistently, and build proof of progress that earns trust.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/roles"
                className="w-full sm:w-auto bg-white text-blue-900 px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                Explore AI Roles
                <ArrowRight className="h-5 w-5" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto bg-white/10 backdrop-blur-sm text-white border border-white/20 px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-white/20 transition-all flex items-center justify-center gap-2"
              >
                Get Started Free
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {[
              { label: 'AI Roles', value: '20+', icon: Brain },
              { label: 'Assessment Signals', value: '36+', icon: Zap },
              { label: 'Project Missions', value: '20+', icon: BookOpen },
              { label: 'Weekly Momentum', value: 'Tracked', icon: Users },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <stat.icon className="h-6 w-6 mx-auto mb-2 text-blue-300" />
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-blue-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Domain Tiles */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Explore AI Career Domains</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse roles across specialized AI domains to find your ideal career path.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {domains.map(({ domain, count }) => {
              const Icon = domainIcons[domain] || Brain;
              const gradient = domainColors[domain] || 'from-gray-500 to-gray-600';
              return (
                <Link
                  key={domain}
                  to={`/roles?domain=${encodeURIComponent(domain)}`}
                  className="group relative overflow-hidden rounded-xl p-6 bg-white border border-gray-200 card-hover"
                >
                  <div className={`inline-flex p-3 rounded-lg bg-gradient-to-br ${gradient} text-white mb-3`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm mb-1">{domain}</h3>
                  <p className="text-xs text-gray-500">{count} role{count !== 1 ? 's' : ''}</p>
                  <ArrowRight className="absolute bottom-4 right-4 h-4 w-4 text-gray-300 group-hover:text-blue-500 transition-colors" />
                </Link>
              );
            })}
          </div>
        )}

        <div className="text-center mt-10">
          <Link
            to="/roles"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
          >
            Browse All Roles
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              A seven-stage progression model designed for daily, weekly, and monthly growth - from role clarity to durable career confidence.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {JOURNEY_STEPS.map(item => (
              <div key={item.step} className="text-center">
                <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl mb-4">
                  <item.icon className="h-7 w-7" />
                </div>
                <div className="text-xs font-bold text-blue-600 mb-2">STEP {item.step}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Emotional + Unique Value */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-8 lg:p-10">
          <div className="max-w-3xl">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why this feels different from the usual career advice cycle</h2>
            <p className="text-gray-700 leading-relaxed">
              Many professionals collect content but still feel unsure when it is time to make real career moves.
              CareerAI is designed to close that gap quietly and consistently - turning reflection into action,
              and action into trusted momentum that grows with you.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {UNIQUENESS_PILLARS.map((pillar) => (
              <div key={pillar.title} className="rounded-2xl border border-blue-100 bg-white p-4">
                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-blue-100 text-blue-700 mb-3">
                  <pillar.icon className="h-5 w-5" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{pillar.title}</h3>
                <p className="text-sm text-gray-600">{pillar.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-2xl border border-cyan-100 bg-cyan-50 p-5">
            <p className="text-sm text-slate-700 leading-relaxed">
              This is where CareerAI becomes uniquely practical: not just information, but an evolving guidance layer
              that learns from your behavior, weekly consistency, and direction shifts - something difficult to replicate
              through one-off workshops, webinars, seminars, or isolated face-to-face sessions.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-10 text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Start small this week. Build career certainty month by month.</h2>
          <p className="text-blue-100 mb-8 max-w-xl mx-auto">
            Join professionals using CareerAI as their continuous career operating layer - for direction, momentum, and long-term confidence.
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-white text-blue-700 px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-50 transition-colors"
          >
            Get Started Free
            <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
