'use client';

import React, { useState } from 'react';
import { X, UserPlus, Copy, Check, Trash2, Shield, Loader2 } from 'lucide-react';
import type { InviteRecord, MemberRecord, MemberRole } from '@/types/vivah';

interface Props {
  open: boolean;
  onClose: () => void;
  weddingId: string;
  currentRole: MemberRole;
  members: MemberRecord[];
  invites: InviteRecord[];
  onRefresh: () => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export default function TeamInvitesModal({
  open,
  onClose,
  weddingId,
  currentRole,
  members,
  invites,
  onRefresh,
  showToast,
}: Props) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'planner' | 'family' | 'viewer'>('family');
  const [sending, setSending] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState<string | null>(null);

  if (!open) return null;

  const canInvite = currentRole === 'owner' || currentRole === 'planner';

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    try {
      const res = await fetch(`/api/weddings/${weddingId}/invites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to create invite', 'error');
      } else {
        setEmail('');
        showToast('Invite link created! Copy & share via WhatsApp or Email.');
        await onRefresh();
      }
    } finally {
      setSending(false);
    }
  };

  const copyLink = (token: string) => {
    const url = `${window.location.origin}/invite/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedToken(token);
    showToast('Invite link copied!');
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const revokeInvite = async (inviteId: string) => {
    if (revokingId) return;
    setRevokingId(inviteId);
    try {
      await fetch(`/api/weddings/${weddingId}/invites?inviteId=${inviteId}`, { method: 'DELETE' });
      showToast('Invite revoked');
      await onRefresh();
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-[#E8D8C3] space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-extrabold text-[#4A1023] flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#7A1C3A]" />
              Family & Planner Invites
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Invite family members or local coordinators to collaborate on this Vivah.
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-stone-100 text-stone-500">
            <X className="w-5 h-5" />
          </button>
        </div>

        {canInvite && (
          <form
            onSubmit={handleInvite}
            className="bg-[#FAF6F0] rounded-2xl p-4 border border-[#E8D8C3] flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Family / Planner email address..."
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] bg-white text-sm"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'planner' | 'family' | 'viewer')}
              className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] bg-white text-sm"
            >
              <option value="family">Family (Edit)</option>
              <option value="planner">Planner (Admin)</option>
              <option value="viewer">Viewer (Read-only)</option>
            </select>
            <button
              type="submit"
              disabled={sending}
              className="px-5 py-2.5 rounded-xl bg-[#7A1C3A] text-white font-bold text-sm hover:bg-[#5C162E] transition inline-flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {sending && <Loader2 className="w-4 h-4 animate-spin" />}
              {sending ? 'Creating...' : 'Create Invite'}
            </button>
          </form>
        )}

        {/* Active Members */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
            Workspace Members ({members.length})
          </h4>
          <div className="space-y-2">
            {members.map((m) => (
              <div
                key={m.userId}
                className="flex items-center justify-between p-3 rounded-xl border border-[#E8D8C3]"
              >
                <div>
                  <p className="font-bold text-sm text-[#2D1E1E]">{m.name}</p>
                  <p className="text-xs text-stone-500">{m.email}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-[#FAF6F0] border border-[#E8D8C3] text-[#7A1C3A] uppercase">
                  <Shield className="w-3 h-3" /> {m.role}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Invites */}
        {invites.length > 0 && (
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">
              Pending Invites ({invites.length})
            </h4>
            <div className="space-y-2">
              {invites.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-amber-50/60 border border-amber-200"
                >
                  <div>
                    <p className="font-semibold text-sm text-[#2D1E1E]">{inv.email}</p>
                    <p className="text-xs text-stone-500">Role: {inv.role}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyLink(inv.token)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#E8D8C3] text-xs font-bold text-[#7A1C3A] flex items-center gap-1"
                    >
                      {copiedToken === inv.token ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy Link
                        </>
                      )}
                    </button>
                    {currentRole === 'owner' && (
                      <button
                        onClick={() => revokeInvite(inv.id)}
                        disabled={revokingId === inv.id}
                        className="p-1.5 rounded-lg hover:bg-red-100 text-red-600 disabled:opacity-50 cursor-pointer"
                        title="Revoke invite"
                      >
                        {revokingId === inv.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
