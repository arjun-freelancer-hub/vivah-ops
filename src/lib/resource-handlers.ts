import Guest from '@/models/Guest';
import ShoppingItem from '@/models/ShoppingItem';
import Task from '@/models/Task';
import Expense from '@/models/Expense';
import Gift from '@/models/Gift';
import { createCollectionHandlers } from '@/lib/crud-handler';
import { generateShortCode } from '@/lib/id';

export const guestHandlers = createCollectionHandlers(
  Guest,
  (body) => ({
    name: String(body.name || '').trim(),
    side: body.side || 'Mutual',
    headcount: Math.max(1, Number(body.headcount) || 1),
    phone: String(body.phone || '').trim(),
    address: String(body.address || '').trim(),
    status: body.status || 'Pending',
    events: Array.isArray(body.events) && body.events.length > 0 ? body.events.map(String) : ['Shadi'],
    notes: String(body.notes || '').trim(),
    rsvpCode: generateShortCode(5),
  }),
  (body) => {
    const update: Record<string, unknown> = {};
    if (body.name !== undefined) update.name = String(body.name).trim();
    if (body.side !== undefined) update.side = body.side;
    if (body.headcount !== undefined) update.headcount = Math.max(1, Number(body.headcount) || 1);
    if (body.phone !== undefined) update.phone = String(body.phone).trim();
    if (body.address !== undefined) update.address = String(body.address).trim();
    if (body.status !== undefined) update.status = body.status;
    if (Array.isArray(body.events)) update.events = body.events.map(String);
    if (body.notes !== undefined) update.notes = String(body.notes).trim();
    return update;
  }
);

export const shoppingHandlers = createCollectionHandlers(
  ShoppingItem,
  (body) => ({
    item: String(body.item || '').trim(),
    category: String(body.category || 'Rituals/Puja').trim(),
    quantity: String(body.quantity || '1').trim(),
    source: String(body.source || '').trim(),
    buyer: String(body.buyer || '').trim(),
    status: body.status || 'To Buy',
    notes: String(body.notes || '').trim(),
  }),
  (body) => {
    const update: Record<string, unknown> = {};
    for (const key of ['item', 'category', 'quantity', 'source', 'buyer', 'status', 'notes']) {
      if (body[key] !== undefined) update[key] = String(body[key]).trim();
    }
    return update;
  }
);

export const taskHandlers = createCollectionHandlers(
  Task,
  (body) => ({
    title: String(body.title || '').trim(),
    ceremony: String(body.ceremony || 'Wedding Day').trim(),
    assignee: String(body.assignee || '').trim(),
    deadline: String(body.deadline || '').trim(),
    priority: body.priority || 'Medium',
    status: body.status || 'Not Started',
  }),
  (body) => {
    const update: Record<string, unknown> = {};
    for (const key of ['title', 'ceremony', 'assignee', 'deadline', 'priority', 'status']) {
      if (body[key] !== undefined) update[key] = String(body[key]).trim();
    }
    return update;
  }
);

export const expenseHandlers = createCollectionHandlers(
  Expense,
  (body) => ({
    category: String(body.category || 'Venue').trim(),
    vendor: String(body.vendor || 'Uploaded Bill / Receipt').trim(),
    bookedBy: String(body.bookedBy || '').trim(),
    totalCost: Math.max(0, Number(body.totalCost) || 0),
    paidAmount: Math.max(0, Number(body.paidAmount) || 0),
    notes: String(body.notes || '').trim(),
    receiptUrl: String(body.receiptUrl || '').trim(),
    receiptName: String(body.receiptName || '').trim(),
  }),
  (body) => {
    const update: Record<string, unknown> = {};
    if (body.category !== undefined) update.category = String(body.category).trim();
    if (body.vendor !== undefined) update.vendor = String(body.vendor).trim();
    if (body.bookedBy !== undefined) update.bookedBy = String(body.bookedBy).trim();
    if (body.totalCost !== undefined) update.totalCost = Math.max(0, Number(body.totalCost) || 0);
    if (body.paidAmount !== undefined) update.paidAmount = Math.max(0, Number(body.paidAmount) || 0);
    if (body.notes !== undefined) update.notes = String(body.notes).trim();
    if (body.receiptUrl !== undefined) update.receiptUrl = String(body.receiptUrl).trim();
    if (body.receiptName !== undefined) update.receiptName = String(body.receiptName).trim();
    return update;
  }
);

export const giftHandlers = createCollectionHandlers(
  Gift,
  (body) => ({
    recipient: String(body.recipient || '').trim(),
    relation: String(body.relation || 'Guests').trim(),
    giftItem: String(body.giftItem || '').trim(),
    occasion: String(body.occasion || 'Reception').trim(),
    status: body.status || 'Pending',
  }),
  (body) => {
    const update: Record<string, unknown> = {};
    for (const key of ['recipient', 'relation', 'giftItem', 'occasion', 'status']) {
      if (body[key] !== undefined) update[key] = String(body[key]).trim();
    }
    return update;
  }
);
