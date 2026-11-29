export type PostStatus =
  | 'draft'
  | 'ready'
  | 'scheduled'
  | 'published'
  | 'failed'
  | 'archived';

export interface Post {
  id: number;
  title: string | null;
  originalCaption: string;
  status: PostStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface Platform {
  id: string;
  name: string;
  supportsAutoPublish: boolean;
  enabled: boolean;
}

export type MediaKind = 'image' | 'video';

export interface MediaItem {
  id: number;
  postId: number;
  kind: MediaKind;
  originalName: string;
  localPath: string;
  mimeType: string;
  sizeBytes: number;
  createdAtMs: number;
}

export interface Caption {
  id: number;
  postId: number;
  platformId: string;
  text: string;
}

export interface PostPlatform {
  id: number;
  postId: number;
  platformId: string;
  status: string;
  createdAtMs: number;
}

export interface ScheduledPost {
  id: number;
  postId: number;
  scheduledAtMs: number;
  timezone: string;
  status: string;
  createdAtMs: number;
}

export interface HistoryEntry {
  id: number;
  postId: number;
  platformId: string;
  attempt: 'manual' | 'automatic';
  result: 'success' | 'failure' | 'skipped' | 'recorded';
  message: string | null;
  externalId: string | null;
  createdAtMs: number;
}

export interface PostDetail extends Post {
  media: MediaItem[];
  captions: Caption[];
  platforms: PostPlatform[];
  schedule: ScheduledPost | null;
}

export interface NetworkInfo {
  lan: boolean;
  host: string;
  port: number;
  localUrl: string;
  urls: string[];
}
