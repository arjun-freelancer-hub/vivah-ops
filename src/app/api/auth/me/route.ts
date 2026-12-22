import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSessionUser } from '@/lib/auth';
import User from '@/models/User';
import Wedding from '@/models/Wedding';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ user: null, weddings: [] }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.userId).select('-passwordHash');
    if (!user) {
      return NextResponse.json({ user: null, weddings: [] }, { status: 401 });
    }

    const weddings = await Wedding.find({ 'members.userId': user._id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        phone: user.phone || '',
      },
      weddings: weddings.map((w) => {
        const member = w.members.find((m) => m.userId.toString() === user._id.toString());
        return {
          id: w._id.toString(),
          coupleName: w.coupleName,
          weddingDate: w.weddingDate,
          city: w.city,
          totalBudget: w.totalBudget,
          plan: w.plan,
          role: member?.role || 'viewer',
        };
      }),
    });
  } catch (err) {
    console.error('Auth me error:', err);
    return NextResponse.json({ error: 'Failed to load profile' }, { status: 500 });
  }
}
