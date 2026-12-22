'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Upload, FileText, ExternalLink, Loader2, Wallet } from 'lucide-react';
import type { ExpenseRecord } from '@/types/vivah';
import { formatINR, type ComputedStats } from '@/lib/formatters';
import EmptyState from './EmptyState';

interface Props {
  weddingId: string;
  expenses: ExpenseRecord[];
  totalBudget: number;
  stats: ComputedStats;
  onUpdateBudget: (budget: number) => Promise<void>;
  onCreate: (payload: Omit<ExpenseRecord, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<ExpenseRecord>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onRefresh: () => Promise<void>;
  showToast: (msg: string, type?: 'success' | 'error') => void;
}

const EMPTY_EXPENSE: Omit<ExpenseRecord, 'id'> = {
  category: 'Venue',
  vendor: '',
  bookedBy: '',
  totalCost: 0,
  paidAmount: 0,
  notes: '',
  receiptUrl: '',
  receiptName: '',
};

const EXPENSE_CATEGORIES = [
  'Venue',
  'Hotel & Guest Rooms',
  'Tent & Lighting',
  'Catering',
  'Sweets & Mithai',
  'Jewelry',
  'Outfits & Trousseau',
  'Photography',
  'Decor',
  'Makeup & Mehendi',
  'Band/DJ/Dhol & Ghodi',
  'Invitation Cards',
  'Transport & Baraat Fleet',
  'Pandit/Rituals',
  'Gifts & Shagun',
  'Security & Valet',
  'Other',
];

export default function ExpensesView({
  weddingId,
  expenses,
  totalBudget,
  stats,
  onUpdateBudget,
  onCreate,
  onUpdate,
  onDelete,
  onRefresh,
  showToast,
}: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_EXPENSE);
  const [budgetDraft, setBudgetDraft] = useState(String(totalBudget));
  const [uploadingQuick, setUploadingQuick] = useState(false);
  const [uploadingModal, setUploadingModal] = useState(false);

