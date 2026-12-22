import { NextRequest, NextResponse } from 'next/server';
import type { Model } from 'mongoose';
import { connectDB } from '@/lib/mongodb';
import { getSessionUser, requireWeddingAccess } from '@/lib/auth';

function serialize(doc: { toObject?: () => Record<string, unknown>; _id: unknown }) {
  const raw = doc.toObject ? doc.toObject() : (doc as Record<string, unknown>);
  const { _id, ...rest } = raw;
  return { id: String(_id), ...rest };
}

export function createCollectionHandlers<T>(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: Model<any>,
  prepareCreate: (body: Record<string, unknown>) => Partial<T>,
  prepareUpdate: (body: Record<string, unknown>) => Partial<T>
) {
  async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ weddingId: string }> }
  ) {
    const session = await getSessionUser();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { weddingId } = await params;
    await connectDB();

    const access = await requireWeddingAccess(weddingId, session.userId, 'family');
    if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

    try {
      const body = await req.json();
      const payload = prepareCreate(body);
      const created = await model.create({ ...payload, weddingId });
      return NextResponse.json({ item: serialize(created) }, { status: 201 });
    } catch (err) {
      console.error('Create item error:', err);
      return NextResponse.json({ error: 'Failed to create record' }, { status: 400 });
    }
  }

  async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ weddingId: string; id: string }> }
  ) {
    const session = await getSessionUser();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { weddingId, id } = await params;
    await connectDB();

    const access = await requireWeddingAccess(weddingId, session.userId, 'family');
    if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

    try {
      const body = await req.json();
      const payload = prepareUpdate(body);
      const updated = await model.findOneAndUpdate(
        { _id: id, weddingId },
        { $set: payload },
        { new: true, runValidators: true }
      );
      if (!updated) return NextResponse.json({ error: 'Record not found' }, { status: 404 });
      return NextResponse.json({ item: serialize(updated) });
    } catch (err) {
      console.error('Update item error:', err);
      return NextResponse.json({ error: 'Failed to update record' }, { status: 400 });
    }
  }

  async function DELETE(
    _req: NextRequest,
    { params }: { params: Promise<{ weddingId: string; id: string }> }
  ) {
    const session = await getSessionUser();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { weddingId, id } = await params;
    await connectDB();

    const access = await requireWeddingAccess(weddingId, session.userId, 'family');
    if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

    const deleted = await model.findOneAndDelete({ _id: id, weddingId });
    if (!deleted) return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    return NextResponse.json({ ok: true });
  }

  return { POST, PATCH, DELETE };
}
