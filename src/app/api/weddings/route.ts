import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSessionUser } from '@/lib/auth';
import Wedding from '@/models/Wedding';
import { seedWeddingCollections } from '@/lib/wedding-seed';

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await connectDB();
  const weddings = await Wedding.find({ 'members.userId': session.userId })
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json({
    weddings: weddings.map((w) => {
      const member = w.members.find((m) => m.userId.toString() === session.userId);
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
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await connectDB();
    const body = await req.json();
    const coupleName = String(body.coupleName || '').trim();
    const weddingDate = String(body.weddingDate || '2027-02-18').trim();
    const city = String(body.city || 'Patna & Jaipur').trim();
    const totalBudget = Number(body.totalBudget) || 2500000;
    const withSampleData = body.withSampleData !== false;

    if (!coupleName) {
      return NextResponse.json({ error: 'Couple name is required.' }, { status: 400 });
    }

    const wedding = await Wedding.create({
      coupleName,
      weddingDate,
      city,
      totalBudget,
      plan: 'free',
      ownerId: session.userId,
      members: [{ userId: session.userId, role: 'owner', joinedAt: new Date() }],
    });

    if (withSampleData) {
      await seedWeddingCollections(wedding._id.toString());
    }

    return NextResponse.json(
      {
        wedding: {
          id: wedding._id.toString(),
          coupleName: wedding.coupleName,
          weddingDate: wedding.weddingDate,
          city: wedding.city,
          totalBudget: wedding.totalBudget,
          plan: wedding.plan,
          role: 'owner',
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Create wedding error:', err);
    return NextResponse.json({ error: 'Failed to create wedding workspace.' }, { status: 500 });
  }
}
