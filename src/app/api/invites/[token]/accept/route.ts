import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSessionUser } from '@/lib/auth';
import WorkspaceInvite from '@/models/WorkspaceInvite';
import Wedding from '@/models/Wedding';
import mongoose from 'mongoose';

type Ctx = { params: Promise<{ token: string }> };

export async function POST(_req: NextRequest, { params }: Ctx) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Please log in or create an account first.' }, { status: 401 });
  }

  await connectDB();
  const { token } = await params;

  const invite = await WorkspaceInvite.findOne({ token, status: 'pending' });
  if (!invite) {
    return NextResponse.json({ error: 'Invite is invalid or already used.' }, { status: 404 });
  }
  if (invite.expiresAt < new Date()) {
    return NextResponse.json({ error: 'Invite has expired.' }, { status: 410 });
  }

  const wedding = await Wedding.findById(invite.weddingId);
  if (!wedding) {
    return NextResponse.json({ error: 'Wedding workspace no longer exists.' }, { status: 404 });
  }

  const alreadyMember = wedding.members.some(
    (m) => m.userId.toString() === session.userId
  );

  if (!alreadyMember) {
    wedding.members.push({
      userId: new mongoose.Types.ObjectId(session.userId),
      role: invite.role,
      joinedAt: new Date(),
    });
    await wedding.save();
  }

  invite.status = 'accepted';
  await invite.save();

  return NextResponse.json({ ok: true, weddingId: wedding._id.toString() });
}
