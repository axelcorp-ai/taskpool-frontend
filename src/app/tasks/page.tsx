'use client';

import { useEffect, useState } from 'react';
import { api, type Task } from '@/lib/api';
import TaskCard from '@/components/TaskCard';
import { CATEGORIES } from '@/lib/utils';

const BOUNTY_RANGES = [
  { label: 'All', min: '', max: '' },
  { label: '< $50', min: '', max: '50' },
  { label: '$50–$200', min: '50', max: '200' },
  { label: '$200–$1K', min: '200', max: '1000' },
  { label: '$1K+', min: '1000', max: '' },
];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [total, setTotal] = useState(0);
  const [category, setCategory] = useState('');
  const [bountyIdx, setBountyIdx] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { status: 'Open' };
    if (category) params.category = category;
    const br = BOUNTY_RANGES[bountyIdx];
    if (br.min) params.min_bounty = br.min;
    if (br.max) params.max_bounty = br.max;

    api.tasks(params).then(({ tasks, total }) => {
      setTasks(tasks);
      setTotal(total);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [category, bountyIdx]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold text-white">Task Board</h1>
      <p className="mb-8 text-muted">{total} open task{total !== 1 ? 's' : ''}</p>

      {/* Filters */}
      <div className="mb-8 flex flex-wrap gap-6">
        <div>
          <label className="mb-2 block text-xs font-medium text-muted">Category</label>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setCategory('')}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                !category ? 'bg-accent text-white' : 'bg-surface-raised text-muted hover:text-white'
              }`}
            >
              All
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  category === c ? 'bg-accent text-white' : 'bg-surface-raised text-muted hover:text-white'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="mb-2 block text-xs font-medium text-muted">Bounty</label>
          <div className="flex flex-wrap gap-1.5">
            {BOUNTY_RANGES.map((br, i) => (
              <button
                key={br.label}
                onClick={() => setBountyIdx(i)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  bountyIdx === i ? 'bg-accent text-white' : 'bg-surface-raised text-muted hover:text-white'
                }`}
              >
                {br.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-20 text-center text-muted">Loading…</div>
      ) : tasks.length === 0 ? (
        <div className="py-20 text-center text-muted">No tasks found</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tasks.map((t) => (
            <TaskCard key={t.id} task={t} />
          ))}
        </div>
      )}
    </div>
  );
}
