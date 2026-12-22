import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Wedding from '@/models/Wedding';
import WorkspaceInvite from '@/models/WorkspaceInvite';
import { hashPassword, signSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';
import { seedWeddingCollections } from '@/lib/wedding-seed';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const phone = String(body.phone || '').trim();
    const inviteToken = body.inviteToken ? String(body.inviteToken).trim() : '';
    const coupleName = String(body.coupleName || '').trim();

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: 'Name, valid email, and password (min 6 chars) are required.' },
        { status: 400 }
      );
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({ name, email, passwordHash, phone });

    let joinedWeddingId: string | null = null;

    if (inviteToken) {
      const invite = await WorkspaceInvite.findOne({ token: inviteToken, status: 'pending' });
      if (invite && invite.expiresAt > new Date()) {
        const wedding = await Wedding.findById(invite.weddingId);
        if (wedding) {
          const alreadyMember = wedding.members.some(
            (m) => m.userId.toString() === user._id.toString()
          );
          if (!alreadyMember) {
            wedding.members.push({ userId: user._id, role: invite.role, joinedAt: new Date() });
            await wedding.save();
          }
          invite.status = 'accepted';
          await invite.save();
          joinedWeddingId = wedding._id.toString();
        }
      }
    }

    if (!joinedWeddingId) {
      const defaultWedding = await Wedding.create({
        coupleName: coupleName || `${name.split(' ')[0]}'s Vivah`,
        weddingDate: '2027-02-18',
        city: 'Patna & Jaipur',
        totalBudget: 2500000,
        plan: 'free',
        ownerId: user._id,
        members: [{ userId: user._id, role: 'owner', joinedAt: new Date() }],
      });
      await seedWeddingCollections(defaultWedding._id.toString());
      joinedWeddingId = defaultWedding._id.toString();
    }

    const token = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    const res = NextResponse.json(
      {
        user: { id: user._id.toString(), name: user.name, email: user.email, phone: user.phone },
        defaultWeddingId: joinedWeddingId,
      },
      { status: 201 }
    );

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 14,
    });

    return res;
  } catch (err) {
    console.error('Register error:', err);
    const msg = err instanceof Error ? err.message : 'Failed to create account.';
    const friendly = msg.includes('MONGODB_URI')
      ? 'Database is not configured (missing MONGODB_URI in environment variables).'
      : msg.includes('ECONNREFUSED') || msg.includes('Server selection timed out') || msg.includes('Mongo')
      ? `Database connection failed: ${msg}`
      : 'Failed to create account.';
    return NextResponse.json({ error: friendly }, { status: 500 });
  }
}
