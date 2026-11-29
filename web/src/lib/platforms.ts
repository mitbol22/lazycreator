export interface PlatformMeta {
  name: string;
  color: string;
  /** Maximum caption length in characters. */
  limit: number;
}

export const PLATFORM_META: Record<string, PlatformMeta> = {
  instagram: { name: 'Instagram', color: '#E1306C', limit: 2200 },
  threads: { name: 'Threads', color: '#7B61FF', limit: 500 },
  facebook: { name: 'Facebook', color: '#1877F2', limit: 63206 },
  tiktok: { name: 'TikTok', color: '#25F4EE', limit: 2200 },
  x: { name: 'X', color: '#8A8A8A', limit: 280 },
};

export function platformName(id: string): string {
  return PLATFORM_META[id]?.name ?? id;
}

/** Home URL for each platform, used to open the site during manual publishing. */
export const PLATFORM_URL: Record<string, string> = {
  instagram: 'https://www.instagram.com',
  threads: 'https://www.threads.net',
  facebook: 'https://www.facebook.com',
  tiktok: 'https://www.tiktok.com',
  x: 'https://x.com',
};
