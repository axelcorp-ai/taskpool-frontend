const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3420';

async function apiFetch(path: string, opts?: RequestInit) {
  const res = await fetch(`${API_BASE}${path}`, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...opts?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `API error ${res.status}`);
  }
  return res.json();
}

/**
 * Build authenticated headers by signing the request body + timestamp.
 * signMessageAsync comes from wagmi's useSignMessage hook.
 */
async function authHeaders(
  address: string,
  signMessageAsync: (args: { message: string }) => Promise<string>,
  body?: Record<string, any>,
): Promise<Record<string, string>> {
  const payload = JSON.stringify({ ...(body || {}), timestamp: Date.now() });
  const signature = await signMessageAsync({ message: payload });
  return {
    'x-wallet-address': address,
    'x-signature': signature,
    'x-message': payload,
  };
}

async function authFetch(
  path: string,
  address: string,
  signMessageAsync: (args: { message: string }) => Promise<string>,
  opts?: { method?: string; body?: Record<string, any> },
) {
  const headers = await authHeaders(address, signMessageAsync, opts?.body);
  return apiFetch(path, {
    method: opts?.method || 'POST',
    headers,
    body: opts?.body ? JSON.stringify(opts.body) : undefined,
  });
}

export interface Task {
  id: number;
  chain_task_id: number | null;
  poster_address: string;
  worker_address: string | null;
  description: string;
  category: string;
  bounty_amount: string;
  deadline: string | null;
  status: string;
  proof_hash: string | null;
  discounted_fee: number;
  created_at: string;
  updated_at: string;
}

export interface Stats {
  totalTasks: number;
  openTasks: number;
  completedTasks: number;
  totalVolume: number;
  activeWorkers: number;
  byCategory: { category: string; count: number }[];
}

type SignFn = (args: { message: string }) => Promise<string>;

export const api = {
  // ─── Public (no auth) ───────────────────────────────────────────
  stats: (): Promise<Stats> => apiFetch('/stats'),

  tasks: (params?: Record<string, string>): Promise<{ tasks: Task[]; total: number }> => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return apiFetch(`/tasks${qs}`);
  },

  task: (id: string): Promise<{ task: Task; chainData: any }> => apiFetch(`/tasks/${id}`),

  posterTasks: (address: string): Promise<{ tasks: Task[] }> =>
    apiFetch(`/tasks/poster/${address}`),

  workerTasks: (address: string): Promise<{ tasks: Task[] }> =>
    apiFetch(`/tasks/worker/${address}`),

  // ─── Authenticated (require wallet signing) ─────────────────────
  createTask: (data: Record<string, any>, address: string, sign: SignFn) =>
    authFetch('/tasks', address, sign, { body: data }),

  claimTask: (id: string, address: string, sign: SignFn) =>
    authFetch(`/tasks/${id}/claim`, address, sign),

  submitTask: (id: string, proofHash: string, address: string, sign: SignFn) =>
    authFetch(`/tasks/${id}/submit`, address, sign, { body: { proof_hash: proofHash } }),

  approveTask: (id: string, address: string, sign: SignFn) =>
    authFetch(`/tasks/${id}/approve`, address, sign),

  rejectTask: (id: string, address: string, sign: SignFn) =>
    authFetch(`/tasks/${id}/reject`, address, sign),

  cancelTask: (id: string, address: string, sign: SignFn) =>
    authFetch(`/tasks/${id}/cancel`, address, sign),

  abandonTask: (id: string, address: string, sign: SignFn) =>
    authFetch(`/tasks/${id}/abandon`, address, sign),

  reclaimTask: (id: string, address: string, sign: SignFn) =>
    authFetch(`/tasks/${id}/reclaim`, address, sign),
};
