// utils/cache.ts
// Generic sessionStorage cache with a TTL, used to absorb repeat AI/API calls
// on views a user is likely to revisit (same job title, same skill set, etc).

const DEFAULT_TTL_MS = 30 * 60 * 1000; // 30 minutes

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

export function getCachedData<T = unknown>(
  key: string,
  ttlMs: number = DEFAULT_TTL_MS,
): T | null {
  try {
    const cached = sessionStorage.getItem(key);
    if (!cached) return null;
    const { data, timestamp } = JSON.parse(cached) as CacheEntry<T>;
    if (Date.now() - timestamp > ttlMs) {
      sessionStorage.removeItem(key);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

export function setCachedData<T = unknown>(key: string, data: T): void {
  try {
    sessionStorage.setItem(key, JSON.stringify({ data, timestamp: Date.now() }));
  } catch (error) {
    console.error("Failed to write to cache:", error);
  }
}
