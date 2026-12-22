import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import WorkspaceInvite from '@/models/WorkspaceInvite';
import Wedding from '@/models/Wedding';
import User from '@/models/User';

type Ctx = { params: Promise<{ token: string }> };

export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    await connectDB();
    const { token } = await params;
    const invite = await WorkspaceInvite.findOne({ token }).lean();
    if (!invite) {
      return NextResponse.json({ error: 'Invite link not found' }, { status: 404 });
    }

    const [wedding, inviter] = await Promise.all([
      Wedding.findById(invite.weddingId).select('coupleName weddingDate city').lean(),
      User.findById(invite.invitedBy).select('name').lean(),
    ]);

    const expired = new Date(invite.expiresAt) < new Date();

    return NextResponse.json({
      invite: {
        email: invite.email,
        role: invite.role,
        status: expired && invite.status === 'pending' ? 'expired' : invite.status,
        coupleName: wedding?.coupleName || 'Vivah Workspace',
        weddingDate: wedding?.weddingDate || '',
        city: wedding?.city || '',
        inviterName: inviter?.name || 'Wedding Host',
      },
    });
  } catch (err) {
    console.error('Get invite error:', err);
    return NextResponse.json({ error: 'Failed to load invite' }, { status: 500 });
  }
}
