import Guest from '@/models/Guest';
import ShoppingItem from '@/models/ShoppingItem';
import Task from '@/models/Task';
import Expense from '@/models/Expense';
import Gift from '@/models/Gift';
import { SAMPLE_WEDDING_SEED, generateShortCode } from '@/lib/sample-data';

export async function seedWeddingCollections(weddingId: string) {
  await Promise.all([
    Guest.insertMany(
      SAMPLE_WEDDING_SEED.guests.map((g) => ({
        ...g,
        weddingId,
        rsvpCode: generateShortCode(5),
      }))
    ),
    ShoppingItem.insertMany(
      SAMPLE_WEDDING_SEED.shopping.map((s) => ({ ...s, weddingId }))
    ),
    Task.insertMany(
      SAMPLE_WEDDING_SEED.tasks.map((t) => ({ ...t, weddingId }))
    ),
    Expense.insertMany(
      SAMPLE_WEDDING_SEED.expenses.map((e) => ({ ...e, weddingId }))
    ),
    Gift.insertMany(
      SAMPLE_WEDDING_SEED.gifts.map((gf) => ({ ...gf, weddingId }))
    ),
  ]);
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
