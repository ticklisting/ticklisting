import type { Announcement, AnnouncementPage, AnnouncementQuery, Venue, VenueSummary } from './types.js';

export const API_URL = 'https://ticklisting.com/api/v1';
const TIMEOUT_MS = 15_000;

/** the API answered, and the answer is no */
export class ApiError extends Error {
  override name = 'ApiError';
  readonly status: number;
  /** bad_request, not_found, rate_limited, internal; "http_error" when the answer was not the API's own */
  readonly code: string;
  /** seconds to wait, when the API says so */
  readonly retryAfter: number | null;
  constructor(status: number, code: string, message: string, retryAfter: number | null) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

export interface ArchiveOptions {
  /** another address, for tests */
  url?: string;
}

export interface Archive {
  /** one page of announcements, newest first */
  announcements(query?: AnnouncementQuery): Promise<AnnouncementPage>;
  /** every announcement that fits, page after page: `for await (const a of archive.all({ venue: 'upbit' }))` */
  all(query?: Omit<AnnouncementQuery, 'cursor'>): AsyncGenerator<Announcement, void, undefined>;
  announcement(id: string): Promise<Announcement>;
  venues(): Promise<Venue[]>;
  venue(id: string): Promise<VenueSummary>;
}

const text = (v: string | number | Date | readonly string[]): string => (v instanceof Date ? v.toISOString() : Array.isArray(v) ? v.join(',') : String(v));

/** The public archive of announcements. No key needed; refreshed once a day, so for live news use openStream. */
export function openArchive({ url = API_URL }: ArchiveOptions = {}): Archive {
  const get = async <T>(path: string, query: object = {}): Promise<T> => {
    const to = new URL(url + path);
    for (const [k, v] of Object.entries(query)) if (v !== undefined) to.searchParams.set(k, text(v as string));
    const res = await fetch(to, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    const body: unknown = await res.json().catch(() => null);
    if (res.ok && body !== null) return body as T;
    const { error, message } = (body ?? {}) as { error?: string; message?: string };
    const wait = Number(res.headers.get('retry-after') ?? NaN);
    throw new ApiError(res.status, error ?? 'http_error', message ?? `the API answered ${res.status}`, Number.isFinite(wait) ? wait : null);
  };
  const announcements = (query: AnnouncementQuery = {}) => get<AnnouncementPage>('/announcements', query);
  return {
    announcements,
    async *all(query = {}) {
      let cursor: string | undefined;
      do {
        const page = await announcements({ ...query, ...(cursor === undefined ? {} : { cursor }) });
        yield* page.data;
        cursor = page.next_cursor ?? undefined;
      } while (cursor !== undefined);
    },
    announcement: (id) => get<Announcement>(`/announcements/${encodeURIComponent(id)}`),
    venues: async () => (await get<{ data: Venue[] }>('/venues')).data,
    venue: (id) => get<VenueSummary>(`/venues/${encodeURIComponent(id)}/summary`),
  };
}
