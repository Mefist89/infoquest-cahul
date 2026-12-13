const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_IP = 5;
const MAX_TOTAL = 40;
const MAX_BUCKETS = 2000;

/** Bounded, best-effort instance limit; the provider's free-plan quota is the final cap. */
export function createContactRateLimit() {
  const buckets = new Map<string, { count: number; expires: number }>();
  let total = { count: 0, expires: 0 };
  return (key: string, now = Date.now()): boolean => {
    if (total.expires <= now) total = { count: 0, expires: now + WINDOW_MS };
    for (const [id, bucket] of buckets) if (bucket.expires <= now) buckets.delete(id);
    if (total.count >= MAX_TOTAL) return false;
    let bucket = buckets.get(key);
    if (!bucket) {
      if (buckets.size >= MAX_BUCKETS) return false;
      bucket = { count: 0, expires: now + WINDOW_MS };
      buckets.set(key, bucket);
    }
    if (bucket.count >= MAX_PER_IP) return false;
    bucket.count++;
    total.count++;
    return true;
  };
}
