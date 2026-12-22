'use client';

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  ClipboardCheck,
  Wallet,
  Gift,
  Heart,
  Calendar,
  Sparkles,
  Menu,
  X,
  Download,
  Upload,
  Trash2,
  RotateCcw,
  UserPlus,
  LogOut,
  Plus,
} from 'lucide-react';
import type { WeddingSummary, WeddingWorkspaceData } from '@/types/vivah';
import type { ComputedStats } from '@/lib/formatters';
import DashboardView from '@/components/vivah/DashboardView';
import GuestsView from '@/components/vivah/GuestsView';
import ShoppingView from '@/components/vivah/ShoppingView';
import TasksView from '@/components/vivah/TasksView';
import ExpensesView from '@/components/vivah/ExpensesView';
import GiftsView from '@/components/vivah/GiftsView';
import TeamInvitesModal from '@/components/vivah/TeamInvitesModal';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [weddings, setWeddings] = useState<WeddingSummary[]>([]);
  const [activeWeddingId, setActiveWeddingId] = useState<string>('');
  const [workspace, setWorkspace] = useState<WeddingWorkspaceData | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [newWeddingOpen, setNewWeddingOpen] = useState(false);
  const [newCoupleName, setNewCoupleName] = useState('');
  const [newCity, setNewCity] = useState('Patna & Jaipur');
  const [newDate, setNewDate] = useState('2027-02-18');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string;
    message: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const loadWorkspace = useCallback(async (weddingId: string) => {
    if (!weddingId) return;
    const res = await fetch(`/api/weddings/${weddingId}`);
    if (res.ok) {
      const data = await res.json();
      setWorkspace(data);
    }
  }, []);

  const loadProfile = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      setUser(data.user);
      const userWeddings = data.weddings || [];
      if (userWeddings.length === 0) {
        router.push('/setup');
        return;
      }
      setWeddings(userWeddings);
      const firstId = userWeddings[0]?.id || '';
      setActiveWeddingId((prev) => prev || firstId);
      if (firstId) {
        await loadWorkspace(firstId);
      }
    } finally {
      setLoading(false);
    }
  }, [router, loadWorkspace]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  useEffect(() => {
    if (activeWeddingId) {
      loadWorkspace(activeWeddingId);
    }
  }, [activeWeddingId, loadWorkspace]);

  const stats: ComputedStats = useMemo(() => {
    if (!workspace) {
      return {
        totalGuestsCount: 0,
        confirmedGuestsCount: 0,
        invitedFamilies: 0,
        totalFamilies: 0,
        shoppingDone: 0,
        totalShopping: 0,
        tasksDone: 0,
        totalTasks: 0,
        giftsReady: 0,
        totalGifts: 0,
        totalCommitted: 0,
        totalPaid: 0,
        totalDue: 0,
        budgetRemaining: 0,
      };
    }
    const totalGuestsCount = workspace.guests.reduce((acc, g) => acc + (Number(g.headcount) || 0), 0);
    const confirmedGuestsCount = workspace.guests
      .filter((g) => g.status === 'Confirmed')
      .reduce((acc, g) => acc + (Number(g.headcount) || 0), 0);
    const invitedFamilies = workspace.guests.filter(
      (g) => g.status === 'Invited' || g.status === 'Confirmed'
    ).length;
    const shoppingDone = workspace.shopping.filter((s) => s.status === 'Picked Up').length;
    const tasksDone = workspace.tasks.filter((t) => t.status === 'Completed').length;
    const giftsReady = workspace.gifts.filter((g) =>
      ['Wrapped', 'Given', 'Purchased'].includes(g.status)
    ).length;
    const totalCommitted = workspace.expenses.reduce((acc, e) => acc + (Number(e.totalCost) || 0), 0);
    const totalPaid = workspace.expenses.reduce((acc, e) => acc + (Number(e.paidAmount) || 0), 0);

    return {
      totalGuestsCount,
      confirmedGuestsCount,
      invitedFamilies,
      totalFamilies: workspace.guests.length,
      shoppingDone,
      totalShopping: workspace.shopping.length,
      tasksDone,
      totalTasks: workspace.tasks.length,
      giftsReady,
      totalGifts: workspace.gifts.length,
      totalCommitted,
      totalPaid,
      totalDue: totalCommitted - totalPaid,
      budgetRemaining: (Number(workspace.weddingDetails.totalBudget) || 0) - totalCommitted,
    };
  }, [workspace]);

  // Generic CRUD helpers
  const apiMutate = async (
    collection: string,
    method: 'POST' | 'PATCH' | 'DELETE',
    id?: string,
    body?: unknown
  ) => {
    const url = id
      ? `/api/weddings/${activeWeddingId}/${collection}/${id}`
      : `/api/weddings/${activeWeddingId}/${collection}`;
    const res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      showToast(err.error || 'Action failed', 'error');
      return;
    }
    await loadWorkspace(activeWeddingId);
    showToast(
      method === 'POST' ? 'Added successfully!' : method === 'PATCH' ? 'Updated!' : 'Deleted!'
    );
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const handleCreateWedding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupleName.trim()) return;
    const res = await fetch('/api/weddings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        coupleName: newCoupleName,
        city: newCity,
        weddingDate: newDate,
      }),
    });
    if (res.ok) {
      const d = await res.json();
      setWeddings((prev) => [d.wedding, ...prev]);
      setActiveWeddingId(d.wedding.id);
      setNewWeddingOpen(false);
      setNewCoupleName('');
      showToast('New Vivah workspace created!');
    }
  };

  const handleExportJSON = () => {
    if (!workspace) return;
    const blob = new Blob([JSON.stringify(workspace, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VivahOps_${workspace.weddingDetails.coupleName.replace(/\s+/g, '_')}.json`;
    a.click();
    showToast('Backup downloaded as JSON!');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeWeddingId) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(String(ev.target?.result || '{}'));
        const res = await fetch(`/api/weddings/${activeWeddingId}/import`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parsed),
        });
        if (!res.ok) throw new Error();
        await loadWorkspace(activeWeddingId);
        showToast('Backup restored to MongoDB!');
      } catch {
        showToast('Invalid backup file format.', 'error');
      }
    };
    reader.readAsText(file);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF6F0] flex items-center justify-center text-[#5C162E] font-bold">
        Loading VivahOps Command Center...
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Master Overview', icon: LayoutDashboard },
    { id: 'guests', label: 'Guests & Invites', icon: Users, badge: workspace?.guests.length ?? 0 },
    {
      id: 'shopping',
      label: 'What to Bring & Where',
      icon: ShoppingBag,
      badge: workspace?.shopping.length ?? 0,
    },
    {
      id: 'tasks',
      label: 'Tasks & Duty Roster',
      icon: ClipboardCheck,
      badge: workspace?.tasks.length ?? 0,
    },
    {
      id: 'expenses',
      label: 'Expenses & Bookings',
      icon: Wallet,
      badge: workspace?.expenses.length ?? 0,
    },
    { id: 'gifts', label: 'Gifts & Shagun', icon: Gift, badge: workspace?.gifts.length ?? 0 },
  ];

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#2D1E1E] font-sans flex flex-col md:flex-row">
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 px-5 py-3 rounded-xl shadow-2xl border flex items-center gap-3 ${
            toast.type === 'error'
              ? 'bg-red-900 text-white border-red-700'
              : 'bg-[#5C162E] text-[#FDF8F2] border-[#D4AF37]'
          }`}
        >
          <Sparkles className="w-5 h-5 text-[#D4AF37]" />
          <span className="font-medium text-sm">{toast.msg}</span>
        </div>
      )}

      {confirmDialog && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-[#E8D8C3]">
            <h3 className="text-xl font-bold text-[#5C162E] mb-2">{confirmDialog.title}</h3>
            <p className="text-stone-600 text-sm mb-6">{confirmDialog.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmDialog(null)}
                className="px-4 py-2 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                onClick={confirmDialog.onConfirm}
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-[#7A1C3A] text-white hover:bg-[#5C162E]"
              >
                Yes, Proceed
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Header */}
      <header className="md:hidden bg-[#5C162E] text-[#FDF8F2] px-4 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#D4AF37] text-[#5C162E] flex items-center justify-center font-bold">
            <Heart className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-none">VivahOps</h1>
            <p className="text-[11px] text-[#E8D8C3] mt-0.5">
              {workspace?.weddingDetails.coupleName || 'Workspace'}
            </p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-white/10"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-0 top-16 z-20 block overflow-y-auto' : 'hidden'
        } md:flex md:w-72 md:shrink-0 bg-[#4A1023] text-[#FDF8F2] flex-col justify-between shadow-xl`}
      >
        <div className="p-6">
          <div className="hidden md:flex items-center gap-3 pb-5 border-b border-white/10">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#F3D06B] to-[#B8860B] text-[#4A1023] flex items-center justify-center shadow-lg">
              <Heart className="w-6 h-6 fill-current" />
            </div>
            <div>
              <h1 className="font-extrabold text-xl tracking-wide text-white">VivahOps</h1>
              <p className="text-xs text-[#E8C872] font-medium">Local Vivah SaaS</p>
            </div>
          </div>

          {/* Multi-Wedding Switcher */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-[#E8C872] font-semibold">
              <span>Active Vivah</span>
              <button
                onClick={() => setNewWeddingOpen(true)}
                className="flex items-center gap-0.5 hover:text-white"
              >
                <Plus className="w-3.5 h-3.5" /> New
              </button>
            </div>
            <select
              value={activeWeddingId}
              onChange={(e) => setActiveWeddingId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white/10 border border-[#D4AF37]/30 text-white text-sm font-bold focus:outline-none"
            >
              {weddings.map((w) => (
                <option key={w.id} value={w.id} className="text-[#2D1E1E]">
                  {w.coupleName} ({w.role})
                </option>
              ))}
            </select>
            {workspace && (
              <div className="flex items-center gap-2 text-xs text-[#E8D8C3] px-1">
                <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>{workspace.weddingDetails.weddingDate}</span>
              </div>
            )}
          </div>

          {/* Invite Family / Team Button */}
          <button
            onClick={() => setInviteModalOpen(true)}
            className="mt-4 w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-white/20 border border-[#D4AF37]/40 text-[#F3D06B] text-xs font-bold flex items-center justify-center gap-2 transition"
          >
            <UserPlus className="w-4 h-4" />
            Invite Family & Planners ({workspace?.members.length || 1})
          </button>

          {/* Navigation */}
          <nav className="mt-5 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-[#D4AF37] to-[#C59B27] text-[#3B0D1C] font-bold shadow-md'
                      : 'text-[#F3E6D8] hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#3B0D1C]' : 'text-[#D4AF37]'}`} />
                    <span>{item.label}</span>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-[#4A1023] text-[#F3D06B]' : 'bg-white/15 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Controls */}
        <div className="p-6 border-t border-white/10 space-y-2.5 bg-[#3B0C1B]">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleExportJSON}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white"
            >
              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
              Backup
            </button>
            <label className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
              Restore
              <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
            </label>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() =>
                setConfirmDialog({
                  title: 'Clear All Lists?',
                  message: 'This clears guests, shopping, tasks, expenses, and gifts from MongoDB.',
                  onConfirm: async () => {
                    await fetch(`/api/weddings/${activeWeddingId}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ action: 'clear_all' }),
                    });
                    setConfirmDialog(null);
                    await loadWorkspace(activeWeddingId);
                    showToast('All lists cleared!');
                  },
                })
              }
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-white/15 hover:bg-red-950/60 text-xs text-stone-300"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear Data
            </button>
            <button
              onClick={() =>
                setConfirmDialog({
                  title: 'Load Sample Demo Data?',
                  message: 'Replaces current lists with realistic Indian wedding sample data.',
                  onConfirm: async () => {
                    await fetch(`/api/weddings/${activeWeddingId}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ action: 'load_sample' }),
                    });
                    setConfirmDialog(null);
                    await loadWorkspace(activeWeddingId);
                    showToast('Sample wedding data loaded!');
                  },
                })
              }
              className="px-2.5 py-2 rounded-lg border border-white/15 hover:bg-white/10 text-xs text-stone-300"
              title="Reload Sample Data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
            <span className="truncate text-[#E8D8C3]">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-red-300 hover:text-white font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
        {workspace && activeTab === 'dashboard' && (
          <DashboardView
            data={workspace}
            stats={stats}
            setActiveTab={setActiveTab}
            onUpdateDetails={async (details) => {
              await fetch(`/api/weddings/${activeWeddingId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(details),
              });
              await loadWorkspace(activeWeddingId);
              showToast('Wedding details updated!');
            }}
          />
        )}
        {workspace && activeTab === 'guests' && (
          <GuestsView
            guests={workspace.guests}
            onCreate={(p) => apiMutate('guests', 'POST', undefined, p)}
            onUpdate={(id, p) => apiMutate('guests', 'PATCH', id, p)}
            onDelete={(id) => apiMutate('guests', 'DELETE', id)}
            showToast={showToast}
          />
        )}
        {workspace && activeTab === 'shopping' && (
          <ShoppingView
            shopping={workspace.shopping}
            onCreate={(p) => apiMutate('shopping', 'POST', undefined, p)}
            onUpdate={(id, p) => apiMutate('shopping', 'PATCH', id, p)}
            onDelete={(id) => apiMutate('shopping', 'DELETE', id)}
          />
        )}
        {workspace && activeTab === 'tasks' && (
          <TasksView
            tasks={workspace.tasks}
            onCreate={(p) => apiMutate('tasks', 'POST', undefined, p)}
            onUpdate={(id, p) => apiMutate('tasks', 'PATCH', id, p)}
            onDelete={(id) => apiMutate('tasks', 'DELETE', id)}
          />
        )}
        {workspace && activeTab === 'expenses' && (
          <ExpensesView
            expenses={workspace.expenses}
            totalBudget={workspace.weddingDetails.totalBudget}
            stats={stats}
            onUpdateBudget={async (totalBudget) => {
              await fetch(`/api/weddings/${activeWeddingId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ totalBudget }),
              });
              await loadWorkspace(activeWeddingId);
              showToast('Budget updated!');
            }}
            onCreate={(p) => apiMutate('expenses', 'POST', undefined, p)}
            onUpdate={(id, p) => apiMutate('expenses', 'PATCH', id, p)}
            onDelete={(id) => apiMutate('expenses', 'DELETE', id)}
          />
        )}
        {workspace && activeTab === 'gifts' && (
          <GiftsView
            gifts={workspace.gifts}
            onCreate={(p) => apiMutate('gifts', 'POST', undefined, p)}
            onUpdate={(id, p) => apiMutate('gifts', 'PATCH', id, p)}
            onDelete={(id) => apiMutate('gifts', 'DELETE', id)}
          />
        )}
      </main>

      {workspace && (
        <TeamInvitesModal
          open={inviteModalOpen}
          onClose={() => setInviteModalOpen(false)}
          weddingId={activeWeddingId}
          currentRole={workspace.role}
          members={workspace.members}
          invites={workspace.invites}
          onRefresh={() => loadWorkspace(activeWeddingId)}
          showToast={showToast}
        />
      )}

      {newWeddingOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreateWedding}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-[#E8D8C3]"
          >
            <h3 className="text-lg font-extrabold text-[#4A1023]">Create New Vivah Workspace</h3>
            <input
              required
              value={newCoupleName}
              onChange={(e) => setNewCoupleName(e.target.value)}
              placeholder="Couple Name (e.g. Rohan & Priya) *"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
            />
            <input
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
              placeholder="City / Venue"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
            />
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8D8C3] text-sm"
            />
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setNewWeddingOpen(false)}
                className="px-4 py-2 rounded-xl text-sm text-stone-600 hover:bg-stone-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#7A1C3A] text-white font-bold text-sm"
              >
                Create Workspace
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
