import { promises as fs } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import type { ResumeDocument } from '@/types/resume';

/**
 * Pluggable Ephemeral Share Store Adapter
 * - Local Default: Local JSON file store under `.data/shares.json` ($0, offline).
 * - Public Hosting: Auto-switches to Upstash Redis REST API with TTL expiry
 *   when UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are set.
 */

export interface StoredShareRecord {
  token: string;
  deleteTokenHash: string;
  resume: ResumeDocument;
  createdAt: string;
  expiresAt: string;
}

const LOCAL_STORE_DIR = path.join(process.cwd(), '.data');
const LOCAL_STORE_FILE = path.join(LOCAL_STORE_DIR, 'shares.json');

export function hashDeleteToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex');
}

async function readLocalStore(): Promise<Record<string, StoredShareRecord>> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, StoredShareRecord>;
    const now = Date.now();
    const active: Record<string, StoredShareRecord> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (new Date(v.expiresAt).getTime() > now) {
        active[k] = v;
      }
    }
    return active;
  } catch {
    return {};
  }
}

async function writeLocalStore(data: Record<string, StoredShareRecord>): Promise<void> {
  await fs.mkdir(LOCAL_STORE_DIR, { recursive: true });
  await fs.writeFile(LOCAL_STORE_FILE, JSON.stringify(data, null, 2), 'utf8');
}

export async function saveSharedResume(
  record: StoredShareRecord,
  ttlSeconds: number
): Promise<void> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    const key = `rf:share:${record.token}`;
    const res = await fetch(`${upstashUrl}/set/${encodeURIComponent(key)}?EX=${ttlSeconds}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${upstashToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(record),
    });
    if (res.ok) return;
  }

  const store = await readLocalStore();
  store[record.token] = record;
  await writeLocalStore(store);
}

export async function getSharedResume(
  token: string
): Promise<StoredShareRecord | null> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    try {
      const key = `rf:share:${token}`;
      const res = await fetch(`${upstashUrl}/get/${encodeURIComponent(key)}`, {
        headers: { Authorization: `Bearer ${upstashToken}` },
      });
      if (res.ok) {
        const body = (await res.json()) as { result?: string | null };
        if (body.result) {
          return JSON.parse(body.result) as StoredShareRecord;
        }
        return null;
      }
    } catch {
      // Fallback below
    }
  }

  const store = await readLocalStore();
  return store[token] ?? null;
}

export async function deleteSharedResume(
  token: string,
  rawDeleteToken: string
): Promise<boolean> {
  const existing = await getSharedResume(token);
  if (!existing) return false;

  if (existing.deleteTokenHash !== hashDeleteToken(rawDeleteToken)) {
    return false;
  }

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    try {
      const key = `rf:share:${token}`;
      await fetch(`${upstashUrl}/del/${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${upstashToken}` },
      });
      return true;
    } catch {
      // Fallback below
    }
  }

  const store = await readLocalStore();
  delete store[token];
  await writeLocalStore(store);
  return true;
}
