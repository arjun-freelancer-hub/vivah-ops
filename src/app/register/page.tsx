'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Heart, Lock, Mail, User, Phone, Sparkles, ArrowRight, Eye, EyeOff } from 'lucide-react';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get('invite') || '';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [coupleName, setCoupleName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          coupleName,
          password,
          inviteToken,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed');
        setLoading(false);
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#E8D8C3] overflow-hidden">
        <div className="bg-gradient-to-r from-[#4A1023] to-[#6B1834] p-7 text-center text-[#FDF8F2]">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-gradient-to-br from-[#F3D06B] to-[#B8860B] text-[#4A1023] flex items-center justify-center shadow-lg mb-3">
            <Heart className="w-6 h-6 fill-current" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-wide">Create Your VivahOps Account</h1>
          <p className="text-xs text-[#E8C872] mt-1">
            {inviteToken
              ? 'Register to join the invited wedding workspace'
              : 'Launch your local wedding SaaS command center'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-7 space-y-4">
          {inviteToken && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Your account will automatically join the invited wedding.</span>
            </div>
          )}

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Your Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Arjun Sharma"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8D8C3] focus:outline-none focus:ring-2 focus:ring-[#7A1C3A] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8D8C3] focus:outline-none focus:ring-2 focus:ring-[#7A1C3A] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Phone (Optional)
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98350 00000"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8D8C3] focus:outline-none focus:ring-2 focus:ring-[#7A1C3A] text-sm"
              />
            </div>
          </div>

          {!inviteToken && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                Couple / Wedding Name
              </label>
              <input
                type="text"
                value={coupleName}
                onChange={(e) => setCoupleName(e.target.value)}
                placeholder="e.g. Aarav & Ananya"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E8D8C3] focus:outline-none focus:ring-2 focus:ring-[#7A1C3A] text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
              Password (min 6 chars)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E8D8C3] focus:outline-none focus:ring-2 focus:ring-[#7A1C3A] text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-3 text-stone-400 hover:text-stone-600 transition"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-md disabled:opacity-60"
          >
            {loading ? 'Creating Account...' : 'Create Account & Start'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-center text-sm text-stone-600 pt-1">
            Already have an account?{' '}
            <Link
              href={inviteToken ? `/login?invite=${inviteToken}` : '/login'}
              className="font-bold text-[#7A1C3A] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF6F0]" />}>
      <RegisterForm />
    </Suspense>
  );
}
