'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Heart, Calendar, MapPin, CheckCircle2, Users, Sparkles, Loader2 } from 'lucide-react';

interface RsvpData {
  guest: {
    name: string;
    side: string;
    headcount: number;
    status: string;
    events?: string[];
    notes: string;
  };
  wedding: {
    coupleName: string;
    weddingDate: string;
    city: string;
  };
}

export default function GuestRsvpPage() {
  const params = useParams<{ code: string }>();
  const code = params.code;

  const [data, setData] = useState<RsvpData | null>(null);
  const [headcount, setHeadcount] = useState('1');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<'Confirmed' | 'Declined'>('Confirmed');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch(`/api/rsvp/${code}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || 'Invitation not found');
        setData(d);
        setHeadcount(String(d.guest.headcount || 1));
        setNotes(d.guest.notes || '');
        setStatus(d.guest.status === 'Declined' ? 'Declined' : 'Confirmed');
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [code]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await fetch(`/api/rsvp/${code}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          headcount: Math.max(1, Math.min(25, Number(headcount) || 1)),
          notes,
        }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed to submit RSVP');
      setSavedMsg('Thank you! Your RSVP has been updated for the host family.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error saving RSVP');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border-2 border-[#D4AF37]/40 overflow-hidden">
        <div className="bg-gradient-to-br from-[#4A1023] via-[#5C162E] to-[#3B0C1B] p-8 text-center text-[#FDF8F2]">
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-[#F3D06B] font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Shubh Vivah Digital E-Vite
          </div>
          <div className="w-12 h-12 mx-auto rounded-full bg-[#D4AF37] text-[#4A1023] flex items-center justify-center mb-3 shadow">
            <Heart className="w-6 h-6 fill-current" />
          </div>
          <h1 className="text-3xl font-extrabold">{data?.wedding.coupleName || 'Wedding Invitation'}</h1>
          {data && (
            <div className="flex items-center justify-center gap-4 text-xs text-[#E8D8C3] mt-3">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                {data.wedding.weddingDate}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                {data.wedding.city}
              </span>
            </div>
          )}
        </div>

        <div className="p-8">
          {loading && <p className="text-center text-stone-500">Loading your invitation...</p>}
          {error && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-center">
              {error}
            </div>
          )}

          {data && !loading && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="text-center">
                <p className="text-xs uppercase tracking-wider text-stone-500 font-semibold">Warmly Invited</p>
                <h2 className="text-xl font-bold text-[#4A1023] mt-1">{data.guest.name}</h2>
                {data.guest.events && data.guest.events.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3">
                    {data.guest.events.map((ev) => (
                      <span
                        key={ev}
                        className="text-xs px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#D4AF37]/50 text-[#7A1C3A] font-bold"
                      >
                        {ev}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {savedMsg && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>{savedMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                  Will you grace the occasion?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(['Confirmed', 'Declined'] as const).map((opt) => (
                    <button
                      type="button"
                      key={opt}
                      onClick={() => setStatus(opt)}
                      className={`py-3 rounded-xl text-sm font-bold border transition ${
                        status === opt
                          ? opt === 'Confirmed'
                            ? 'bg-[#7A1C3A] text-white border-[#7A1C3A]'
                            : 'bg-stone-800 text-white border-stone-800'
                          : 'bg-white text-stone-700 border-[#E8D8C3] hover:bg-[#FAF6F0]'
                      }`}
                    >
                      {opt === 'Confirmed' ? 'Joyfully Attending' : 'Regretfully Unable'}
                    </button>
                  ))}
                </div>
              </div>

              {status === 'Confirmed' && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                    Number of Guests Attending
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                    <input
                      type="number"
                      required
                      min={1}
                      max={25}
                      value={headcount}
                      onChange={(e) => setHeadcount(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E8D8C3] focus:outline-none focus:ring-2 focus:ring-[#7A1C3A] text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Arrival / Room / Dietary Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share flight/train timing or hotel room needs..."
                  className="w-full px-4 py-2.5 rounded-xl border border-[#E8D8C3] focus:outline-none focus:ring-2 focus:ring-[#7A1C3A] text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C59B27] text-[#3B0D1C] font-extrabold text-sm shadow-md hover:brightness-105 transition flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {saving ? 'Sending RSVP...' : 'Confirm RSVP'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
