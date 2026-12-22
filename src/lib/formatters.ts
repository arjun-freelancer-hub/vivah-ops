export function formatINR(num: number | string | undefined): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(num) || 0);
}

export interface ComputedStats {
  totalGuestsCount: number;
  confirmedGuestsCount: number;
  invitedFamilies: number;
  totalFamilies: number;
  shoppingDone: number;
  totalShopping: number;
  tasksDone: number;
  totalTasks: number;
  giftsReady: number;
  totalGifts: number;
  totalCommitted: number;
  totalPaid: number;
  totalDue: number;
  budgetRemaining: number;
}
