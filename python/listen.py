# 1. python -m pip install websockets
# 2. save this file as bot.py, your key goes into KEY
# 3. python bot.py
# no key yet? "python bot.py test" plays real posts
import asyncio, json, os, sys, time, urllib.request
import websockets

KEY = "YOUR_API_KEY"  # <- your key
URL = "wss://ws.ticklisting.com/v1/stream"
TEST = "https://ticklisting.com/developers/messages.jsonl"
STOP = {"AUTH_FAILED", "AUTH_REQUIRED", "REVOKED", "TOKEN_EXPIRED", "IP_NOT_ALLOWED"}
STOP |= {"CONN_LIMIT", "REPLACED", "BAD_FRAME"}  # after these, do not connect again

KEY = os.environ.get("TICKLISTING_KEY", KEY)  # or from the environment

def say(*words):
    print(time.strftime("%H:%M:%S"), *words, flush=True)

def label(msg):
    if msg["test"]:
        return "TEST"
    if msg["replay"]:  # sent again after a break
        return "REPLAY"
    return "UPDATE" if msg["event"]["update"] or msg["event"]["edited"] else "LIVE"

def on_signal(msg):
    event = msg["event"]
    say(label(msg), event["kind"], event["source"], [a["symbol"] for a in event["assets"]])
    if label(msg) == "LIVE" and event["kind"] == "listing":  # the only signal to trade on
        pass  # your code goes here

async def main():
    last_seq = None  # the number of the last signal you saw: resume from it
    last_signal, told = "none yet", time.time()
    while True:
        try:
            async with websockets.connect(URL) as ws:
                # the first message, within 5 seconds: your key
                hello = {"op": "auth", "key": KEY}
                if last_seq is not None:
                    hello["since_seq"] = last_seq
                await ws.send(json.dumps(hello))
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
                            last_seq = msg["head_seq"]  # no signal seen yet: start from here
                    elif msg["type"] == "control":
                        say("your key has changed, plan:", msg["tier"])
                    elif msg["type"] == "heartbeat" and time.time() - told >= 60:
                        told = time.time()
                        say("still connected, last signal:", last_signal)
                    elif msg["type"] == "signal":
                        if msg["seq"] > 0:  # 0: the test you sent yourself from Settings
                            last_seq = max(last_seq or 0, msg["seq"])
                        last_signal = time.strftime("%d %b %H:%M")
                        on_signal(msg)
        except (OSError, asyncio.TimeoutError, websockets.ConnectionClosed) as e:
            say("connecting again:", str(e) or "no word for 15 seconds")
        await asyncio.sleep(1)

if "test" in sys.argv:
    for line in urllib.request.urlopen(TEST):
        on_signal(json.loads(line))
elif KEY == "YOUR_API_KEY":
    print("put your free key into KEY first: https://ticklisting.com/developers/websocket/")
else:
    asyncio.run(main())
