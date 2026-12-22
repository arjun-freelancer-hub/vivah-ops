'use client';

import React, { useState } from 'react';
import {
  Users,
  ShoppingBag,
  ClipboardCheck,
  Wallet,
  Edit3,
  Check,
  Calendar,
  MapPin,
  Sparkles,
  ChevronRight,
  Clock,
  Loader2,
} from 'lucide-react';
import type { WeddingWorkspaceData } from '@/types/vivah';
import { formatINR, type ComputedStats } from '@/lib/formatters';

interface Props {
  data: WeddingWorkspaceData;
  stats: ComputedStats;
  setActiveTab: (tab: string) => void;
  onUpdateDetails: (details: {
    coupleName: string;
    weddingDate: string;
    city: string;
    totalBudget: number;
  }) => Promise<void>;
}

function ProgressBar({
  label,
  current,
  total,
  color,
}: {
  label: string;
  current: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between text-xs font-semibold mb-1.5">
        <span className="text-stone-700">{label}</span>
        <span className="text-[#5C162E]">
          {current} / {total} ({pct}%)
        </span>
      </div>
      <div className="w-full h-2.5 bg-[#F3ECE1] rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function DashboardView({ data, stats, setActiveTab, onUpdateDetails }: Props) {
  const [editingHeader, setEditingHeader] = useState(false);
  const [savingHeader, setSavingHeader] = useState(false);
  const [form, setForm] = useState({
    coupleName: data.weddingDetails.coupleName,
    weddingDate: data.weddingDetails.weddingDate,
    city: data.weddingDetails.city,
    totalBudgetText: String(data.weddingDetails.totalBudget),
  });

  const handleSave = async () => {
    if (savingHeader) return;
    setSavingHeader(true);
    try {
      await onUpdateDetails({
        coupleName: form.coupleName,
        weddingDate: form.weddingDate,
        city: form.city,
        totalBudget: Math.max(0, Number(form.totalBudgetText) || 0),
      });
      setEditingHeader(false);
    } finally {
      setSavingHeader(false);
    }
  };

  const daysLeft = Math.ceil(
    (new Date(data.weddingDetails.weddingDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );

  return (
    <div className="space-y-6">
      {/* Hero Wedding Banner */}
      <div className="bg-gradient-to-r from-[#5C162E] via-[#7A1C3A] to-[#4A1023] rounded-3xl p-6 sm:p-8 text-[#FDF8F2] shadow-xl border border-[#D4AF37]/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#F3D06B]">
              <Sparkles className="w-3.5 h-3.5" />
              Shubh Vivah Command Center • {data.role.toUpperCase()}
            </div>

            {editingHeader ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 max-w-2xl">
                <input
                  value={form.coupleName}
                  onChange={(e) => setForm({ ...form, coupleName: e.target.value })}
                  placeholder="Couple Name"
                  className="px-3 py-2 rounded-xl bg-white/15 border border-white/25 text-white text-sm placeholder:text-white/60"
                />
                <input
                  type="date"
                  value={form.weddingDate}
                  onChange={(e) => setForm({ ...form, weddingDate: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-white/15 border border-white/25 text-white text-sm"
                />
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  placeholder="City / Venue"
                  className="px-3 py-2 rounded-xl bg-white/15 border border-white/25 text-white text-sm placeholder:text-white/60"
                />
                <input
                  type="number"
                  min={0}
                  value={form.totalBudgetText}
                  onChange={(e) => setForm({ ...form, totalBudgetText: e.target.value })}
                  placeholder="Total Budget (INR)"
                  className="px-3 py-2 rounded-xl bg-white/15 border border-white/25 text-white text-sm placeholder:text-white/60"
                />
              </div>
            ) : (
              <>
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                  {data.weddingDetails.coupleName}
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-sm text-[#E8D8C3] pt-1">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#D4AF37]" />
                    {data.weddingDetails.weddingDate}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#D4AF37]" />
                    {data.weddingDetails.city}
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="flex items-center gap-3 self-start lg:self-center">
            <div className="bg-white/10 border border-[#D4AF37]/40 rounded-2xl px-5 py-3 text-center">
              <p className="text-2xl font-extrabold text-[#F3D06B]">
                {Number.isFinite(daysLeft) ? (daysLeft > 0 ? daysLeft : 0) : '--'}
              </p>
              <p className="text-[11px] uppercase tracking-wider text-[#E8D8C3]">Days To Go</p>
            </div>

            {editingHeader ? (
              <button
                onClick={handleSave}
                disabled={savingHeader}
                className="px-4 py-3 rounded-2xl bg-[#D4AF37] text-[#3B0D1C] font-bold text-sm flex items-center gap-1.5 shadow cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {savingHeader ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                {savingHeader ? 'Saving...' : 'Save'}
              </button>
            ) : (
              <button
                onClick={() => {
                  setForm({
                    coupleName: data.weddingDetails.coupleName,
                    weddingDate: data.weddingDetails.weddingDate,
                    city: data.weddingDetails.city,
                    totalBudgetText: String(data.weddingDetails.totalBudget),
                  });
                  setEditingHeader(true);
                }}
                className="px-4 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium flex items-center gap-1.5 transition"
              >
                <Edit3 className="w-4 h-4 text-[#D4AF37]" /> Edit
              </button>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          onClick={() => setActiveTab('guests')}
          className="text-left bg-white rounded-2xl p-5 border border-[#E8D8C3] shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-stone-500 text-xs font-bold uppercase">
            <span>Confirmed Guests</span>
            <Users className="w-4 h-4 text-[#7A1C3A]" />
          </div>
          <p className="text-3xl font-extrabold text-[#4A1023] mt-2">
            {stats.confirmedGuestsCount}{' '}
            <span className="text-sm font-normal text-stone-500">/ {stats.totalGuestsCount}</span>
          </p>
          <p className="text-xs text-stone-500 mt-1">
            {stats.invitedFamilies} of {stats.totalFamilies} families invited
          </p>
        </button>

        <button
          onClick={() => setActiveTab('expenses')}
          className="text-left bg-white rounded-2xl p-5 border border-[#E8D8C3] shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-stone-500 text-xs font-bold uppercase">
            <span>Committed Spend</span>
            <Wallet className="w-4 h-4 text-[#7A1C3A]" />
          </div>
          <p className="text-2xl font-extrabold text-[#4A1023] mt-2">
            {formatINR(stats.totalCommitted)}
          </p>
          <p className="text-xs text-stone-500 mt-1">
            Paid: {formatINR(stats.totalPaid)} • Due: {formatINR(stats.totalDue)}
          </p>
        </button>

        <button
          onClick={() => setActiveTab('tasks')}
          className="text-left bg-white rounded-2xl p-5 border border-[#E8D8C3] shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-stone-500 text-xs font-bold uppercase">
            <span>Duty Roster</span>
            <ClipboardCheck className="w-4 h-4 text-[#7A1C3A]" />
          </div>
          <p className="text-3xl font-extrabold text-[#4A1023] mt-2">
            {stats.tasksDone}{' '}
            <span className="text-sm font-normal text-stone-500">/ {stats.totalTasks}</span>
          </p>
          <p className="text-xs text-stone-500 mt-1">Tasks completed</p>
        </button>

        <button
          onClick={() => setActiveTab('shopping')}
          className="text-left bg-white rounded-2xl p-5 border border-[#E8D8C3] shadow-sm hover:shadow-md transition"
        >
          <div className="flex items-center justify-between text-stone-500 text-xs font-bold uppercase">
            <span>Bazaar & Gifts</span>
            <ShoppingBag className="w-4 h-4 text-[#7A1C3A]" />
          </div>
          <p className="text-3xl font-extrabold text-[#4A1023] mt-2">
            {stats.shoppingDone + stats.giftsReady}{' '}
            <span className="text-sm font-normal text-stone-500">
              / {stats.totalShopping + stats.totalGifts}
            </span>
          </p>
          <p className="text-xs text-stone-500 mt-1">Items & Shagun ready</p>
        </button>
      </div>

      {/* Progress & Upcoming Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-[#E8D8C3] shadow-sm space-y-5">
          <h3 className="font-bold text-lg text-[#4A1023]">Ceremony Readiness</h3>
          <ProgressBar
            label="Guest Invites & Confirmations"
            current={stats.invitedFamilies}
            total={stats.totalFamilies}
            color="bg-[#7A1C3A]"
          />
          <ProgressBar
            label="Shopping & Trousseau Picked Up"
            current={stats.shoppingDone}
            total={stats.totalShopping}
            color="bg-[#D4AF37]"
          />
          <ProgressBar
            label="Duty Roster Completed"
            current={stats.tasksDone}
            total={stats.totalTasks}
            color="bg-emerald-600"
          />
          <ProgressBar
            label="Gifts & Shagun Prepared"
            current={stats.giftsReady}
            total={stats.totalGifts}
            color="bg-amber-600"
          />
        </div>

        <div className="bg-white rounded-2xl p-6 border border-[#E8D8C3] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-lg text-[#4A1023]">Priority Action Items</h3>
            <button
              onClick={() => setActiveTab('tasks')}
              className="text-xs font-bold text-[#7A1C3A] flex items-center gap-1 hover:underline"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {data.tasks
              .filter((t) => t.status !== 'Completed')
              .slice(0, 4)
              .map((task) => (
                <div
                  key={task.id}
                  className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-[#2D1E1E] break-words">{task.title}</p>
                    <p className="text-xs text-stone-500 mt-0.5">
                      {task.ceremony} • Assigned to {task.assignee || 'Unassigned'}
                    </p>
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold self-start sm:self-center shrink-0 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {task.deadline || 'TBD'}
                  </span>
                </div>
              ))}
            {data.tasks.filter((t) => t.status !== 'Completed').length === 0 && (
              <div className="py-8 text-center space-y-2">
                <p className="text-sm text-stone-500">
                  {data.tasks.length === 0
                    ? 'No ceremony tasks added yet.'
                    : 'All tasks completed! Shubh Vivah ready.'}
                </p>
                {data.tasks.length === 0 && (
                  <button
                    onClick={() => setActiveTab('tasks')}
                    className="text-xs font-bold text-[#7A1C3A] hover:underline cursor-pointer"
                  >
                    + Add your first task
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Budget & Expense Overview */}
      <div className="bg-white rounded-2xl p-6 border border-[#E8D8C3] shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-lg text-[#4A1023]">Expense & Budget Overview</h3>
            <p className="text-xs text-stone-500">
              Compare your target budget, committed vendor quotes, and actual amount paid so far.
            </p>
          </div>
          <button
            onClick={() => setActiveTab('expenses')}
            className="text-xs font-bold text-[#7A1C3A] flex items-center gap-1 hover:underline self-start sm:self-center cursor-pointer"
          >
            Manage Expenses <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3]">
            <p className="text-[11px] font-bold uppercase text-stone-500">Target Budget</p>
            <p className="text-lg font-extrabold text-[#4A1023] mt-1">
              {formatINR(data.weddingDetails.totalBudget)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3]">
            <p className="text-[11px] font-bold uppercase text-stone-500">Committed Expense</p>
            <p className="text-lg font-extrabold text-[#7A1C3A] mt-1">
              {formatINR(stats.totalCommitted)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <p className="text-[11px] font-bold uppercase text-emerald-700">Actual Paid</p>
            <p className="text-lg font-extrabold text-emerald-800 mt-1">
              {formatINR(stats.totalPaid)}
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
            <p className="text-[11px] font-bold uppercase text-amber-700">Balance Due</p>
            <p className="text-lg font-extrabold text-amber-800 mt-1">
              {formatINR(stats.totalDue)}
            </p>
          </div>
          <div className="col-span-2 lg:col-span-1 p-3.5 rounded-xl bg-[#FAF6F0] border border-[#E8D8C3]">
            <p className="text-[11px] font-bold uppercase text-stone-500">Unallocated</p>
            <p
              className={`text-lg font-extrabold mt-1 ${
                stats.budgetRemaining < 0 ? 'text-red-600' : 'text-emerald-700'
              }`}
            >
              {formatINR(stats.budgetRemaining)}
            </p>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <ProgressBar
            label="Committed vs Target Budget"
            current={stats.totalCommitted}
            total={data.weddingDetails.totalBudget}
            color="bg-[#7A1C3A]"
          />
          <ProgressBar
            label="Actual Paid vs Committed Expense"
            current={stats.totalPaid}
            total={stats.totalCommitted}
            color="bg-emerald-600"
          />
        </div>
      </div>
    </div>
  );
}
