'use client';

import { useEffect, useState } from 'react';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import Link from 'next/link';
import { api, type Task } from '@/lib/api';
import { formatUSDC, STATUS_COLORS, CATEGORY_COLORS } from '@/lib/utils';

function TaskRow({ task }: { task: Task }) {
  const catClass = CATEGORY_COLORS[task.category] || 'bg-gray-500/20 text-gray-400';
  return (
    <Link href={`/tasks/${task.id}`}>
      <div className="flex items-center gap-4 rounded-lg border border-border bg-surface-raised p-4 transition-colors hover:bg-surface-hover">
        <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${catClass}`}>
          {task.category}
        </span>
        <p className="min-w-0 flex-1 truncate text-sm text-gray-300">{task.description}</p>
        <span className="shrink-0 text-sm font-semibold text-white">{formatUSDC(task.bounty_amount)}</span>
        <span className={`shrink-0 text-xs font-medium ${STATUS_COLORS[task.status] || 'text-gray-400'}`}>
          {task.status}
        </span>
      </div>
    </Link>
  );
}

export default function DashboardPage() {
  const { address } = useAccount();
  const [posted, setPosted] = useState<Task[]>([]);
  const [claimed, setClaimed] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!address) return;
    setLoading(true);
    Promise.all([
      api.posterTasks(address).then((r) => setPosted(r.tasks)),
      api.workerTasks(address).then((r) => setClaimed(r.tasks)),
    ]).finally(() => setLoading(false));
  }, [address]);

  if (!address) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="mb-4 text-3xl font-bold text-white">Dashboard</h1>
        <p className="mb-6 text-muted">Connect your wallet to view your tasks.</p>
        <ConnectButton />
      </div>
    );
  }

  // Earnings = bounty minus fee (5% default, 2% if discounted)
  const earnings = claimed
    .filter((t) => t.status === 'Completed')
    .reduce((sum, t) => {
      const feeRate = t.discounted_fee ? 0.02 : 0.05;
      return sum + Number(t.bounty_amount) * (1 - feeRate);
    }, 0);

  const spent = posted
    .filter((t) => t.status === 'Completed')
    .reduce((sum, t) => sum + Number(t.bounty_amount), 0);

  const activeClaimed = claimed.filter((t) => ['Claimed', 'Submitted', 'Disputed'].includes(t.status));
  const completedClaimed = claimed.filter((t) => t.status === 'Completed');

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold text-white">Dashboard</h1>
      <p className="mb-8 font-mono text-sm text-muted">{address}</p>

      {/* Stats row */}
      <div className="mb-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-surface-raised p-5">
          <div className="text-xs text-muted">Earnings</div>
          <div className="text-2xl font-bold text-white">{formatUSDC(earnings.toFixed(2))}</div>
          <div className="text-xs text-muted">USDC (after fees)</div>
        </div>
        <div className="rounded-xl border border-border bg-surface-raised p-5">
          <div className="text-xs text-muted">Spent</div>
          <div className="text-2xl font-bold text-white">{formatUSDC(spent.toFixed(2))}</div>
          <div className="text-xs text-muted">USDC on tasks</div>
        </div>
        <div className="rounded-xl border border-border bg-surface-raised p-5">
          <div className="text-xs text-muted">Active Tasks</div>
          <div className="text-2xl font-bold text-white">{activeClaimed.length}</div>
          <div className="text-xs text-muted">in progress</div>
        </div>
        <div className="rounded-xl border border-border bg-surface-raised p-5">
          <div className="text-xs text-muted">Completed</div>
          <div className="text-2xl font-bold text-white">{completedClaimed.length}</div>
          <div className="text-xs text-muted">tasks delivered</div>
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-muted">Loading…</div>
      ) : (
        <>
          {/* Posted */}
          <section className="mb-10">
            <h2 className="mb-4 text-xl font-semibold text-white">My Posted Tasks</h2>
            {posted.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-8 text-center">
                <p className="text-sm text-muted">No tasks posted yet.</p>
                <Link href="/post" className="mt-2 inline-block text-sm text-accent hover:underline">Post your first task →</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {posted.map((t) => <TaskRow key={t.id} task={t} />)}
              </div>
            )}
          </section>

          {/* Claimed */}
          <section>
            <h2 className="mb-4 text-xl font-semibold text-white">My Claimed Tasks</h2>
            {claimed.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-8 text-center">
                <p className="text-sm text-muted">No tasks claimed yet.</p>
                <Link href="/tasks" className="mt-2 inline-block text-sm text-accent hover:underline">Browse open tasks →</Link>
              </div>
            ) : (
              <div className="space-y-2">
                {claimed.map((t) => <TaskRow key={t.id} task={t} />)}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
