import { db } from './client';
import { platforms } from './schema';

// Provisionally marked as auto-publish capable; verified per-platform in Phase 3.
const SEED = [
  { id: 'instagram', name: 'Instagram', supportsAutoPublish: true },
  { id: 'threads', name: 'Threads', supportsAutoPublish: true },
  { id: 'facebook', name: 'Facebook', supportsAutoPublish: true },
  { id: 'tiktok', name: 'TikTok', supportsAutoPublish: true },
  { id: 'x', name: 'X (Twitter)', supportsAutoPublish: true },
];

for (const p of SEED) {
  db.insert(platforms)
    .values(p)
    .onConflictDoNothing({ target: platforms.id })
    .run();
}

console.log(`✅ Seeded ${SEED.length} platforms`);
