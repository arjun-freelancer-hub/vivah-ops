import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSessionUser, requireWeddingAccess } from '@/lib/auth';
import Guest from '@/models/Guest';
import ShoppingItem from '@/models/ShoppingItem';
import Task from '@/models/Task';
import Expense from '@/models/Expense';
import Gift from '@/models/Gift';
import { clearWeddingCollections } from '@/lib/wedding-seed';
import { generateShortCode } from '@/lib/sample-data';

type Ctx = { params: Promise<{ weddingId: string }> };

export async function POST(req: NextRequest, { params }: Ctx) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { weddingId } = await params;
  await connectDB();

  const access = await requireWeddingAccess(weddingId, session.userId, 'planner');
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  try {
    const body = await req.json();
    if (!Array.isArray(body.guests) || !Array.isArray(body.expenses) || !Array.isArray(body.tasks)) {
      return NextResponse.json({ error: 'Invalid backup file format' }, { status: 400 });
    }

    await clearWeddingCollections(weddingId);

    if (body.weddingDetails) {
      if (body.weddingDetails.coupleName) access.wedding.coupleName = String(body.weddingDetails.coupleName);
      if (body.weddingDetails.weddingDate) access.wedding.weddingDate = String(body.weddingDetails.weddingDate);
      if (body.weddingDetails.city) access.wedding.city = String(body.weddingDetails.city);
      if (body.weddingDetails.totalBudget !== undefined) {
        access.wedding.totalBudget = Number(body.weddingDetails.totalBudget) || 0;
      }
      await access.wedding.save();
    }

    await Promise.all([
      body.guests.length
        ? Guest.insertMany(
            body.guests.map((g: Record<string, unknown>) => ({
              weddingId,
              name: String(g.name || 'Guest'),
              side: g.side || 'Mutual',
              headcount: Number(g.headcount) || 1,
              phone: String(g.phone || ''),
              address: String(g.address || ''),
              status: g.status || 'Pending',
              notes: String(g.notes || ''),
              rsvpCode: generateShortCode(5),
            }))
          )
        : Promise.resolve(),
      Array.isArray(body.shopping) && body.shopping.length
        ? ShoppingItem.insertMany(
            body.shopping.map((s: Record<string, unknown>) => ({
              weddingId,
              item: String(s.item || 'Item'),
              category: String(s.category || 'Rituals/Puja'),
              quantity: String(s.quantity || '1'),
              source: String(s.source || ''),
              buyer: String(s.buyer || ''),
              status: s.status || 'To Buy',
              notes: String(s.notes || ''),
            }))
          )
        : Promise.resolve(),
      body.tasks.length
        ? Task.insertMany(
            body.tasks.map((t: Record<string, unknown>) => ({
              weddingId,
              title: String(t.title || 'Task'),
              ceremony: String(t.ceremony || 'Wedding Day'),
              assignee: String(t.assignee || ''),
              deadline: String(t.deadline || ''),
              priority: t.priority || 'Medium',
              status: t.status || 'Not Started',
            }))
          )
        : Promise.resolve(),
      body.expenses.length
        ? Expense.insertMany(
            body.expenses.map((e: Record<string, unknown>) => ({
              weddingId,
              category: String(e.category || 'Venue'),
              vendor: String(e.vendor || 'Vendor'),
              bookedBy: String(e.bookedBy || ''),
              totalCost: Number(e.totalCost) || 0,
              paidAmount: Number(e.paidAmount) || 0,
              notes: String(e.notes || ''),
            }))
          )
        : Promise.resolve(),
      Array.isArray(body.gifts) && body.gifts.length
        ? Gift.insertMany(
            body.gifts.map((gf: Record<string, unknown>) => ({
              weddingId,
              recipient: String(gf.recipient || 'Recipient'),
              relation: String(gf.relation || 'Guests'),
              giftItem: String(gf.giftItem || 'Gift'),
              occasion: String(gf.occasion || 'Reception'),
              status: gf.status || 'Pending',
            }))
          )
        : Promise.resolve(),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Import error:', err);
    return NextResponse.json({ error: 'Failed to restore backup' }, { status: 500 });
  }
}
