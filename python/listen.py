# 1. python -m pip install websockets
# 2. save this file as bot.py, your key goes into KEY
# 3. python bot.py
# no key yet? "python bot.py test" plays real posts
import asyncio, json, os, sys, time, urllib.request
import websockets

KEY = "YOUR_API_KEY"  # <- your key
URL = "wss://gw.ticklisting.com/v1/stream"
TEST = "https://ticklisting.com/developers/messages.jsonl"
VERSION = "0.2.0"
STOP = {"AUTH_FAILED", "TOKEN_EXPIRED", "PLAN_REQUIRED", "IP_NOT_ALLOWED", "BAD_FRAME"}

KEY = os.environ.get("TICKLISTING_KEY", KEY)  # or from the environment

def say(*words):
    print(time.strftime("%H:%M:%S"), *words, flush=True)

def on_signal(signal):  # your code goes here
    event = signal["event"]
    label = "TEST" if signal["test"] else "LIVE"
    say(label, event["kind"], event["venue"], [a["symbol"] for a in event["assets"]])

async def main():
    last_seq = None  # the last signalSeq you saw: resume from it
    last_signal, told = "none yet", time.time()
    while True:
        try:
            async with websockets.connect(URL) as ws:
                # the first message, within 5 seconds: your key
                await ws.send(json.dumps({
                    "contractVersion": VERSION, "type": "auth", "seq": 1,
                    "ts": int(time.time() * 1000), "token": KEY,
                    "supportedVersions": [VERSION], "sinceSignalSeq": last_seq,
                }))
                while True:
                    # a heartbeat comes every 5 seconds: 15 without a word, and the line is dead
                    msg = json.loads(await asyncio.wait_for(ws.recv(), 15))
                    if msg["type"] == "error":
                        say(msg["code"], msg["message"])
                        if msg["code"] in STOP:
                            return
                    elif msg["type"] == "ready":
                        say("connected, plan:", msg["tier"])
                        if last_seq is None:
                            last_seq = msg["headSignalSeq"]  # no signal seen yet: start from here
                    elif msg["type"] == "heartbeat" and time.time() - told >= 60:
                        told = time.time()
                        say("still connected, last signal:", last_signal)
                    elif msg["type"] == "sample":
                        say("your test from Settings has arrived")  # its shape is in msg["example"]
                    elif msg["type"] == "signal":
                        last_seq = msg["signal"]["signalSeq"]
                        last_signal = time.strftime("%d %b %H:%M")
                        if not msg["delivery"]["replay"]:  # resent after a reconnect: never trade it
                            on_signal(msg["signal"])
        except (OSError, asyncio.TimeoutError, websockets.ConnectionClosed) as e:
            say("connecting again:", str(e) or "no word for 15 seconds")
        await asyncio.sleep(1)

if "test" in sys.argv:
    for line in urllib.request.urlopen(TEST):
        on_signal(json.loads(line)["signal"])
elif KEY == "YOUR_API_KEY":
    print("put your free key into KEY first: https://ticklisting.com/developers/websocket/")
else:
    asyncio.run(main())
