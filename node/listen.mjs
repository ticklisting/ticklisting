// 1. Node.js 22 or newer, nothing to install
// 2. save this file as bot.mjs, your key goes into KEY
// 3. node bot.mjs
// no key yet? "node bot.mjs test" plays real posts
let KEY = "YOUR_API_KEY"; // <- your key
const URL = "wss://ws.ticklisting.com/v1/stream";
const TEST = "https://ticklisting.com/developers/messages.jsonl";
// after these, do not connect again
const STOP = ["AUTH_FAILED", "AUTH_REQUIRED", "REVOKED", "TOKEN_EXPIRED", "IP_NOT_ALLOWED",
  "CONN_LIMIT", "REPLACED", "BAD_FRAME"];

KEY = process.env.TICKLISTING_KEY ?? KEY; // or from the environment

const say = (...words) => console.log(new Date().toTimeString().slice(0, 8), ...words);

function onSignal({ test, replay, event }) {
  const changed = event.update || event.edited;
  // REPLAY: sent again after a break
  const label = test ? "TEST" : replay ? "REPLAY" : changed ? "UPDATE" : "LIVE";
  say(label, event.kind, event.source, event.assets.map((a) => a.symbol));
  if (label === "LIVE" && event.kind === "listing") { // the only signal to trade on
    // your code goes here
  }
}

let lastSeq = null; // the number of the last signal you saw: resume from it
let lastSignal = "none yet", told = Date.now();

function connect() {
  const ws = new WebSocket(URL);
  let stop = false, over = false, timer;
  const again = (why) => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    ws.close();
    if (stop) return;
    say("connecting again:", why);
    setTimeout(connect, 1000);
  };
  // a heartbeat comes every 5 seconds: 15 without a word, and the line is dead
  const alive = () => {
    clearTimeout(timer);
    timer = setTimeout(again, 15_000, "no word for 15 seconds");
  };
  alive();
  ws.addEventListener("open", () => {
    // the first message, within 5 seconds: your key
    ws.send(JSON.stringify({ op: "auth", key: KEY, since_seq: lastSeq ?? undefined }));
  });
  ws.addEventListener("message", ({ data }) => {
    if (over) return;
    alive();
    const msg = JSON.parse(data);
    if (msg.type === "error") {
      say(msg.code, msg.message);
      stop = STOP.includes(msg.code);
    } else if (msg.type === "ready") {
      say("connected, plan:", msg.tier);
      lastSeq ??= msg.head_seq; // no signal seen yet: start from here
    } else if (msg.type === "heartbeat" && Date.now() - told >= 60_000) {
      told = Date.now();
      say("still connected, last signal:", lastSignal);
    } else if (msg.type === "control") {
      say("your key has changed, plan:", msg.tier);
    } else if (msg.type === "signal") {
      // 0: the test you sent yourself from Settings
      if (msg.seq > 0) lastSeq = Math.max(lastSeq ?? 0, msg.seq);
      lastSignal = new Date().toLocaleString();
      onSignal(msg);
    }
  });
  ws.addEventListener("close", () => again("the line was closed"));
  ws.addEventListener("error", () => again("no connection"));
}

if (process.argv.includes("test")) {
  const lines = (await (await fetch(TEST)).text()).trim().split("\n");
  for (const line of lines) onSignal(JSON.parse(line));
} else if (KEY === "YOUR_API_KEY") {
  console.log("put your free key into KEY first: https://ticklisting.com/developers/websocket/");
} else connect();
