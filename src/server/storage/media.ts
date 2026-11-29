import { randomUUID } from 'node:crypto';
import { join, extname } from 'node:path';
import { mkdirSync, existsSync, unlinkSync } from 'node:fs';
import { PATHS } from '../../lib/config';

export type MediaKind = 'image' | 'video';

function mediaDir(kind: MediaKind): string {
  return kind === 'image' ? PATHS.images : PATHS.videos;
}

export interface SavedMedia {
  localPath: string;
  mimeType: string;
  sizeBytes: number;
  originalName: string;
}

/**
 * Persist an uploaded file to disk under the media root.
 * Returns metadata to store in the database (the file itself stays out of the DB).
 */
export function saveMedia(file: File, kind: MediaKind): SavedMedia {
  const ext = extname(file.name).toLowerCase() || (kind === 'image' ? '.jpg' : '.mp4');
  const filename = `${randomUUID()}${ext}`;
  const dir = mediaDir(kind);
  mkdirSync(dir, { recursive: true });

  const absPath = join(dir, filename);
  Bun.write(absPath, file);

  const relDir = kind === 'image' ? 'images' : 'videos';
  return {
    localPath: join(relDir, filename),
    mimeType: file.type || (kind === 'image' ? 'image/jpeg' : 'video/mp4'),
    sizeBytes: file.size,
    originalName: file.name,
  };
}

/** Resolve a stored relative path to an absolute filesystem path. */
export function resolveMediaPath(localPath: string): string {
  return join(PATHS.mediaRoot, localPath);
}

export function deleteMediaFile(localPath: string): void {
  const absPath = resolveMediaPath(localPath);
  if (existsSync(absPath)) {
    unlinkSync(absPath);
  }
}
