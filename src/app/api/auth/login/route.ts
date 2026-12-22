import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import User from '@/models/User';
import Wedding from '@/models/Wedding';
import WorkspaceInvite from '@/models/WorkspaceInvite';
import { verifyPassword, signSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const body = await req.json();
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    const inviteToken = body.inviteToken ? String(body.inviteToken).trim() : '';

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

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
        }
      }
    }

    const token = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    const res = NextResponse.json({
      user: { id: user._id.toString(), name: user.name, email: user.email, phone: user.phone },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 14,
    });

    return res;
  } catch (err) {
    console.error('Login error:', err);
    const msg = err instanceof Error ? err.message : 'Login failed.';
    const friendly = msg.includes('MONGODB_URI')
      ? 'Database is not configured (missing MONGODB_URI in environment variables).'
      : msg.includes('ECONNREFUSED') || msg.includes('Server selection timed out') || msg.includes('Mongo')
      ? `Database connection failed: ${msg}`
      : 'Login failed.';
    return NextResponse.json({ error: friendly }, { status: 500 });
  }
}
