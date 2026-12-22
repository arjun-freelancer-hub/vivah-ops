import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import Guest from '@/models/Guest';
import Wedding from '@/models/Wedding';

type Ctx = { params: Promise<{ code: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  await connectDB();
  const { code } = await params;

  const guest = await Guest.findOne({ rsvpCode: code }).lean();
  if (!guest) {
    return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
  }

  const wedding = await Wedding.findById(guest.weddingId)
    .select('coupleName weddingDate city')
    .lean();

  return NextResponse.json({
    guest: {
      name: guest.name,
      side: guest.side,
      headcount: guest.headcount,
      status: guest.status,
      events: guest.events?.length ? guest.events : ['Shadi'],
      notes: guest.notes,
    },
    wedding: {
      coupleName: wedding?.coupleName || 'Vivah Celebration',
      weddingDate: wedding?.weddingDate || '',
      city: wedding?.city || '',
    },
  });
}

export async function POST(req: NextRequest, { params }: Ctx) {
  await connectDB();
  const { code } = await params;
  const body = await req.json();

  const status = body.status === 'Declined' ? 'Declined' : 'Confirmed';
  const headcount = Math.max(1, Math.min(25, Number(body.headcount) || 1));
  const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 500) : undefined;

  const update: Record<string, unknown> = { status, headcount };
  if (notes !== undefined) update.notes = notes;

  const guest = await Guest.findOneAndUpdate(
    { rsvpCode: code },
    { $set: update },
    { new: true }
  ).lean();

  if (!guest) {
    return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
  }

  return NextResponse.json({
    ok: true,
    guest: {
      name: guest.name,
      headcount: guest.headcount,
      status: guest.status,
      notes: guest.notes,
    },
  });
}
