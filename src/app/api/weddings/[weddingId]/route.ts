import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSessionUser, requireWeddingAccess } from '@/lib/auth';
import Guest from '@/models/Guest';
import ShoppingItem from '@/models/ShoppingItem';
import Task from '@/models/Task';
import Expense from '@/models/Expense';
import Gift from '@/models/Gift';
import WorkspaceInvite from '@/models/WorkspaceInvite';
import User from '@/models/User';
import { clearWeddingCollections, seedWeddingCollections } from '@/lib/wedding-seed';

type Ctx = { params: Promise<{ weddingId: string }> };

function serializeDoc<T extends { _id: unknown }>(doc: T) {
  const { _id, ...rest } = doc as T & Record<string, unknown>;
  return { id: String(_id), ...rest };
}

export async function GET(_req: NextRequest, { params }: Ctx) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { weddingId } = await params;
  await connectDB();

  const access = await requireWeddingAccess(weddingId, session.userId, 'viewer');
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const [guests, shopping, tasks, expenses, gifts, invites] = await Promise.all([
    Guest.find({ weddingId }).sort({ createdAt: -1 }).lean(),
    ShoppingItem.find({ weddingId }).sort({ createdAt: -1 }).lean(),
    Task.find({ weddingId }).sort({ createdAt: -1 }).lean(),
    Expense.find({ weddingId }).sort({ createdAt: -1 }).lean(),
    Gift.find({ weddingId }).sort({ createdAt: -1 }).lean(),
    WorkspaceInvite.find({ weddingId, status: 'pending' }).sort({ createdAt: -1 }).lean(),
  ]);

  const memberUserIds = access.wedding.members.map((m) => m.userId);
  const users = await User.find({ _id: { $in: memberUserIds } })
    .select('name email phone')
    .lean();
  const userMap = new Map(users.map((u) => [u._id.toString(), u]));

  const members = access.wedding.members.map((m) => {
    const u = userMap.get(m.userId.toString());
    return {
      userId: m.userId.toString(),
      role: m.role,
      joinedAt: m.joinedAt,
      name: u?.name || 'Member',
      email: u?.email || '',
    };
  });

  return NextResponse.json({
    role: access.role,
    weddingDetails: {
      id: access.wedding._id.toString(),
      coupleName: access.wedding.coupleName,
      weddingDate: access.wedding.weddingDate,
      city: access.wedding.city,
      totalBudget: access.wedding.totalBudget,
      plan: access.wedding.plan,
    },
    guests: guests.map(serializeDoc),
    shopping: shopping.map(serializeDoc),
    tasks: tasks.map(serializeDoc),
    expenses: expenses.map(serializeDoc),
    gifts: gifts.map(serializeDoc),
    members,
    invites: invites.map(serializeDoc),
  });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { weddingId } = await params;
  await connectDB();

  const access = await requireWeddingAccess(weddingId, session.userId, 'family');
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const body = await req.json();

  if (body.action === 'clear_all') {
    if (access.role !== 'owner' && access.role !== 'planner') {
      return NextResponse.json({ error: 'Only owner or planner can clear all data' }, { status: 403 });
    }
    await clearWeddingCollections(weddingId);
    return NextResponse.json({ ok: true });
  }

  if (body.action === 'load_sample') {
    if (access.role !== 'owner' && access.role !== 'planner') {
      return NextResponse.json({ error: 'Only owner or planner can load sample data' }, { status: 403 });
    }
    await clearWeddingCollections(weddingId);
    await seedWeddingCollections(weddingId);
    return NextResponse.json({ ok: true });
  }

  if (typeof body.coupleName === 'string' && body.coupleName.trim()) {
    access.wedding.coupleName = body.coupleName.trim();
  }
  if (typeof body.weddingDate === 'string' && body.weddingDate.trim()) {
    access.wedding.weddingDate = body.weddingDate.trim();
  }
  if (typeof body.city === 'string') {
    access.wedding.city = body.city.trim();
  }
  if (body.totalBudget !== undefined) {
    access.wedding.totalBudget = Math.max(0, Number(body.totalBudget) || 0);
  }

  await access.wedding.save();

  return NextResponse.json({
    weddingDetails: {
      id: access.wedding._id.toString(),
      coupleName: access.wedding.coupleName,
      weddingDate: access.wedding.weddingDate,
      city: access.wedding.city,
      totalBudget: access.wedding.totalBudget,
      plan: access.wedding.plan,
    },
  });
}
