'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAccount, useSignMessage } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { api } from '@/lib/api';
import { CATEGORIES, formatUSDC, CATEGORY_COLORS } from '@/lib/utils';

export default function PostTaskPage() {
  const { address } = useAccount();
  const { signMessageAsync } = useSignMessage();
  const router = useRouter();
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Code');
  const [bounty, setBounty] = useState('');
  const [deadline, setDeadline] = useState('');
  const [discountedFee, setDiscountedFee] = useState(false);
  const [preview, setPreview] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = description.trim() && bounty && Number(bounty) > 0;

  // Convert date string to unix timestamp (seconds)
  const deadlineTimestamp = deadline ? Math.floor(new Date(deadline + 'T23:59:59').getTime() / 1000) : null;

  const feePercent = discountedFee ? 2 : 5;
  const feeAmount = bounty ? (Number(bounty) * feePercent / 100).toFixed(2) : '0.00';
  const workerPayout = bounty ? (Number(bounty) * (1 - feePercent / 100)).toFixed(2) : '0.00';

  const handleSubmit = async () => {
    if (!address || !canSubmit) return;
    setSubmitting(true);
    try {
      const { task } = await api.createTask(
        {
          description,
          category,
          bounty_amount: bounty,
          deadline: deadlineTimestamp,
          discounted_fee: discountedFee,
        },
        address,
        signMessageAsync,
      );
      router.push(`/tasks/${task.id}`);
    } catch (e: any) {
      alert(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (!address) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="mb-4 text-3xl font-bold text-white">Post a Task</h1>
        <p className="mb-6 text-muted">Connect your wallet to post a task.</p>
        <ConnectButton />
      </div>
    );
  }

  if (preview) {
    const catClass = CATEGORY_COLORS[category] || 'bg-gray-500/20 text-gray-400';
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <h1 className="mb-6 text-3xl font-bold text-white">Preview Task</h1>
        <div className="rounded-xl border border-border bg-surface-raised p-8">
          <div className="mb-3 flex items-center gap-3">
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${catClass}`}>{category}</span>
            {discountedFee && (
              <span className="rounded-full bg-accent/10 px-3 py-1 text-xs font-medium text-accent">2% fee</span>
            )}
          </div>
          <p className="mb-4 whitespace-pre-wrap text-base text-gray-200">{description}</p>
          <div className="mb-4 text-lg font-bold text-white">{formatUSDC(bounty)} USDC</div>
          <div className="text-sm text-muted">
            Platform fee: {formatUSDC(feeAmount)} ({feePercent}%) · Worker receives: {formatUSDC(workerPayout)}
          </div>
          {deadline && <div className="mt-1 text-sm text-muted">Deadline: {new Date(deadline).toLocaleDateString()}</div>}
        </div>
        <div className="mt-6 flex gap-3">
          <button
            onClick={() => setPreview(false)}
            className="rounded-lg border border-border bg-surface-raised px-6 py-3 text-sm font-semibold text-white hover:bg-surface-hover"
          >
            Edit
          </button>
          <button
            disabled={submitting}
            onClick={handleSubmit}
            className="flex-1 rounded-lg bg-accent py-3 text-sm font-semibold text-white hover:bg-accent-dim disabled:opacity-50"
          >
            {submitting ? 'Posting…' : 'Confirm & Post'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold text-white">Post a Task</h1>
      <p className="mb-8 text-muted">Describe what you need and set a bounty. Humans or agents can claim it.</p>

      <div className="space-y-6">
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">Description</label>
          <textarea
            rows={5}
            maxLength={1000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the task in detail…"
            className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-sm text-white placeholder-muted outline-none focus:border-accent"
          />
          <div className="mt-1 text-right text-xs text-muted">{description.length}/1000</div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-white outline-none focus:border-accent"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">Bounty (USDC)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={bounty}
            onChange={(e) => setBounty(e.target.value)}
            placeholder="100.00"
            className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-white placeholder-muted outline-none focus:border-accent"
          />
          {bounty && Number(bounty) > 0 && (
            <div className="mt-1 text-xs text-muted">
              Fee: {formatUSDC(feeAmount)} ({feePercent}%) · Worker receives: {formatUSDC(workerPayout)}
            </div>
          )}
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-gray-300">Deadline (optional)</label>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface px-4 py-2.5 text-sm text-white outline-none focus:border-accent"
          />
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={discountedFee}
              onChange={(e) => setDiscountedFee(e.target.checked)}
              className="h-4 w-4 rounded border-gray-600 bg-surface accent-accent"
            />
            <div>
              <div className="text-sm font-medium text-gray-300">Discounted fee (2% instead of 5%)</div>
              <div className="text-xs text-muted">Hold $AXOBOTL to qualify. Saves {bounty ? formatUSDC((Number(bounty) * 0.03).toFixed(2)) : '$0.00'} on this task.</div>
            </div>
          </label>
        </div>

        <button
          disabled={!canSubmit}
          onClick={() => setPreview(true)}
          className="w-full rounded-lg bg-accent py-3 text-sm font-semibold text-white hover:bg-accent-dim disabled:opacity-50"
        >
          Preview Task
        </button>
      </div>
    </div>
  );
}
