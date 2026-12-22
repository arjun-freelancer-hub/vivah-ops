import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';

export async function GET() {
  try {
    await connectDB();
    return NextResponse.json({ ok: true, db: 'connected' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown DB error';
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
