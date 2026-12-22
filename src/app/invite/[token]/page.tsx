'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Heart, Calendar, MapPin, UserCheck, Sparkles, ArrowRight, Loader2 } from 'lucide-react';

interface InvitePreview {
  email: string;
  role: string;
  status: string;
  coupleName: string;
  weddingDate: string;
  city: string;
  inviterName: string;
}

export default function InviteAcceptPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const token = params.token;

  const [invite, setInvite] = useState<InvitePreview | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    fetch(`/api/invites/${token}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Invite not found');
        setInvite(d.invite);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [token]);

  const handleAccept = async () => {
    setAccepting(true);
    setError('');
    try {
      const res = await fetch(`/api/invites/${token}/accept`, { method: 'POST' });
      const data = await res.json();
      if (res.status === 401) {
        router.push(`/register?invite=${token}`);
        return;
      }
      if (!res.ok) {
        setError(data.error || 'Could not accept invite');
        setAccepting(false);
        return;
      }
      router.push('/dashboard');
    } catch {
      setError('Failed to accept invite.');
      setAccepting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-[#E8D8C3] overflow-hidden">
        <div className="bg-gradient-to-r from-[#4A1023] to-[#6B1834] p-8 text-center text-[#FDF8F2]">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#D4AF37] text-[#4A1023] flex items-center justify-center shadow-lg mb-4">
            <Heart className="w-7 h-7 fill-current" />
          </div>
          <h1 className="text-2xl font-extrabold">VivahOps Team Invitation</h1>
          <p className="text-xs text-[#E8C872] mt-1">Collaborate on a Local Wedding Workspace</p>
        </div>

        <div className="p-8">
          {loading && <p className="text-center text-stone-500 py-6">Loading invitation...</p>}

          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-center">
              {error}
            </div>
          )}

          {invite && !loading && (
            <div className="space-y-6">
              <div className="bg-[#FAF6F0] rounded-2xl p-5 border border-[#E8D8C3] text-center">
                <p className="text-xs uppercase tracking-wider text-stone-500 font-semibold">
                  {invite.inviterName} invited you as <span className="text-[#7A1C3A] font-bold">{invite.role}</span>
                </p>
                <h2 className="text-2xl font-extrabold text-[#4A1023] mt-2">{invite.coupleName}</h2>
                <div className="flex items-center justify-center gap-4 text-xs text-stone-600 mt-3">
                  {invite.weddingDate && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {invite.weddingDate}
                    </span>
                  )}
                  {invite.city && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                      {invite.city}
                    </span>
                  )}
                </div>
              </div>

              {invite.status !== 'pending' ? (
                <div className="text-center space-y-3">
                  <p className="text-sm text-stone-600">
                    This invitation is currently <strong>{invite.status}</strong>.
                  </p>
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7A1C3A] text-white font-bold text-sm"
                  >
                    Go to Dashboard
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    onClick={handleAccept}
                    disabled={accepting}
                    className="w-full py-3.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-md disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {accepting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserCheck className="w-4 h-4" />}
                    {accepting ? 'Joining Workspace...' : 'Accept Invite & Open VivahOps'}
                    {!accepting && <ArrowRight className="w-4 h-4" />}
                  </button>

                  <div className="flex items-center justify-center gap-4 text-xs text-stone-500 pt-2">
                    <Link href={`/login?invite=${token}`} className="hover:text-[#7A1C3A] font-semibold">
                      Sign In First
                    </Link>
                    <span>•</span>
                    <Link href={`/register?invite=${token}`} className="hover:text-[#7A1C3A] font-semibold flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Create New Account
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
