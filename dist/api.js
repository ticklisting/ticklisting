export const API_URL = 'https://ticklisting.com/api/v1';
const TIMEOUT_MS = 15_000;
/** the API answered, and the answer is no */
export class ApiError extends Error {
    name = 'ApiError';
    status;
    /** bad_request, not_found, rate_limited, internal; "http_error" when the answer was not the API's own */
    code;
    /** seconds to wait, when the API says so */
    retryAfter;
    constructor(status, code, message, retryAfter) {
        super(message);
        this.status = status;
        this.code = code;
        this.retryAfter = retryAfter;
    }
}
const text = (v) => (v instanceof Date ? v.toISOString() : Array.isArray(v) ? v.join(',') : String(v));
/** The public archive of announcements. No key needed; refreshed once a day, so for live news use openStream. */
export function openArchive({ url = API_URL } = {}) {
    const get = async (path, query = {}) => {
        const to = new URL(url + path);
        for (const [k, v] of Object.entries(query))
            if (v !== undefined)
                to.searchParams.set(k, text(v));
        const res = await fetch(to, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(TIMEOUT_MS) });
        const body = await res.json().catch(() => null);
        if (res.ok && body !== null)
            return body;
        const { error, message } = (body ?? {});
        const wait = Number(res.headers.get('retry-after') ?? NaN);
        throw new ApiError(res.status, error ?? 'http_error', message ?? `the API answered ${res.status}`, Number.isFinite(wait) ? wait : null);
    };
    const announcements = (query = {}) => get('/announcements', query);
    return {
        announcements,
        async *all(query = {}) {
            let cursor;
            do {
                const page = await announcements({ ...query, ...(cursor === undefined ? {} : { cursor }) });
                yield* page.data;
                cursor = page.next_cursor ?? undefined;
            } while (cursor !== undefined);
        },
        announcement: (id) => get(`/announcements/${encodeURIComponent(id)}`),
        venues: async () => (await get('/venues')).data,
        venue: (id) => get(`/venues/${encodeURIComponent(id)}/summary`),
    };
}
