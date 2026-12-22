'use client';

import React, { useEffect, useState } from 'react';
import {
  Plus,
  Upload,
  FileText,
  ExternalLink,
  Loader2,
  Wallet,
  Eye,
  Download,
  Share2,
  X,
} from 'lucide-react';
import type { ExpenseRecord } from '@/types/vivah';
import { formatINR, type ComputedStats } from '@/lib/formatters';
import EmptyState from './EmptyState';
import { CardActions, FormModal, PageHeader } from './ui';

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
  const [totalCostText, setTotalCostText] = useState('');
  const [paidAmountText, setPaidAmountText] = useState('');
  const [budgetDraft, setBudgetDraft] = useState(String(totalBudget));

  useEffect(() => {
    setBudgetDraft(String(totalBudget));
  }, [totalBudget]);
  const [uploadingQuick, setUploadingQuick] = useState(false);
  const [uploadingModal, setUploadingModal] = useState(false);
  const [previewReceipt, setPreviewReceipt] = useState<{
    url: string;
    name: string;
    vendor: string;
  } | null>(null);

  const isPdfUrl = (url: string, name?: string) =>
    url.toLowerCase().includes('.pdf') || (name || '').toLowerCase().endsWith('.pdf');

  const handleShareReceipt = async (url: string, vendor: string) => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `VivahOps Bill — ${vendor}`,
          text: `Wedding expense receipt for ${vendor}`,
          url,
        });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }
    await navigator.clipboard.writeText(url);
    showToast('Receipt link copied to clipboard!');
  };

  const handleDownloadReceipt = async (url: string, name?: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = name || 'vivah-receipt';
      a.click();
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, '_blank', 'noreferrer');
    }
  };

  const compressImageIfNeeded = async (file: File): Promise<File> => {
    if (!file.type.startsWith('image/') || file.size <= 1.2 * 1024 * 1024) {
      return file;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 1600;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const width = Math.round(bitmap.width * scale);
      const height = Math.round(bitmap.height * scale);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;
      ctx.drawImage(bitmap, 0, 0, width, height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', 0.82)
      );
      if (!blob) return file;
      const baseName = file.name.replace(/\.[^.]+$/, '');
      return new File([blob], `${baseName}.jpg`, { type: 'image/jpeg' });
    } catch {
      return file;
    }
  };

  const parseUploadResponse = async (res: Response) => {
    const text = await res.text();
    try {
      return JSON.parse(text) as { error?: string; url?: string; fileName?: string };
    } catch {
      if (res.status === 413) {
        return { error: 'Photo is too large for server limit (max 4 MB).' };
      }
      return { error: text.slice(0, 140) || `Upload failed (HTTP ${res.status})` };
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_EXPENSE);
    setTotalCostText('');
    setPaidAmountText('');
    setModalOpen(true);
  };

  const handleQuickBillUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingQuick(true);
    try {
      const preparedFile = await compressImageIfNeeded(file);
      const fd = new FormData();
      fd.append('file', preparedFile);
      fd.append('quickExpense', 'true');

      const res = await fetch(`/api/weddings/${weddingId}/upload`, {
        method: 'POST',
        body: fd,
      });
      const data = await parseUploadResponse(res);
      if (!res.ok) {
        showToast(data.error || `Bill upload failed (HTTP ${res.status})`, 'error');
        return;
      }
      await onRefresh();
      showToast('Bill uploaded to R2! You can add amount anytime.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error while uploading bill.';
      showToast(msg, 'error');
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
      const preparedFile = await compressImageIfNeeded(file);
      const fd = new FormData();
      fd.append('file', preparedFile);
      const res = await fetch(`/api/weddings/${weddingId}/upload`, {
        method: 'POST',
        body: fd,
      });
      const data = await parseUploadResponse(res);
      if (!res.ok || !data.url) {
        showToast(data.error || `Upload failed (HTTP ${res.status})`, 'error');
        return;
      }
      setForm((prev) => ({
        ...prev,
        receiptUrl: data.url || '',
        receiptName: data.fileName || preparedFile.name,
        vendor: prev.vendor || `Bill: ${data.fileName || preparedFile.name}`,
      }));
      showToast('Receipt attached!');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Network error while uploading receipt.';
      showToast(msg, 'error');
    } finally {
      setUploadingModal(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vendor.trim() && !form.receiptUrl) return;
    const payload = {
      ...form,
      totalCost: Math.max(0, Number(totalCostText) || 0),
      paidAmount: Math.max(0, Number(paidAmountText) || 0),
    };
    if (editingId) {
      await onUpdate(editingId, payload);
    } else {
      await onCreate(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Expenses & Vendor Bookings"
        subtitle="Upload bills/proofs in 1 tap or track vendor quotes, advances, and balance due."
        actions={
          <>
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
              onClick={openAdd}
              className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2 shadow-md cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Vendor Expense
            </button>
          </>
        }
      />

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
                  <div className="mt-2.5 flex items-center gap-3 p-2.5 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] max-w-md">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewReceipt({
                          url: ex.receiptUrl!,
                          name: ex.receiptName || 'Bill / Proof',
                          vendor: ex.vendor,
                        })
                      }
                      className="w-14 h-14 rounded-lg overflow-hidden border border-[#E8D8C3] bg-white shrink-0 flex items-center justify-center hover:ring-2 hover:ring-[#7A1C3A] transition cursor-pointer"
                      title="Preview Bill"
                    >
                      {isPdfUrl(ex.receiptUrl, ex.receiptName) ? (
                        <FileText className="w-6 h-6 text-[#7A1C3A]" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={ex.receiptUrl}
                          alt={ex.receiptName || ex.vendor}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-[#4A1023] truncate">
                        {ex.receiptName || 'Uploaded Bill / Proof'}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewReceipt({
                              url: ex.receiptUrl!,
                              name: ex.receiptName || 'Bill / Proof',
                              vendor: ex.vendor,
                            })
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#7A1C3A] hover:underline cursor-pointer"
                        >
                          <Eye className="w-3 h-3" /> Preview
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadReceipt(ex.receiptUrl!, ex.receiptName)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600 hover:text-[#4A1023] cursor-pointer"
                        >
                          <Download className="w-3 h-3" /> Download
                        </button>
                        <button
                          type="button"
                          onClick={() => handleShareReceipt(ex.receiptUrl!, ex.vendor)}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-600 hover:text-[#4A1023] cursor-pointer"
                        >
                          <Share2 className="w-3 h-3" /> Share
                        </button>
                      </div>
                    </div>
                  </div>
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
                <CardActions
                  onEdit={() => {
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
                    setTotalCostText(ex.totalCost ? String(ex.totalCost) : '');
                    setPaidAmountText(ex.paidAmount ? String(ex.paidAmount) : '');
                    setModalOpen(true);
                  }}
                  onDelete={() => onDelete(ex.id)}
                />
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
            onAction={openAdd}
          />
        )}
      </div>

      <FormModal
        open={modalOpen}
        title={editingId ? 'Edit Vendor Expense' : 'Add Vendor Expense'}
        submitLabel={editingId ? 'Save Changes' : 'Add Expense'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      >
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
              value={totalCostText}
              onChange={(e) => setTotalCostText(e.target.value)}
              placeholder="0"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E8D8C3] text-sm mt-1"
            />
          </div>
          <div>
            <label className="text-xs text-stone-500 font-semibold">Paid Advance (₹)</label>
            <input
              type="number"
              min={0}
              value={paidAmountText}
              onChange={(e) => setPaidAmountText(e.target.value)}
              placeholder="0"
              className="w-full px-3.5 py-2 rounded-xl border border-[#E8D8C3] text-sm mt-1"
            />
          </div>
        </div>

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
      </FormModal>

      {/* Full Receipt / Bill Preview Modal */}
      {previewReceipt && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewReceipt(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-[#E8D8C3]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#E8D8C3] flex items-center justify-between gap-3 bg-[#FAF6F0]">
              <div className="min-w-0">
                <h3 className="font-extrabold text-base text-[#4A1023] truncate">
                  {previewReceipt.vendor}
                </h3>
                <p className="text-xs text-stone-500 truncate">{previewReceipt.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewReceipt(null)}
                className="p-2 rounded-xl hover:bg-stone-200/70 text-stone-600 cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-auto bg-stone-900/5 p-4 flex items-center justify-center min-h-[300px]">
              {isPdfUrl(previewReceipt.url, previewReceipt.name) ? (
                <iframe
                  src={previewReceipt.url}
                  title={previewReceipt.name}
                  className="w-full h-[65vh] rounded-xl border border-[#E8D8C3] bg-white"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewReceipt.url}
                  alt={previewReceipt.name}
                  className="max-h-[65vh] w-auto object-contain rounded-xl shadow"
                />
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-[#E8D8C3] bg-white flex flex-wrap items-center justify-end gap-2.5">
              <a
                href={previewReceipt.url}
                target="_blank"
                rel="noreferrer"
                className="px-4 py-2 rounded-xl border border-[#E8D8C3] text-xs font-bold text-stone-700 hover:bg-[#FAF6F0] inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open Original
              </a>
              <button
                type="button"
                onClick={() => handleShareReceipt(previewReceipt.url, previewReceipt.vendor)}
                className="px-4 py-2 rounded-xl border border-[#E8D8C3] text-xs font-bold text-[#7A1C3A] hover:bg-[#FAF6F0] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" /> Share Link
              </button>
              <button
                type="button"
                onClick={() => handleDownloadReceipt(previewReceipt.url, previewReceipt.name)}
                className="px-4 py-2 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
