import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

/** Supported social platforms. Seeded once; `supportsAutoPublish` is provisional until Phase 3. */
export const platforms = sqliteTable('platforms', {
  id: text('id').primaryKey(), // 'instagram' | 'threads' | 'facebook' | 'tiktok' | 'x'
  name: text('name').notNull(),
  supportsAutoPublish: integer('supports_auto_publish', { mode: 'boolean' })
    .notNull()
    .default(false),
  enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
});

/** A post: the original caption plus overall status. Platform-specific data lives in other tables. */
export const posts = sqliteTable('posts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title'),
  originalCaption: text('original_caption').notNull().default(''),
  status: text('status', {
    enum: ['draft', 'ready', 'scheduled', 'published', 'failed', 'archived'],
  })
    .notNull()
    .default('draft'),
  createdAtMs: integer('created_at_ms').notNull(),
  updatedAtMs: integer('updated_at_ms').notNull(),
});

/** Media files (images/videos) attached to a post. The file itself lives on disk; this stores metadata + local path. */
export const media = sqliteTable('media', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  postId: integer('post_id').references(() => posts.id, { onDelete: 'cascade' }),
  kind: text('kind', { enum: ['image', 'video'] }).notNull(),
  originalName: text('original_name').notNull(),
  localPath: text('local_path').notNull(), // relative to media root, e.g. "images/<uuid>.jpg"
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  width: integer('width'),
  height: integer('height'),
  durationMs: integer('duration_ms'),
  createdAtMs: integer('created_at_ms').notNull(),
});

/** Per-platform caption variants for a post. */
export const captions = sqliteTable('captions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  postId: integer('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  platformId: text('platform_id')
    .notNull()
    .references(() => platforms.id),
  text: text('text').notNull(),
});

/** Which platforms a post is targeted at, and the per-platform publishing status. */
export const postPlatforms = sqliteTable('post_platforms', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  postId: integer('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  platformId: text('platform_id')
    .notNull()
    .references(() => platforms.id),
  status: text('status', { enum: ['pending', 'ready', 'published', 'failed', 'manual'] })
    .notNull()
    .default('pending'),
  createdAtMs: integer('created_at_ms').notNull(),
});

/** Scheduled publishing jobs. */
export const scheduledPosts = sqliteTable('scheduled_posts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  postId: integer('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  scheduledAtMs: integer('scheduled_at_ms').notNull(),
  timezone: text('timezone').notNull().default('local'),
  status: text('status', {
    enum: ['pending', 'processing', 'published', 'missed', 'cancelled', 'failed'],
  })
    .notNull()
    .default('pending'),
  createdAtMs: integer('created_at_ms').notNull(),
});

/** Immutable log of every publishing attempt and result. */
export const publishingHistory = sqliteTable('publishing_history', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  postId: integer('post_id')
    .notNull()
    .references(() => posts.id, { onDelete: 'cascade' }),
  platformId: text('platform_id')
    .notNull()
    .references(() => platforms.id),
  attempt: text('attempt', { enum: ['manual', 'automatic'] }).notNull(),
  result: text('result', { enum: ['success', 'failure', 'skipped', 'recorded'] }).notNull(),
  message: text('message'),
  externalId: text('external_id'),
  createdAtMs: integer('created_at_ms').notNull(),
});
