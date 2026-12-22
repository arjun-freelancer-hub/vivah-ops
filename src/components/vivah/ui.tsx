'use client';

import React from 'react';
import { Edit3, Search, Trash2, X } from 'lucide-react';

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h2 className="text-2xl font-extrabold text-[#4A1023]">{title}</h2>
        <p className="text-sm text-stone-600">{subtitle}</p>
      </div>
      {actions && (
        <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">{actions}</div>
      )}
    </div>
  );
}

export function CardActions({
  onEdit,
  onDelete,
}: {
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={onEdit}
        className="p-2 rounded-lg hover:bg-stone-100 text-stone-500 transition cursor-pointer"
        title="Edit"
        aria-label="Edit"
      >
        <Edit3 className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition cursor-pointer"
        title="Delete"
        aria-label="Delete"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

export function FilterBar({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-[#E8D8C3] flex flex-col sm:flex-row flex-wrap gap-3">
      {children}
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative flex-1 min-w-[200px]">
      <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E8D8C3] text-sm focus:outline-none focus:ring-2 focus:ring-[#7A1C3A]/30 focus:border-[#7A1C3A]"
      />
    </div>
  );
}

export function FormModal({
  open,
  title,
  submitLabel,
  onClose,
  onSubmit,
  children,
}: {
  open: boolean;
  title: string;
  submitLabel: string;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <form
        onSubmit={onSubmit}
        className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl border border-[#E8D8C3]"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-extrabold text-[#4A1023]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-stone-100 text-stone-400 hover:text-stone-600 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {children}

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm text-stone-600 hover:bg-stone-100 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm cursor-pointer transition"
          >
            {submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
