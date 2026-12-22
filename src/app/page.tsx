import Link from 'next/link';
import {
  Heart,
  Users,
  ShoppingBag,
  ClipboardCheck,
  Wallet,
  Gift,
  Sparkles,
  ShieldCheck,
  UserPlus,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

export default function LandingPage() {
  const features = [
    {
      icon: Users,
      title: 'Guests & Digital E-Vites',
      desc: 'Manage Bride, Groom & Mutual families, headcounts, physical card delivery, and shareable RSVP links.',
    },
    {
      icon: ShoppingBag,
      title: 'Bazaar & Trousseau Tracker',
      desc: 'Track Banarasi sarees, pooja samagri, dry fruit hampers, local market sources, and assigned buyers.',
    },
    {
      icon: ClipboardCheck,
      title: 'Ceremony Duty Roster',
      desc: 'Assign Haldi, Mehendi, Sangeet, Baraat & Reception tasks to cousins, uncles, and planners with deadlines.',
    },
    {
      icon: Wallet,
      title: 'Vendor Ledger & Budget (₹)',
      desc: 'Track total budget, committed vendor quotes, advance payments, and remaining dues in INR.',
    },
    {
      icon: Gift,
      title: 'Gifts, Shagun & Milni',
      desc: 'Organize VIP elder gifts, Samdhi Ji milni items, bidai neg, and outstation mithai boxes.',
    },
    {
      icon: UserPlus,
      title: 'Family & Planner Invites',
      desc: 'Invite family members and local wedding planners with role-based access to collaborate live.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2D1E1E]">
      {/* Top Navbar */}
      <header className="bg-[#4A1023] text-[#FDF8F2] border-b border-[#D4AF37]/30 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F3D06B] to-[#B8860B] text-[#4A1023] flex items-center justify-center shadow">
              <Heart className="w-5 h-5 fill-current" />
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-wide text-white">VivahOps</span>
              <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#F3D06B] border border-[#D4AF37]/30 font-semibold">
                SaaS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#F3E6D8] hover:bg-white/10 transition"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 rounded-xl text-sm font-bold bg-gradient-to-r from-[#D4AF37] to-[#C59B27] text-[#3B0D1C] hover:brightness-105 transition shadow"
            >
              Start Free Vivah
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#4A1023] via-[#5C162E] to-[#3B0C1B] text-[#FDF8F2] py-20 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-[#D4AF37]/40 text-[#F3D06B] text-xs font-semibold uppercase tracking-wider mb-6">
            <Sparkles className="w-4 h-4" />
            Built for Local Indian Weddings & Family Planners
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
            One Royal Command Center for Every{' '}
            <span className="text-[#F3D06B]">Local Vivah</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-[#E8D8C3] max-w-3xl mx-auto leading-relaxed">
            Replace scattered WhatsApp groups and Excel sheets. Manage guests, digital E-vites,
            bazaar shopping, ceremony duty rosters, vendor payments, and shagun — all backed by
            MongoDB with real-time family & planner invites.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-[#F3D06B] to-[#D4AF37] text-[#3B0D1C] font-extrabold text-base shadow-xl hover:brightness-105 transition"
            >
              Create Your Wedding Workspace
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white/10 border border-white/20 text-white font-semibold text-base hover:bg-white/15 transition"
            >
              Sign In to Existing Vivah
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-[#E8D8C3]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" /> Multi-Wedding Workspaces
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" /> Role-Based Family Invites
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" /> Shareable Guest RSVP Links
            </span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-[#4A1023]">
            Everything Needed to Run a Seamless Vivah
          </h2>
          <p className="mt-2 text-stone-600">
            Designed for families, local wedding coordinators, and multi-day Indian celebrations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="bg-white rounded-2xl p-6 border border-[#E8D8C3] shadow-sm hover:shadow-md transition"
              >
                <div className="w-12 h-12 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] text-[#7A1C3A] flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-[#4A1023] mb-2">{f.title}</h3>
                <p className="text-sm text-stone-600 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* SaaS Security & Multi-tenant footer */}
      <footer className="bg-[#3B0C1B] text-[#E8D8C3] py-10 px-4 border-t border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm">
            <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
            <span>VivahOps SaaS — Powered by Next.js API & MongoDB</span>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/login" className="hover:text-white transition">
              Login
            </Link>
            <Link href="/register" className="hover:text-white transition">
              Register
            </Link>
            <Link href="/dashboard" className="hover:text-white transition">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
