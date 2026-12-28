// Every Upbit listing of 2026, no key needed. In this repository: npm install, then node typescript/archive.ts
import { ApiError, openArchive } from 'ticklisting';

const archive = openArchive();
try {
  for await (const a of archive.all({ venue: 'upbit', kind: 'listing', from: '2026-01-01' })) {
    console.log(a.announced_at, a.tickers.join(' ').padEnd(24), `https://ticklisting.com/listings/${a.id}/`);
  }
} catch (e) {
  if (!(e instanceof ApiError)) throw e;
  console.error(e.code, e.message, e.retryAfter ? `again in ${e.retryAfter} s` : '');
  process.exitCode = 1;
}
