export type MemberRole = 'owner' | 'planner' | 'family' | 'viewer';

export interface WeddingSummary {
  id: string;
  coupleName: string;
  weddingDate: string;
  city: string;
  totalBudget: number;
  plan: 'free' | 'pro' | 'royal';
  role: MemberRole;
}

export interface GuestRecord {
  id: string;
  name: string;
  side: 'Groom' | 'Bride' | 'Mutual';
  headcount: number;
  phone: string;
  address: string;
  status: 'Pending' | 'Card Printed' | 'Invited' | 'Confirmed' | 'Declined';
  events?: string[];
  notes: string;
  rsvpCode?: string;
}

export interface ShoppingRecord {
  id: string;
  item: string;
  category: string;
  quantity: string;
  source: string;
  buyer: string;
  status: 'To Buy' | 'Ordered' | 'Picked Up';
  notes: string;
}

export interface TaskRecord {
  id: string;
  title: string;
  ceremony: string;
  assignee: string;
  deadline: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Not Started' | 'In Progress' | 'Completed';
}

export interface ExpenseRecord {
  id: string;
  category: string;
  vendor: string;
  bookedBy: string;
  totalCost: number;
  paidAmount: number;
  notes: string;
  receiptUrl?: string;
  receiptName?: string;
}

export interface GiftRecord {
  id: string;
  recipient: string;
  relation: string;
  giftItem: string;
  occasion: string;
  status: 'Pending' | 'Purchased' | 'Wrapped' | 'Given';
}

export interface MemberRecord {
  userId: string;
  role: MemberRole;
  joinedAt: string;
  name: string;
  email: string;
}

export interface InviteRecord {
  id: string;
  email: string;
  role: 'planner' | 'family' | 'viewer';
  token: string;
  status: 'pending' | 'accepted' | 'revoked';
  expiresAt: string;
}

export interface WeddingWorkspaceData {
  role: MemberRole;
  weddingDetails: {
    id: string;
    coupleName: string;
    weddingDate: string;
    city: string;
    totalBudget: number;
    plan: 'free' | 'pro' | 'royal';
  };
  guests: GuestRecord[];
  shopping: ShoppingRecord[];
  tasks: TaskRecord[];
  expenses: ExpenseRecord[];
  gifts: GiftRecord[];
  members: MemberRecord[];
  invites: InviteRecord[];
}
