'use client';

import React, { useState } from 'react';
import { Plus, Gift } from 'lucide-react';
import type { GiftRecord } from '@/types/vivah';
import EmptyState from './EmptyState';
import { CardActions, FormModal, PageHeader } from './ui';

interface Props {
  gifts: GiftRecord[];
  onCreate: (payload: Omit<GiftRecord, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<GiftRecord>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const EMPTY_GIFT: Omit<GiftRecord, 'id'> = {
  recipient: '',
  relation: 'Guests',
  giftItem: '',
  occasion: 'Reception',
  status: 'Pending',
};

export default function GiftsView({ gifts, onCreate, onUpdate, onDelete }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_GIFT);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_GIFT);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.recipient.trim() || !form.giftItem.trim()) return;
    if (editingId) {
      await onUpdate(editingId, form);
    } else {
      await onCreate(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gifts & Shagun"
        subtitle="Track Tilak, Milni, Bidai neg, and outstation mithai gift boxes."
        actions={
          <button
            onClick={openAdd}
            className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2 shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Gift / Shagun
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {gifts.map((gf) => (
          <div key={gf.id} className="bg-white rounded-2xl p-5 border border-[#E8D8C3] shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] text-[#7A1C3A] flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase text-[#7A1C3A]">
                    {gf.occasion} • {gf.relation}
                  </span>
                  <h3 className="font-bold text-base text-[#2D1E1E]">{gf.recipient}</h3>
                  <p className="text-sm text-stone-600 mt-1">{gf.giftItem}</p>
                </div>
              </div>

              <CardActions
                onEdit={() => {
                  setEditingId(gf.id);
                  setForm({
                    recipient: gf.recipient,
                    relation: gf.relation,
                    giftItem: gf.giftItem,
                    occasion: gf.occasion,
                    status: gf.status,
                  });
                  setModalOpen(true);
                }}
                onDelete={() => onDelete(gf.id)}
              />
            </div>

            <div className="mt-4 pt-3 border-t border-[#F3ECE1] flex items-center justify-between">
              <span className="text-xs text-stone-400">Preparation</span>
              <select
                value={gf.status}
                disabled={updatingId === gf.id}
                onChange={async (e) => {
                  setUpdatingId(gf.id);
                  try {
                    await onUpdate(gf.id, { status: e.target.value as GiftRecord['status'] });
                  } finally {
                    setUpdatingId(null);
                  }
                }}
                className="text-xs font-bold px-2.5 py-1 rounded-lg border border-[#E8D8C3] bg-[#FAF6F0] disabled:opacity-50"
              >
                <option value="Pending">Pending</option>
                <option value="Purchased">Purchased</option>
                <option value="Wrapped">Wrapped</option>
                <option value="Given">Given</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {gifts.length === 0 && (
        <EmptyState
          icon={Gift}
          title="No gifts or shagun recorded yet"
          description="Keep track of Tilak platters, Samdhi Ji milni gifts, Bidai neg, and outstation mithai boxes."
          actionLabel="Add First Gift / Shagun"
          onAction={openAdd}
        />
      )}

      <FormModal
        open={modalOpen}
        title={editingId ? 'Edit Gift / Shagun' : 'Add Gift / Shagun'}
        submitLabel={editingId ? 'Save Changes' : 'Add Gift'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      >
        <input
          required
          value={form.recipient}
          onChange={(e) => setForm({ ...form, recipient: e.target.value })}
          placeholder="Recipient (e.g. Samdhi Ji, Sisters) *"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={form.relation}
            onChange={(e) => setForm({ ...form, relation: e.target.value })}
            placeholder="Relation (e.g. In-Laws, VIP)"
            className="px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
          />
          <input
            value={form.occasion}
            onChange={(e) => setForm({ ...form, occasion: e.target.value })}
            placeholder="Occasion (e.g. Tilak, Milni)"
            className="px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
          />
        </div>
        <input
          required
          value={form.giftItem}
          onChange={(e) => setForm({ ...form, giftItem: e.target.value })}
          placeholder="Gift / Shagun Item *"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
        />
      </FormModal>
    </div>
  );
}
