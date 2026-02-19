export function truncateAddress(addr: string) {
  if (!addr) return '';
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export function timeRemaining(deadline: string | null): string {
  if (!deadline) return 'No deadline';
  // Deadline may be a unix timestamp (seconds) or ISO string
  const ts = Number(deadline);
  const deadlineMs = ts > 1e12 ? ts : ts > 0 ? ts * 1000 : new Date(deadline).getTime();
  if (isNaN(deadlineMs)) return 'No deadline';
  const diff = deadlineMs - Date.now();
  if (diff <= 0) return 'Expired';
  const hours = Math.floor(diff / 3600000);
  if (hours < 24) return `${hours}h left`;
  const days = Math.floor(hours / 24);
  return `${days}d left`;
}

export const CATEGORIES = [
  'Writing', 'Code', 'Research', 'Data', 'Creative', 'Verification', 'Physical/IRL',
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Writing: 'bg-purple-500/20 text-purple-400',
  Code: 'bg-cyan-500/20 text-cyan-400',
  Research: 'bg-amber-500/20 text-amber-400',
  Data: 'bg-green-500/20 text-green-400',
  Creative: 'bg-pink-500/20 text-pink-400',
  Verification: 'bg-blue-500/20 text-blue-400',
  'Physical/IRL': 'bg-orange-500/20 text-orange-400',
};

export function formatUSDC(amount: string | number) {
  return `$${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const STATUS_COLORS: Record<string, string> = {
  Open: 'text-green-400',
  Claimed: 'text-yellow-400',
  Submitted: 'text-blue-400',
  Completed: 'text-emerald-400',
  Disputed: 'text-red-400',
  Cancelled: 'text-gray-500',
};
