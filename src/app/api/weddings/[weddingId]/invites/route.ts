import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSessionUser, requireWeddingAccess } from '@/lib/auth';
import WorkspaceInvite from '@/models/WorkspaceInvite';
import { generateShortCode } from '@/lib/sample-data';

type Ctx = { params: Promise<{ weddingId: string }> };

export async function POST(req: NextRequest, { params }: Ctx) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { weddingId } = await params;
  await connectDB();

  const access = await requireWeddingAccess(weddingId, session.userId, 'planner');
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const body = await req.json();
  const email = String(body.email || '').trim().toLowerCase();
  const role = ['planner', 'family', 'viewer'].includes(body.role) ? body.role : 'family';

  if (!email || !email.includes('@')) {
    return NextResponse.json({ error: 'Valid email address is required' }, { status: 400 });
  }

  const token = generateShortCode(16);
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 days

  const invite = await WorkspaceInvite.create({
    weddingId,
    email,
    role,
    token,
    invitedBy: session.userId,
    status: 'pending',
    expiresAt,
  });

  return NextResponse.json(
    {
      invite: {
        id: invite._id.toString(),
        email: invite.email,
        role: invite.role,
        token: invite.token,
        status: invite.status,
        expiresAt: invite.expiresAt,
      },
    },
    { status: 201 }
  );
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { weddingId } = await params;
  await connectDB();

  const access = await requireWeddingAccess(weddingId, session.userId, 'owner');
  if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

  const { searchParams } = new URL(req.url);
  const inviteId = searchParams.get('inviteId');
  const memberId = searchParams.get('memberId');

  if (inviteId) {
    await WorkspaceInvite.findOneAndUpdate(
      { _id: inviteId, weddingId },
      { status: 'revoked' }
    );
    return NextResponse.json({ ok: true });
  }

  if (memberId && memberId !== session.userId) {
    access.wedding.members = access.wedding.members.filter(
      (m) => m.userId.toString() !== memberId
    );
    await access.wedding.save();
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Nothing to remove' }, { status: 400 });
}
