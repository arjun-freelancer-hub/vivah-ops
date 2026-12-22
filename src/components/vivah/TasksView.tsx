'use client';

import React, { useState } from 'react';
import { Plus, Trash2, Edit3, Calendar, User, ClipboardCheck } from 'lucide-react';
import type { TaskRecord } from '@/types/vivah';
import EmptyState from './EmptyState';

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
  const [form, setForm] = useState(EMPTY_TASK);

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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#4A1023]">Tasks & Duty Roster</h2>
          <p className="text-sm text-stone-600">
            Coordinate Haldi, Mehendi, Sangeet, Baraat, and Reception responsibilities.
          </p>
        </div>
        <button
          onClick={() => {
            setEditingId(null);
            setForm(EMPTY_TASK);
            setModalOpen(true);
          }}
          className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-xl bg-[#7A1C3A] hover:bg-[#5C162E] text-white font-bold text-sm flex items-center gap-2 shadow-md"
        >
          <Plus className="w-4 h-4" /> Add Duty / Task
        </button>
      </div>

      <div className="bg-white rounded-2xl p-4 border border-[#E8D8C3] flex flex-wrap gap-3">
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
      </div>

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
                onChange={(e) =>
                  onUpdate(t.id, { status: e.target.value as TaskRecord['status'] })
                }
                className={`text-xs font-bold px-3 py-2 rounded-xl border ${
                  t.status === 'Completed'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-[#FAF6F0] border-[#E8D8C3] text-stone-800'
                }`}
              >
                <option value="Not Started">Not Started</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
              <button
                onClick={() => {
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
                className="p-2 rounded-lg hover:bg-stone-100 text-stone-500"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onDelete(t.id)}
                className="p-2 rounded-lg hover:bg-red-50 text-red-500"
              >
                <Trash2 className="w-4 h-4" />
              </button>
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
          onAction={
            tasks.length === 0
              ? () => {
                  setEditingId(null);
                  setForm(EMPTY_TASK);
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
              {editingId ? 'Edit Task' : 'Add Task'}
            </h3>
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
            <div className="grid grid-cols-2 gap-3">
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
                {editingId ? 'Save Changes' : 'Add Task'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
