'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAccount, useSignMessage } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { api, type Task } from '@/lib/api';
import { truncateAddress, CATEGORY_COLORS, formatUSDC, STATUS_COLORS } from '@/lib/utils';

export default function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [proofHash, setProofHash] = useState('');
  const [acting, setActing] = useState(false);

  const load = () => {
    api.task(id).then(({ task }) => setTask(task)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(load, [id]);

  const act = async (fn: () => Promise<any>) => {
    setActing(true);
    try { await fn(); load(); } catch (e: any) { alert(e.message); } finally { setActing(false); }
  };

  if (loading) return <div className="py-20 text-center text-muted">Loading…</div>;
  if (!task) return <div className="py-20 text-center text-muted">Task not found</div>;

  const isPoster = address?.toLowerCase() === task.poster_address?.toLowerCase();
  const isWorker = address?.toLowerCase() === task.worker_address?.toLowerCase();
  const catClass = CATEGORY_COLORS[task.category] || 'bg-gray-500/20 text-gray-400';

  // Check if deadline has passed (deadline stored as unix timestamp)
  const deadlineMs = task.deadline ? Number(task.deadline) * 1000 : null;
  const isExpired = deadlineMs ? Date.now() > deadlineMs : false;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <button onClick={() => router.push('/tasks')} className="mb-6 text-sm text-muted transition-colors hover:text-white">
        ← Back to tasks
      </button>

      <div className="rounded-xl border border-border bg-surface-raised p-8">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${catClass}`}>{task.category}</span>
          <span className={`text-sm font-medium ${STATUS_COLORS[task.status] || 'text-gray-400'}`}>
            {task.status}
          </span>
          {task.discounted_fee ? (
            <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">2% fee</span>
          ) : null}
        </div>

        <p className="mb-6 whitespace-pre-wrap text-base leading-relaxed text-gray-200">{task.description}</p>

        {task.proof_hash && (
          <div className="mb-6 rounded-lg border border-border bg-surface p-4">
            <div className="mb-1 text-xs text-muted">Submitted Proof</div>
            <p className="break-all font-mono text-sm text-gray-300">{task.proof_hash}</p>
          </div>
        )}

        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <div className="text-xs text-muted">Bounty</div>
            <div className="text-lg font-bold text-white">{formatUSDC(task.bounty_amount)}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Deadline</div>
            <div className="text-sm text-gray-300">
              {deadlineMs ? new Date(deadlineMs).toLocaleDateString() : 'None'}
              {isExpired && <span className="ml-1 text-red-400">(expired)</span>}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted">Poster</div>
            <div className="font-mono text-sm text-gray-300">{truncateAddress(task.poster_address)}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Worker</div>
            <div className="font-mono text-sm text-gray-300">{task.worker_address ? truncateAddress(task.worker_address) : '—'}</div>
          </div>
        </div>

        {/* Actions */}
        {!address ? (
          <div className="rounded-lg border border-border bg-surface p-4 text-center">
            <p className="mb-3 text-sm text-muted">Connect wallet to interact</p>
            <ConnectButton />
          </div>
        ) : (
          <div className="space-y-3">
            {/* Open task: anyone can claim, poster can cancel */}
            {task.status === 'Open' && !isPoster && (
              <button
                disabled={acting}
                onClick={() => act(() => api.claimTask(id, address, signMessageAsync))}
                className="w-full rounded-lg bg-accent py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-dim disabled:opacity-50"
              >
                {acting ? 'Claiming…' : 'Claim This Task'}
              </button>
            )}

            {task.status === 'Open' && isPoster && (
              <button
                disabled={acting}
                onClick={() => act(() => api.cancelTask(id, address, signMessageAsync))}
                className="w-full rounded-lg border border-border bg-surface py-3 text-sm font-semibold text-gray-300 transition-colors hover:bg-surface-hover disabled:opacity-50"
              >
                {acting ? 'Cancelling…' : 'Cancel & Refund'}
              </button>
            )}

            {/* Claimed: worker can submit or abandon, poster can reclaim if expired */}
            {task.status === 'Claimed' && isWorker && (
              <>
                <div>
                  <label className="mb-2 block text-xs text-muted">Submit proof (IPFS hash, URL, or description)</label>
                  <input
                    value={proofHash}
                    onChange={(e) => setProofHash(e.target.value)}
                    placeholder="QmXyz... or https://..."
                    className="mb-3 w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent"
                  />
                  <button
                    disabled={acting || !proofHash}
                    onClick={() => act(() => api.submitTask(id, proofHash, address, signMessageAsync))}
                    className="w-full rounded-lg bg-accent py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-dim disabled:opacity-50"
                  >
                    {acting ? 'Submitting…' : 'Submit Work'}
                  </button>
                </div>
                <button
                  disabled={acting}
                  onClick={() => {
                    if (confirm('Abandon this task? You will lose 50% of your stake.')) {
                      act(() => api.abandonTask(id, address, signMessageAsync));
                    }
                  }}
                  className="w-full rounded-lg border border-red-500/30 bg-red-500/10 py-3 text-sm font-semibold text-red-400 transition-colors hover:bg-red-500/20 disabled:opacity-50"
                >
                  {acting ? 'Abandoning…' : 'Abandon Task (50% stake penalty)'}
                </button>
              </>
            )}

            {task.status === 'Claimed' && isPoster && isExpired && (
              <button
                disabled={acting}
                onClick={() => act(() => api.reclaimTask(id, address, signMessageAsync))}
                className="w-full rounded-lg bg-amber-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-700 disabled:opacity-50"
              >
                {acting ? 'Reclaiming…' : 'Reclaim Bounty (task expired)'}
              </button>
            )}

            {/* Submitted: poster can approve or reject */}
            {task.status === 'Submitted' && isPoster && (
              <div className="flex gap-3">
                <button
                  disabled={acting}
                  onClick={() => act(() => api.approveTask(id, address, signMessageAsync))}
                  className="flex-1 rounded-lg bg-green-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:opacity-50"
                >
                  Approve & Pay
                </button>
                <button
                  disabled={acting}
                  onClick={() => act(() => api.rejectTask(id, address, signMessageAsync))}
                  className="flex-1 rounded-lg bg-red-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
                >
                  Reject
                </button>
              </div>
            )}

            {/* Disputed: poster can still approve */}
            {task.status === 'Disputed' && isPoster && (
              <button
                disabled={acting}
                onClick={() => act(() => api.approveTask(id, address, signMessageAsync))}
                className="w-full rounded-lg bg-green-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-green-700 disabled:opacity-50"
              >
                Resolve — Approve & Pay Worker
              </button>
            )}

            {/* Completed / Cancelled — no actions */}
            {(task.status === 'Completed' || task.status === 'Cancelled') && (
              <div className="rounded-lg border border-border bg-surface p-4 text-center text-sm text-muted">
                This task is {task.status.toLowerCase()}.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
