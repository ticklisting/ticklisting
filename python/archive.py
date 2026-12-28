# pip install requests, then: python archive.py — every Upbit listing of 2026, page by page
import time
import requests

API = "https://ticklisting.com/api/v1/announcements"
ask = {"venue": "upbit", "kind": "listing", "from": "2026-01-01", "limit": 200}

posts = []
while True:
    res = requests.get(API, params=ask, timeout=20)
    if res.status_code == 429:
        time.sleep(int(res.headers.get("retry-after", 60)))
        continue
    answer = res.json()
    if not res.ok:
        raise SystemExit(f"{answer['error']}: {answer['message']}")
    posts += answer["data"]
    if answer["next_cursor"] is None:
        break
    ask["cursor"] = answer["next_cursor"]

for p in posts:
    print(p["announced_at"], " ".join(p["tickers"]), p["official_url"])
