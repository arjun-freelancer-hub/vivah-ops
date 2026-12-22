'use client';

import React, { useState } from 'react';
import { Plus, Calendar, User, ClipboardCheck } from 'lucide-react';
import type { TaskRecord } from '@/types/vivah';
import EmptyState from './EmptyState';
import { CardActions, FilterBar, FormModal, PageHeader } from './ui';

interface Props {
  tasks: TaskRecord[];
  onCreate: (payload: Omit<TaskRecord, 'id'>) => Promise<void>;
  onUpdate: (id: string, payload: Partial<TaskRecord>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const EMPTY_TASK: Omit<TaskRecord, 'id'> = {
  title: '',
  ceremony: 'Wedding Day',
  assignee: '',
  deadline: '',
  priority: 'Medium',
  status: 'Not Started',
};

const CEREMONIES = ['Pre-Wedding', 'Tilak', 'Haldi', 'Mehendi', 'Sangeet', 'Wedding Day', 'Reception'];

export default function TasksView({ tasks, onCreate, onUpdate, onDelete }: Props) {
  const [ceremonyFilter, setCeremonyFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_TASK);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_TASK);
    setModalOpen(true);
  };

  const filtered = tasks.filter((t) => {
    const matchCeremony = ceremonyFilter === 'All' || t.ceremony === ceremonyFilter;
    const matchStatus = statusFilter === 'All' || t.status === statusFilter;
    return matchCeremony && matchStatus;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;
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
        title="Tasks & Duty Roster"
        subtitle="Coordinate Haldi, Mehendi, Sangeet, Baraat, and Reception responsibilities."
        actions={
          <button
            onClick={openAdd}
            className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2 shadow-md cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Duty / Task
          </button>
        }
      />

      <FilterBar>
        <select
          value={ceremonyFilter}
          onChange={(e) => setCeremonyFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E8D8C3] text-sm bg-white"
        >
          <option value="All">All Ceremonies</option>
          {CEREMONIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-[#E8D8C3] text-sm bg-white"
        >
          <option value="All">All Statuses</option>
          <option value="Not Started">Not Started</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </FilterBar>

      <div className="space-y-3">
        {filtered.map((t) => (
          <div
            key={t.id}
            className="bg-white rounded-2xl p-5 border border-[#E8D8C3] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#FAF6F0] border border-[#E8D8C3] font-bold text-[#7A1C3A]">
                  {t.ceremony}
                </span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    t.priority === 'High'
                      ? 'bg-red-100 text-red-700'
                      : t.priority === 'Medium'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  {t.priority}
                </span>
              </div>
              <h3 className="font-bold text-base text-[#2D1E1E]">{t.title}</h3>
              <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-[#D4AF37]" /> {t.assignee || 'Unassigned'}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" /> {t.deadline || 'No deadline'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={t.status}
                disabled={updatingId === t.id}
                onChange={async (e) => {
                  setUpdatingId(t.id);
                  try {
                    await onUpdate(t.id, { status: e.target.value as TaskRecord['status'] });
                  } finally {
                    setUpdatingId(null);
                  }
                }}
                className={`text-xs font-bold px-3 py-2 rounded-xl border disabled:opacity-50 ${
                  t.status === 'Completed'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-[#FAF6F0] border-[#E8D8C3] text-stone-800'
                }`}
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              <CardActions
                onEdit={() => {
                  setEditingId(t.id);
                  setForm({
                    title: t.title,
                    ceremony: t.ceremony,
                    assignee: t.assignee,
                    deadline: t.deadline,
                    priority: t.priority,
                    status: t.status,
                  });
                  setModalOpen(true);
                }}
                onDelete={() => onDelete(t.id)}
              />
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <EmptyState
          icon={ClipboardCheck}
          title={tasks.length === 0 ? 'No tasks on the duty roster yet' : 'No matching tasks'}
          description={
            tasks.length === 0
              ? 'Assign Haldi, Mehendi, Sangeet, Baraat, and Reception duties to family members or planners.'
              : 'Try selecting a different ceremony or status filter.'
          }
          actionLabel={tasks.length === 0 ? 'Add First Duty / Task' : undefined}
          onAction={tasks.length === 0 ? openAdd : undefined}
        />
      )}

      <FormModal
        open={modalOpen}
        title={editingId ? 'Edit Task' : 'Add Task'}
        submitLabel={editingId ? 'Save Changes' : 'Add Task'}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      >
        <input
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="Task Title *"
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            value={form.ceremony}
            onChange={(e) => setForm({ ...form, ceremony: e.target.value })}
            className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm bg-white"
          >
            {CEREMONIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={form.priority}
            onChange={(e) =>
              setForm({ ...form, priority: e.target.value as TaskRecord['priority'] })
            }
            className="px-3 py-2.5 rounded-xl border border-[#E8D8C3] text-sm bg-white"
          >
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={form.assignee}
            onChange={(e) => setForm({ ...form, assignee: e.target.value })}
            placeholder="Assignee (e.g. Chacha Ji)"
            className="px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
          />
          <input
            type="date"
            value={form.deadline}
            onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            className="px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
          />
        </div>
      </FormModal>
    </div>
  );
}
