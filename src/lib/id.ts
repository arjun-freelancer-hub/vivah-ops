import crypto from 'crypto';
import Guest from '@/models/Guest';
import ShoppingItem from '@/models/ShoppingItem';
import Task from '@/models/Task';
import Expense from '@/models/Expense';
import Gift from '@/models/Gift';

export function generateShortCode(bytes = 5): string {
  return crypto.randomBytes(bytes).toString('hex');
}

export async function clearWeddingCollections(weddingId: string) {
  await Promise.all([
    Guest.deleteMany({ weddingId }),
    ShoppingItem.deleteMany({ weddingId }),
    Task.deleteMany({ weddingId }),
    Expense.deleteMany({ weddingId }),
    Gift.deleteMany({ weddingId }),
  ]);
}
