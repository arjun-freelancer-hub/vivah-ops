'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Heart,
  Calendar,
  MapPin,
  Wallet,
  UserPlus,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { formatINR } from '@/lib/formatters';

export default function SetupWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [coupleName, setCoupleName] = useState('');
  const [weddingDate, setWeddingDate] = useState('2027-02-18');
  const [city, setCity] = useState('');
  const [totalBudgetText, setTotalBudgetText] = useState('2500000');
  const totalBudget = Math.max(0, Number(totalBudgetText) || 0);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'family' | 'planner' | 'viewer'>('family');
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => {
        if (res.status === 401) {
          router.push('/login');
        }
      })
      .finally(() => setCheckingAuth(false));
  }, [router]);

  const handleFinish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!coupleName.trim()) {
      setStep(1);
      setError('Please enter the couple or wedding name.');
      return;
    }

    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/weddings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coupleName: coupleName.trim(),
          weddingDate,
          city: city.trim() || 'Local Venue',
          totalBudget: Number(totalBudget) || 0,
          withSampleData: false,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create workspace');
        setLoading(false);
        return;
      }

      if (inviteEmail.trim() && inviteEmail.includes('@')) {
        await fetch(`/api/weddings/${data.wedding.id}/invites`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: inviteEmail.trim(),
            role: inviteRole,
          }),
        });
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center text-[#5C162E] font-bold">
        Preparing Vivah Setup...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-4">
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-xl border border-[#E8D8C3] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#4A1023] to-[#6B1834] p-7 text-[#FDF8F2]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#F3D06B] to-[#B8860B] text-[#4A1023] flex items-center justify-center shadow">
                <Heart className="w-5 h-5 fill-current" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold">Set Up Your Vivah Workspace</h1>
                <p className="text-xs text-[#E8C872]">
                  Step {step} of 3 • Clean workspace (no demo data)
                </p>
              </div>
            </div>
            <Sparkles className="w-5 h-5 text-[#F3D06B]" />
          </div>

          {/* Stepper Bar */}
          <div className="grid grid-cols-3 gap-2 mt-5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all ${
                  s <= step ? 'bg-[#F3D06B]' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
        </div>

        <form onSubmit={handleFinish} className="p-7 space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#4A1023]">1. Couple & Wedding Date</h2>
                <p className="text-xs text-stone-500">
                  Enter the couple name, wedding date, and city.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Couple / Celebration Name *
                </label>
                <input
                  type="text"
                  required
                  value={coupleName}
                  onChange={(e) => setCoupleName(e.target.value)}
                  placeholder="e.g. Arjun & Poonam"
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8D8C3] focus:outline-none focus:ring-2 focus:ring-[#7A1C3A] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                    Wedding Date
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                    <input
                      type="date"
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                    City / Venue
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Patna, Bihar"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!coupleName.trim()) {
                      setError('Please enter the couple name to continue.');
                      return;
                    }
                    setError('');
                    setStep(2);
                  }}
                  className="px-6 py-3 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2"
                >
                  Next: Budget <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#4A1023]">2. Target Wedding Budget</h2>
                <p className="text-xs text-stone-500">
                  Set your overall budget in ₹ INR (you can change this anytime).
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Total Budget (₹)
                </label>
                <div className="relative">
                  <Wallet className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                  <input
                    type="number"
                    min={0}
                    value={totalBudgetText}
                    onChange={(e) => setTotalBudgetText(e.target.value)}
                    placeholder="2500000"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8D8C3] text-sm font-bold text-[#4A1023]"
                  />
                </div>
                <p className="text-xs text-stone-500 mt-1.5">
                  Formatted: <strong className="text-[#7A1C3A]">{formatINR(totalBudget)}</strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {[1000000, 1500000, 2500000, 5000000].map((preset) => (
                  <button
                    type="button"
                    key={preset}
                    onClick={() => setTotalBudgetText(String(preset))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                      totalBudget === preset
                        ? 'bg-[#7A1C3A] text-white border-[#7A1C3A]'
                        : 'bg-[#FAF6F0] text-[#4A1023] border-[#E8D8C3]'
                    }`}
                  >
                    {formatINR(preset)}
                  </button>
                ))}
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 rounded-xl text-sm text-stone-600 hover:bg-stone-100 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2"
                >
                  Next: Family Invite <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#4A1023]">
                  3. Invite Family or Planner (Optional)
                </h2>
                <p className="text-xs text-stone-500">
                  Optionally send an invite right now, or skip and invite from the dashboard later.
                </p>
              </div>

              <div className="bg-[#FAF6F0] rounded-2xl p-4 border border-[#E8D8C3] space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#7A1C3A]">
                  <UserPlus className="w-4 h-4" /> First Collaborator (Optional)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="family@example.com"
                    className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] bg-white text-sm"
                  />
                  <select
                    value={inviteRole}
                    onChange={(e) =>
                      setInviteRole(e.target.value as 'family' | 'planner' | 'viewer')
                    }
                    className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] bg-white text-sm"
                  >
                    <option value="family">Family</option>
                    <option value="planner">Planner</option>
                    <option value="viewer">Viewer</option>
                  </select>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Ready to launch: {coupleName}</p>
                  <p className="mt-0.5">
                    {weddingDate} • {city || 'Local Venue'} • Budget {formatINR(totalBudget)} • Starts
                    with 0 demo records.
                  </p>
                </div>
              </div>

              <div className="flex justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-4 py-2.5 rounded-xl text-sm text-stone-600 hover:bg-stone-100 flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C59B27] text-[#3B0D1C] font-extrabold text-sm flex items-center gap-2 shadow-md hover:brightness-105 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {loading ? 'Creating Workspace...' : 'Create Clean Vivah Workspace'}
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
