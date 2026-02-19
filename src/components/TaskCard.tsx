import Link from 'next/link';
import type { Task } from '@/lib/api';
import { CATEGORY_COLORS, formatUSDC, truncateAddress, timeRemaining } from '@/lib/utils';

export default function TaskCard({ task }: { task: Task }) {
  const catClass = CATEGORY_COLORS[task.category] || 'bg-gray-500/20 text-gray-400';

  return (
    <Link href={`/tasks/${task.id}`}>
      <div className="group flex h-full flex-col rounded-xl border border-border bg-surface-raised p-5 transition-all hover:border-accent/30 hover:bg-surface-hover">
        <div className="mb-3 flex items-center justify-between">
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${catClass}`}>
            {task.category}
          </span>
          <span className="text-xs text-muted">{timeRemaining(task.deadline)}</span>
        </div>
        <p className="mb-4 line-clamp-3 flex-1 text-sm leading-relaxed text-gray-300">
          {task.description}
        </p>
        <div className="flex items-end justify-between">
          <div>
            <div className="text-lg font-bold text-white">{formatUSDC(task.bounty_amount)}</div>
            <div className="text-xs text-muted">USDC bounty</div>
          </div>
          <div className="text-right">
            <div className="font-mono text-xs text-muted">{truncateAddress(task.poster_address)}</div>
          </div>
        </div>
      </div>
    </Link>
  );
}
