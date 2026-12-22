'use client';

import React, { useState } from 'react';
import { Plus, Phone, MapPin, Link2, Check, Users } from 'lucide-react';
import type { GuestRecord } from '@/types/vivah';
import EmptyState from './EmptyState';
import { CardActions, FilterBar, FormModal, PageHeader, SearchField } from './ui';

interface Props {
  guests: GuestRecord[];
  onCreate: (payload: Omit<GuestRecord, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<GuestRecord>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

export const INVITATION_EVENTS = [
  'Engagement',
  'Tilak',
  'Haldi',
  'Mehendi',
  'Sangeet',
  'Shadi',
  'Baraat',
  'Reception',
];

const EMPTY_GUEST: Omit<GuestRecord, 'id'> = {
  name: '',
  side: 'Groom',
  headcount: 2,
  phone: '',
  address: '',
  status: 'Pending',
  events: ['Shadi'],
  notes: '',
};

export default function GuestsView({ guests, onCreate, onUpdate, onDelete, showToast }: Props) {
  const [search, setSearch] = useState('');
  const [sideFilter, setSideFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [eventFilter, setEventFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<GuestRecord, 'id'>>(EMPTY_GUEST);
  const [headcountText, setHeadcountText] = useState('2');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = guests.filter((g) => {
    const matchesSearch =
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.address.toLowerCase().includes(search.toLowerCase()) ||
      g.phone.includes(search);
    const matchesSide = sideFilter === 'All' || g.side === sideFilter;
    const matchesStatus = statusFilter === 'All' || g.status === statusFilter;
    const guestEvents = g.events && g.events.length > 0 ? g.events : ['Shadi'];
    const matchesEvent = eventFilter === 'All' || guestEvents.includes(eventFilter);
    return matchesSearch && matchesSide && matchesStatus && matchesEvent;
  });

  const filteredHeadcount = filtered.reduce((acc, g) => acc + (Number(g.headcount) || 0), 0);

  const openAdd = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_GUEST,
      events: eventFilter !== 'All' ? [eventFilter] : ['Shadi'],
    });
    setHeadcountText('2');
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
      events: g.events && g.events.length > 0 ? g.events : ['Shadi'],
      notes: g.notes,
    });
    setHeadcountText(String(g.headcount || 1));
    setModalOpen(true);
  };

  const toggleEvent = (ev: string) => {
    const current = form.events || [];
    const next = current.includes(ev) ? current.filter((x) => x !== ev) : [...current, ev];
    setForm({ ...form, events: next });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const parsedHeadcount = Math.max(1, Number(headcountText) || 1);
    const payload = {
      ...form,
      headcount: parsedHeadcount,
      events: form.events && form.events.length > 0 ? form.events : ['Shadi'],
    };
    if (editingId) {
      await onUpdate(editingId, payload);
    } else {
      await onCreate(payload);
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
      <PageHeader
        title="Guests & Ceremony Invites"
        subtitle="Manage invitation lists by ceremony (Engagement, Tilak, Haldi, Shadi, Reception) and share RSVP links."
        actions={
          <button
            onClick={openAdd}
            className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2 shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Family / Guest
          </button>
        }
      />

      {/* Ceremony / Event Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {['All', ...INVITATION_EVENTS].map((ev) => {
          const count =
            ev === 'All'
              ? guests.length
              : guests.filter((g) => (g.events?.length ? g.events : ['Shadi']).includes(ev)).length;
          const active = eventFilter === ev;
          return (
            <button
              key={ev}
              type="button"
              onClick={() => setEventFilter(ev)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                active
                  ? 'bg-[#7A1C3A] text-white border-[#7A1C3A] shadow-xs'
                  : 'bg-white text-stone-700 border-[#E8D8C3] hover:bg-[#FAF6F0]'
              }`}
            >
              {ev === 'All' ? 'All Ceremonies' : ev}{' '}
              <span className={active ? 'text-[#F3D06B]' : 'text-stone-400'}>({count})</span>
            </button>
          );
        })}
      </div>

      <FilterBar>
        <SearchField
          value={search}
          onChange={setSearch}
          placeholder="Search by family name, city, or phone..."
        />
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
        <div className="px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] text-xs font-bold text-[#4A1023] flex items-center">
          {filtered.length} {filtered.length === 1 ? 'Family' : 'Families'} • {filteredHeadcount}{' '}
          Plates/Guests
        </div>
      </FilterBar>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((g) => {
          const guestEvents = g.events && g.events.length > 0 ? g.events : ['Shadi'];
          return (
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

                  <CardActions onEdit={() => openEdit(g)} onDelete={() => onDelete(g.id)} />
                </div>

                {/* Invited Ceremonies */}
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {guestEvents.map((ev) => (
                    <span
                      key={ev}
                      className="text-[11px] px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 font-semibold"
                    >
                      {ev}
                    </span>
                  ))}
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
                    className="text-xs font-bold text-[#7A1C3A] hover:underline flex items-center gap-1 cursor-pointer"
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
          );
        })}
      </div>

      {filtered.length === 0 && (
        <EmptyState
          icon={Users}
          title={
            guests.length === 0
              ? 'No guests or families added yet'
              : `No guests for ${eventFilter === 'All' ? 'these filters' : eventFilter}`
          }
          description={
            guests.length === 0
              ? 'Add families from the Bride, Groom, or Mutual side and choose which ceremonies they are invited to.'
              : 'Add a family to this ceremony list or switch ceremony tabs above.'
          }
          actionLabel="Add Family / Guest"
          onAction={openAdd}
        />
      )}

      <FormModal
        open={modalOpen}
        title={editingId ? 'Edit Guest / Family' : 'Add Guest / Family'}
        submitLabel={editingId ? 'Save Changes' : 'Add Guest'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      >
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
            required
            min={1}
            value={headcountText}
            onChange={(e) => setHeadcountText(e.target.value)}
            placeholder="Guests *"
            className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value as GuestRecord['status'] })}
            className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm bg-white"
          >
            <option value="Pending">Pending</option>
            <option value="Card Printed">Card Printed</option>
            <option value="Invited">Invited</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Declined">Declined</option>
          </select>
        </div>

        {/* Ceremony / Event Invitation Picker */}
        <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4A1023]">
              Invited Ceremonies
            </span>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  events:
                    (form.events?.length || 0) === INVITATION_EVENTS.length
                      ? ['Shadi']
                      : [...INVITATION_EVENTS],
                })
              }
              className="text-[11px] font-bold text-[#7A1C3A] hover:underline cursor-pointer"
            >
              {(form.events?.length || 0) === INVITATION_EVENTS.length
                ? 'Only Shadi'
                : 'Select All'}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {INVITATION_EVENTS.map((ev) => {
              const selected = (form.events || []).includes(ev);
              return (
                <button
                  type="button"
                  key={ev}
                  onClick={() => toggleEvent(ev)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border transition cursor-pointer ${
                    selected
                      ? 'bg-[#7A1C3A] text-white border-[#7A1C3A]'
                      : 'bg-white text-stone-600 border-[#E8D8C3]'
                  }`}
                >
                  {ev}
                </button>
              );
            })}
          </div>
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
      </FormModal>
    </div>
  );
}
