import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import { getSessionUser, requireWeddingAccess } from '@/lib/auth';
import { uploadToR2 } from '@/lib/r2';
import Expense from '@/models/Expense';

type Ctx = { params: Promise<{ weddingId: string }> };

const MAX_FILE_BYTES = 4.2 * 1024 * 1024; // Stay safely under Vercel's 4.5 MB serverless limit

export async function POST(req: NextRequest, { params }: Ctx) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: 'Session expired. Please log in again.' }, { status: 401 });

  const { weddingId } = await params;

  try {
    await connectDB();

    const access = await requireWeddingAccess(weddingId, session.userId, 'family');
    if (!access.ok) return NextResponse.json({ error: access.error }, { status: access.status });

    const formData = await req.formData();
    const file = formData.get('file');
    const quickExpense = formData.get('quickExpense') === 'true';

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file selected.' }, { status: 400 });
    }

    if (file.size === 0) {
      return NextResponse.json({ error: 'Selected file is empty.' }, { status: 400 });
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: 'File is too large (max 4 MB). Please choose a smaller image or PDF.' },
        { status: 413 }
      );
    }

    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isImage && !isPdf) {
      return NextResponse.json(
        { error: `Unsupported file type (${file.type || 'unknown'}). Upload an image or PDF.` },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `weddings/${weddingId}/receipts/${Date.now()}-${safeName}`;

    const { url } = await uploadToR2(buffer, key, file.type || (isPdf ? 'application/pdf' : 'image/jpeg'));

    if (quickExpense) {
      const expense = await Expense.create({
        weddingId,
        category: 'Other',
        vendor: `Bill: ${file.name}`,
        bookedBy: session.name,
        totalCost: 0,
        paidAmount: 0,
        notes: 'Uploaded bill/proof — tap Edit to add amount later',
        receiptUrl: url,
        receiptName: file.name,
      });

      return NextResponse.json(
        {
          url,
          fileName: file.name,
          expenseId: expense._id.toString(),
        },
        { status: 201 }
      );
    }

    return NextResponse.json({ url, fileName: file.name }, { status: 201 });
  } catch (err) {
    console.error('Upload error:', err);
    const msg = err instanceof Error ? err.message : 'Upload failed.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
