'use client';

import React, { useState } from 'react';
import { Plus, Search, Trash2, Edit3, Store, User, ShoppingBag } from 'lucide-react';
import type { ShoppingRecord } from '@/types/vivah';
import EmptyState from './EmptyState';

interface Props {
  shopping: ShoppingRecord[];
  onCreate: (payload: Omit<ShoppingRecord, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<ShoppingRecord>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const EMPTY_ITEM: Omit<ShoppingRecord, 'id'> = {
  item: '',
  category: 'Rituals/Puja',
  quantity: '1',
  source: '',
  buyer: '',
  status: 'To Buy',
  notes: '',
};

const CATEGORIES = [
  'Outfits & Jewelry',
  'Jewelry & Gold/Silver',
  'Rituals/Puja',
  'Haldi & Mehendi Items',
  'Baraat & Safa/Accessories',
  'Sweets & Dry Fruits',
  'Hospitality/Food',
  'Gifts & Shagun Boxes',
  'Decor & Garlands',
  'Other',
];

export default function ShoppingView({ shopping, onCreate, onUpdate, onDelete }: Props) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_ITEM);

  const filtered = shopping.filter((s) => {
    const matchSearch =
      s.item.toLowerCase().includes(search.toLowerCase()) ||
      s.source.toLowerCase().includes(search.toLowerCase()) ||
      s.buyer.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.item.trim()) return;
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
          <h2 className="text-2xl font-extrabold text-[#4A1023]">What to Bring & Where</h2>
          <p className="text-sm text-stone-600">
            Track trousseau, puja samagri, local bazaar markets, and assigned buyers.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_ITEM);
            setModalOpen(true);
          }}
          className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2 shadow-md"
        >
          <Plus className="w-4 h-4" /> Add Shopping Item
        </button>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-[#E8D8C3] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search item, market, or buyer..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E8D8C3] text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E8D8C3] text-sm bg-white"
        >
          <option value="All">All Statuses</option>
          <option value="To Buy">To Buy</option>
          <option value="Ordered">Ordered</option>
          <option value="Picked Up">Picked Up</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((s) => (
          <div key={s.id} className="bg-white rounded-2xl p-5 border border-[#E8D8C3] shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#7A1C3A]">
                  {s.category} • {s.quantity}
                </span>
                <h3 className="font-bold text-base text-[#2D1E1E] mt-0.5">{s.item}</h3>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingId(s.id);
                    setForm({
                      item: s.item,
                      category: s.category,
                      quantity: s.quantity,
                      source: s.source,
                      buyer: s.buyer,
                      status: s.status,
                      notes: s.notes,
                    });
                    setModalOpen(true);
                  }}
                  className="p-2 rounded-lg hover:bg-stone-100 text-stone-500"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(s.id)}
                  className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-1 text-xs text-stone-600">
              {s.source && (
                <p className="flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#D4AF37]" /> {s.source}
                </p>
              )}
              {s.buyer && (
                <p className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#D4AF37]" /> Buyer: {s.buyer}
                </p>
              )}
              {s.notes && <p className="italic text-stone-500 pt-1">{s.notes}</p>}
            </div>

            <div className="mt-4 pt-3 border-t border-[#F3ECE1] flex items-center justify-between">
              <span className="text-xs text-stone-400">Status</span>
              <select
                value={s.status}
                onChange={(e) =>
                  onUpdate(s.id, { status: e.target.value as ShoppingRecord['status'] })
                }
                className="text-xs font-bold px-2.5 py-1 rounded-lg border border-[#E8D8C3] bg-[#FAF6F0]"
              >
                <option value="To Buy">To Buy</option>
                <option value="Ordered">Ordered</option>
                <option value="Picked Up">Picked Up</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <EmptyState
          icon={ShoppingBag}
          title={shopping.length === 0 ? 'No shopping items yet' : 'No matching items'}
          description={
            shopping.length === 0
              ? 'Start listing Banarasi sarees, pooja samagri, dry fruit hampers, and local bazaar markets.'
              : 'Try clearing your search or status filter.'
          }
          actionLabel={shopping.length === 0 ? 'Add First Shopping Item' : undefined}
          onAction={
            shopping.length === 0
              ? () => {
                  setEditingId(null);
                  setForm(EMPTY_ITEM);
                  setModalOpen(true);
                }
              : undefined
          }
        />
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl border border-[#E8D8C3]"
          >
            <h3 className="text-lg font-extrabold text-[#4A1023]">
              {editingId ? 'Edit Shopping Item' : 'Add Shopping Item'}
            </h3>
            <input
              required
              value={form.item}
              onChange={(e) => setForm({ ...form, item: e.target.value })}
              placeholder="Item Name *"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="Quantity (e.g. 5 Sets)"
                className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
              />
            </div>
            <input
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
              placeholder="Market / Shop Source"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                value={form.buyer}
                onChange={(e) => setForm({ ...form, buyer: e.target.value })}
                placeholder="Assigned Buyer"
                className="px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
              />
              <select
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ShoppingRecord['status'] })
                }
                className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm bg-white"
              >
                <option value="To Buy">To Buy</option>
                <option value="Ordered">Ordered</option>
                <option value="Picked Up">Picked Up</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Notes..."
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
                {editingId ? 'Save Changes' : 'Add Item'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