  const handleQuickBillUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingQuick(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('quickExpense', 'true');

      const res = await fetch(`/api/weddings/${weddingId}/upload`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Bill upload failed', 'error');
        return;
      }
      await onRefresh();
      showToast('Bill uploaded to R2! You can add amount anytime.');
    } catch {
      showToast('Failed to upload bill.', 'error');
    } finally {
      setUploadingQuick(false);
    }
  };

  const handleModalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingModal(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch(`/api/weddings/${weddingId}/upload`, {
        method: 'POST',
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Upload failed', 'error');
        return;
      }
      setForm((prev) => ({
        ...prev,
        receiptUrl: data.url,
        receiptName: data.fileName,
        vendor: prev.vendor || `Bill: ${data.fileName}`,
      }));
      showToast('Receipt attached!');
    } catch {
      showToast('Failed to upload receipt.', 'error');
    } finally {
      setUploadingModal(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vendor.trim() && !form.receiptUrl) return;
    if (editingId) {
      await onUpdate(editingId, form);
    } else {
      await onCreate(form);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[#4A1023]">Expenses & Vendor Bookings</h2>
          <p className="text-sm text-stone-600">
            Upload bills/proofs in 1 tap or track vendor quotes, advances, and balance due.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
          <label
            className={`w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#C59B27] text-[#3B0D1C] font-extrabold text-sm flex items-center gap-2 shadow-md cursor-pointer hover:brightness-105 transition ${
              uploadingQuick ? 'opacity-60 pointer-events-none' : ''
            }`}
          >
            {uploadingQuick ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {uploadingQuick ? 'Uploading Bill...' : 'Quick Upload Bill (No Form)'}
            <input
              type="file"
              accept="image/*,.pdf"
              capture="environment"
              onChange={handleQuickBillUpload}
              className="hidden"
            />
          </label>

          <button
            onClick={() => {
              setEditingId(null);
              setForm(EMPTY_EXPENSE);
              setModalOpen(true);
            }}
            className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2 shadow-md"
          >
            <Plus className="w-4 h-4" /> Add Vendor Expense
          </button>
        </div>
      </div>

      {/* Budget Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-[#E8D8C3]">
          <p className="text-xs font-bold uppercase text-stone-500">Target Budget</p>
          <div className="flex items-center gap-2 mt-2">
            <input
              type="number"
              value={budgetDraft}
              onChange={(e) => setBudgetDraft(e.target.value)}
              onBlur={() => onUpdateBudget(Number(budgetDraft) || 0)}
              className="w-full px-3 py-1.5 rounded-lg border border-[#E8D8C3] font-bold text-lg text-[#4A1023]"
            />
          </div>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#E8D8C3]">
          <p className="text-xs font-bold uppercase text-stone-500">Committed Total</p>
          <p className="text-2xl font-extrabold text-[#4A1023] mt-2">
            {formatINR(stats.totalCommitted)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#E8D8C3]">
          <p className="text-xs font-bold uppercase text-stone-500">Paid Advance</p>
          <p className="text-2xl font-extrabold text-emerald-700 mt-2">
            {formatINR(stats.totalPaid)}
          </p>
        </div>
        <div className="bg-white rounded-2xl p-5 border border-[#E8D8C3]">
          <p className="text-xs font-bold uppercase text-stone-500">Balance Due</p>
          <p className="text-2xl font-extrabold text-amber-700 mt-2">
            {formatINR(stats.totalDue)}
          </p>
        </div>
      </div>

      {/* Expense List */}
      <div className="space-y-3">
        {expenses.map((ex) => {
          const due = (ex.totalCost || 0) - (ex.paidAmount || 0);
          return (
            <div
              key={ex.id}
              className="bg-white rounded-2xl p-5 border border-[#E8D8C3] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7A1C3A]">
                  {ex.category}
                </span>
                <h3 className="font-bold text-lg text-[#2D1E1E] break-words">{ex.vendor}</h3>
                <p className="text-xs text-stone-500">
                  Booked by {ex.bookedBy || 'Family'} {ex.notes ? `• ${ex.notes}` : ''}
                </p>
                {ex.receiptUrl && (
                  <a
                    href={ex.receiptUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 mt-1.5 px-3 py-1 rounded-lg bg-[#FAF6F0] border border-[#E8D8C3] text-xs font-bold text-[#7A1C3A] hover:bg-[#F3ECE1]"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    {ex.receiptName || 'View Bill / Proof'}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-[#F3ECE1]">
                <div className="text-left sm:text-right">
                  <p className="text-xs text-stone-500">Total / Paid / Due</p>
                  <p className="text-sm font-bold text-[#4A1023]">
                    {formatINR(ex.totalCost)}{' '}
                    <span className="text-emerald-700">/ {formatINR(ex.paidAmount)}</span>{' '}
                    <span className="text-amber-700">/ {formatINR(due)}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setEditingId(ex.id);
                      setForm({
                        category: ex.category,
                        vendor: ex.vendor,
                        bookedBy: ex.bookedBy,
                        totalCost: ex.totalCost,
                        paidAmount: ex.paidAmount,
                        notes: ex.notes,
                        receiptUrl: ex.receiptUrl || '',
                        receiptName: ex.receiptName || '',
                      });
                      setModalOpen(true);
                    }}
                    className="p-2 rounded-lg hover:bg-stone-100 text-stone-500"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDelete(ex.id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-red-500"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {expenses.length === 0 && (
          <EmptyState
            icon={Wallet}
            title="No vendor expenses or bills yet"
            description='Tap "Quick Upload Bill (No Form)" above to snap a receipt directly to R2, or add a vendor booking.'
            actionLabel="Add Vendor Expense"
            onAction={() => {
              setEditingId(null);
              setForm(EMPTY_EXPENSE);
              setModalOpen(true);
            }}
          />
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl border border-[#E8D8C3]"
          >
            <h3 className="text-lg font-extrabold text-[#4A1023]">
              {editingId ? 'Edit Vendor Expense' : 'Add Vendor Expense'}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm bg-white"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                value={form.bookedBy}
                onChange={(e) => setForm({ ...form, bookedBy: e.target.value })}
                placeholder="Booked By"
                className="px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
              />
            </div>
            <input
              required={!form.receiptUrl}
              value={form.vendor}
              onChange={(e) => setForm({ ...form, vendor: e.target.value })}
              placeholder="Vendor / Venue Name (or upload bill below)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-stone-500 font-semibold">Total Cost (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.totalCost}
                  onChange={(e) => setForm({ ...form, totalCost: Number(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8D8C3] text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs text-stone-500 font-semibold">Paid Advance (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={form.paidAmount}
                  onChange={(e) => setForm({ ...form, paidAmount: Number(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2 rounded-xl border border-[#E8D8C3] text-sm mt-1"
                />
              </div>
            </div>

            {/* Bill / Proof Upload */}
            <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-dashed border-[#D4AF37] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#4A1023]">Bill / Receipt Proof</span>
                <label className="px-3 py-1.5 rounded-lg bg-[#7A1C3A] text-white text-xs font-bold cursor-pointer flex items-center gap-1.5">
                  {uploadingModal ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {uploadingModal ? 'Uploading...' : form.receiptUrl ? 'Replace File' : 'Upload File'}
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleModalFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {form.receiptUrl && (
                <a
                  href={form.receiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs text-[#7A1C3A] font-semibold flex items-center gap-1 hover:underline truncate"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  {form.receiptName || 'Attached Bill'}
                </a>
              )}
            </div>

            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Package notes..."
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
                {editingId ? 'Save Changes' : 'Add Expense'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
