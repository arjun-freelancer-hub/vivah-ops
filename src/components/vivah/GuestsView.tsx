'use client';

import React, { useState } from 'react';
import { Plus, Search, Trash2, Edit3, Phone, MapPin, Link2, Check, Users } from 'lucide-react';
import type { GuestRecord } from '@/types/vivah';
import EmptyState from './EmptyState';

interface Props {
  guests: GuestRecord[];
  onCreate: (payload: Omit<GuestRecord, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<GuestRecord>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

const EMPTY_GUEST: Omit<GuestRecord, 'id'> = {
  name: '',
  side: 'Groom',
  headcount: 2,
  phone: '',
  address: '',
  status: 'Pending',
  notes: '',
};

export default function GuestsView({ guests, onCreate, onUpdate, onDelete, showToast }: Props) {
  const [search, setSearch] = useState('');
  const [sideFilter, setSideFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<GuestRecord, 'id'>>(EMPTY_GUEST);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = guests.filter((g) => {
    const matchesSearch =
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.address.toLowerCase().includes(search.toLowerCase()) ||
      g.phone.includes(search);
    const matchesSide = sideFilter === 'All' || g.side === sideFilter;
    const matchesStatus = statusFilter === 'All' || g.status === statusFilter;
    return matchesSearch && matchesSide && matchesStatus;
  });

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_GUEST);
    setModalOpen(true);
  };

  const openEdit = (g: GuestRecord) => {
    setEditingId(g.id);
    setForm({
      name: g.name,
      side: g.side,
      headcount: g.headcount,
      phone: g.phone,
      address: g.address,
      status: g.status,
      notes: g.notes,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      await onUpdate(editingId, form);
    } else {
      await onCreate(form);
    }
    setModalOpen(false);
  };

  const copyRsvpLink = (g: GuestRecord) => {
    if (!g.rsvpCode) return;
    const url = `${window.location.origin}/rsvp/${g.rsvpCode}`;
    navigator.clipboard.writeText(url);
    setCopiedId(g.id);
    showToast(`E-Vite RSVP link copied for ${g.name}`);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#4A1023]">Guests & Digital E-Vites</h2>
          <p className="text-sm text-stone-600">
            Track families, headcount, physical card delivery, and shareable RSVP links.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2 shadow-md"
        >
          <Plus className="w-4 h-4" /> Add Family / Guest
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-[#E8D8C3] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by family name, city, or phone..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E8D8C3] text-sm"
          />
        </div>
        <select
          value={sideFilter}
          onChange={(e) => setSideFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E8D8C3] text-sm bg-white"
        >
          <option value="All">All Sides</option>
          <option value="Groom">Groom</option>
          <option value="Bride">Bride</option>
          <option value="Mutual">Mutual</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E8D8C3] text-sm bg-white"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Card Printed">Card Printed</option>
          <option value="Invited">Invited</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Declined">Declined</option>
        </select>
      </div>

      {/* Guest Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((g) => (
          <div
            key={g.id}
            className="bg-white rounded-2xl p-5 border border-[#E8D8C3] shadow-sm flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-base text-[#4A1023]">{g.name}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-[#FAF6F0] border border-[#E8D8C3] font-semibold text-[#7A1C3A]">
                      {g.side} Side
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-stone-100 font-semibold text-stone-700">
                      {g.headcount} Guests
                    </span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                        g.status === 'Confirmed'
                          ? 'bg-emerald-100 text-emerald-800'
                          : g.status === 'Declined'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {g.status}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEdit(g)}
                    className="p-2 rounded-lg hover:bg-stone-100 text-stone-500"
                    title="Edit"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(g.id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 space-y-1 text-xs text-stone-600">
                {g.phone && (
                  <p className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-[#D4AF37]" /> {g.phone}
                  </p>
                )}
                {g.address && (
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" /> {g.address}
                  </p>
                )}
                {g.notes && <p className="italic text-stone-500 pt-1">{g.notes}</p>}
              </div>
            </div>

            {g.rsvpCode && (
              <div className="pt-3 border-t border-[#F3ECE1] flex items-center justify-between">
                <span className="text-[11px] text-stone-400">E-Vite Code: {g.rsvpCode}</span>
                <button
                  onClick={() => copyRsvpLink(g)}
                  className="text-xs font-bold text-[#7A1C3A] hover:underline flex items-center gap-1"
                >
                  {copiedId === g.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" /> Copied!
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" /> Copy E-Vite RSVP Link
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <EmptyState
          icon={Users}
          title={guests.length === 0 ? 'No guests or families added yet' : 'No matching guests'}
          description={
            guests.length === 0
              ? 'Add families from the Bride, Groom, or Mutual side and generate shareable E-Vite RSVP links.'
              : 'Try adjusting your search or side/status filters.'
          }
          actionLabel={guests.length === 0 ? 'Add First Family / Guest' : undefined}
          onAction={guests.length === 0 ? openAdd : undefined}
        />
      )}

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl border border-[#E8D8C3]"
          >
            <h3 className="text-lg font-extrabold text-[#4A1023]">
              {editingId ? 'Edit Guest / Family' : 'Add Guest / Family'}
            </h3>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Family or Guest Name *"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={form.side}
                onChange={(e) => setForm({ ...form, side: e.target.value as GuestRecord['side'] })}
                className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm bg-white"
              >
                <option value="Groom">Groom</option>
                <option value="Bride">Bride</option>
                <option value="Mutual">Mutual</option>
              </select>
              <input
                type="number"
                min={1}
                value={form.headcount}
                onChange={(e) => setForm({ ...form, headcount: Number(e.target.value) || 1 })}
                placeholder="Headcount"
                className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
              />
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as GuestRecord['status'] })
                }
                className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm bg-white"
              >
                <option value="Pending">Pending</option>
                <option value="Card Printed">Card Printed</option>
                <option value="Invited">Invited</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Declined">Declined</option>
              </select>
            </div>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone / WhatsApp Number"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
            />
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Address / City"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
            />
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Notes (Room needs, pickup, etc.)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-xl text-sm text-stone-600 hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#7A1C3A] text-white font-bold text-sm"
              >
                {editingId ? 'Save Changes' : 'Add Guest'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
