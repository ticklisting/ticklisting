import type { Announcement, AnnouncementPage, AnnouncementQuery, Venue, VenueSummary } from './types.js';
export declare const API_URL = "https://ticklisting.com/api/v1";
/** the API answered, and the answer is no */
export declare class ApiError extends Error {
    name: string;
    readonly status: number;
    /** bad_request, not_found, rate_limited, internal; "http_error" when the answer was not the API's own */
    readonly code: string;
    /** seconds to wait, when the API says so */
    readonly retryAfter: number | null;
    constructor(status: number, code: string, message: string, retryAfter: number | null);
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
/** The public archive of announcements. No key needed; refreshed once a day, so for live news use openStream. */
export declare function openArchive({ url }?: ArchiveOptions): Archive;
