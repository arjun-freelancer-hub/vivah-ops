'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Gift } from 'lucide-react';
import type { GiftRecord } from '@/types/vivah';
import EmptyState from './EmptyState';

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
  const [form, setForm] = useState(EMPTY_GIFT);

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#4A1023]">Gifts & Shagun</h2>
          <p className="text-sm text-stone-600">
            Track Tilak, Milni, Bidai neg, and outstation mithai gift boxes.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_GIFT);
            setModalOpen(true);
          }}
          className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2 shadow-md"
        >
          <Plus className="w-4 h-4" /> Add Gift / Shagun
        </button>
      </div>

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

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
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
                  className="p-2 rounded-lg hover:bg-stone-100 text-stone-500"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(gf.id)}
                  className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#F3ECE1] flex items-center justify-between">
              <span className="text-xs text-stone-400">Preparation</span>
              <select
                value={gf.status}
                onChange={(e) =>
                  onUpdate(gf.id, { status: e.target.value as GiftRecord['status'] })
                }
                className="text-xs font-bold px-2.5 py-1 rounded-lg border border-[#E8D8C3] bg-[#FAF6F0]"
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
          onAction={() => {
            setEditingId(null);
            setForm(EMPTY_GIFT);
            setModalOpen(true);
          }}
        />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl border border-[#E8D8C3]"
          >
            <h3 className="text-lg font-extrabold text-[#4A1023]">
              {editingId ? 'Edit Gift / Shagun' : 'Add Gift / Shagun'}
            </h3>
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
                {editingId ? 'Save Changes' : 'Add Gift'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
