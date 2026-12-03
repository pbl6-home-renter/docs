#!/usr/bin/env node
// P14-01 probe for SePay Test Mode. Verification only: no DB, no allocation.
// Secrets come from sepay.config.local.mjs (gitignored); see README.md "Bước 0".
// Usage:
//   node sepay-test-mode.mjs accounts
//   node sepay-test-mode.mjs transactions [bankAccountId]
//   node sepay-test-mode.mjs qr <BANK> <ACCOUNT> <AMOUNT> <REFERENCE>
//   node sepay-test-mode.mjs listen [port]            (default 3033, path /webhook)
//   node sepay-test-mode.mjs selftest [port]          (sends good/bad/stale/replay to listen)
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";

const config = await import("./sepay.config.local.mjs")
  .then((m) => m.default)
  .catch(() => {
    console.error(
      "Missing sepay.config.local.mjs: copy sepay.config.example.mjs to it and fill in the values.",
    );
    process.exit(1);
  });

const API_BASE = config.apiBase || "https://userapi-sandbox.sepay.vn";
const TOLERANCE_SEC = 300;
const mask = (v) => (v ? `****${String(v).slice(-4)}` : v);

function sign(secret, ts, raw) {
  return (
    "sha256=" +
    createHmac("sha256", secret).update(`${ts}.`).update(raw).digest("hex")
  );
}

function need(key) {
  if (!config[key]) {
    console.error(`Missing "${key}" in sepay.config.local.mjs`);
    process.exit(1);
  }
  return config[key];
}

async function accounts() {
  const token = need("apiToken");
  const res = await fetch(`${API_BASE}/v2/bank-accounts`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json().catch(() => ({}));
  console.log("HTTP", res.status);
  const list = body.data ?? body.bankaccounts ?? body;
  if (!Array.isArray(list)) {
    console.log("Top-level keys:", Object.keys(body));
    return;
  }
  console.log("Item keys:", list[0] ? Object.keys(list[0]) : []);
  for (const a of list) {
    console.log({
      id: a.id,
      bank: a.bank_short_name,
      bank_code: a.bank_code,
      account: mask(a.account_number),
      va_only: a.va_only,
      active: a.active,
    });
  }
}

async function transactions([bankAccountId]) {
  const token = need("apiToken");
  const q = new URLSearchParams({ transfer_type: "in", per_page: "20" });
  if (bankAccountId) q.set("bank_account_id", bankAccountId);
  const res = await fetch(`${API_BASE}/v2/transactions?${q}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const body = await res.json().catch(() => ({}));
  console.log("HTTP", res.status);
  const list = Array.isArray(body.data) ? body.data : [];
  console.log("Item keys:", list[0] ? Object.keys(list[0]) : Object.keys(body));
  for (const t of list) {
    console.log({
      id: t.id,
      bank_account_id: t.bank_account_id,
      account: mask(t.account_number),
      reference_number: t.reference_number,
      code: t.code,
      amount_in: t.amount_in,
      transaction_date: t.transaction_date,
      webhook_success: t.webhook_success,
    });
  }
}

function qr([bank, acc, amount, ref]) {
  if (!ref) {
    console.error("qr <BANK> <ACCOUNT> <AMOUNT> <REFERENCE>");
    process.exit(1);
  }
  const q = new URLSearchParams({ acc, bank, amount, des: ref });
  console.log(`https://qr.sepay.vn/img?${q}`);
}

function listen(port = 3033) {
  const secret = need("webhookSecret");
  const seen = new Set();
  createServer((req, res) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const raw = Buffer.concat(chunks);
      const reply = (code, obj) => {
        res
          .writeHead(code, { "content-type": "application/json" })
          .end(JSON.stringify(obj));
        console.log(`-> ${code}\n`);
      };
      console.log(
        `[${new Date().toISOString()}] ${req.method} ${req.url} (${raw.length} bytes)`,
      );
      console.log(
        "auth headers:",
        Object.keys(req.headers).filter((h) => /sepay|authorization/i.test(h)),
      );
      if (req.method !== "POST" || req.url !== "/webhook")
        return reply(404, {});

      const sig = String(req.headers["x-sepay-signature"] ?? "");
      const ts = Number(req.headers["x-sepay-timestamp"]);
      if (!sig || !ts) {
        console.log("REJECT missing signature/timestamp");
        return reply(401, {});
      }
      const drift = Math.abs(Date.now() / 1000 - ts);
      if (drift > TOLERANCE_SEC) {
        console.log(`REJECT stale timestamp (drift ${drift.toFixed(0)}s)`);
        return reply(401, {});
      }
      const expected = Buffer.from(sign(secret, ts, raw));
      const got = Buffer.from(sig);
      if (expected.length !== got.length || !timingSafeEqual(expected, got)) {
        console.log("REJECT bad signature");
        return reply(401, {});
      }

      let p;
      try {
        p = JSON.parse(raw.toString("utf8"));
      } catch {
        console.log("REJECT not JSON");
        return reply(400, {});
      }
      const replay = seen.has(p.id);
      seen.add(p.id);
      console.log(
        replay
          ? `REPLAY id=${p.id} (already seen, still 200)`
          : `ACCEPT id=${p.id}`,
      );
      console.log({
        id: p.id,
        gateway: p.gateway,
        transactionDate: p.transactionDate,
        accountNumber: mask(p.accountNumber),
        subAccount: mask(p.subAccount),
        code: p.code,
        content: p.content,
        transferType: p.transferType,
        transferAmount: p.transferAmount,
        referenceCode: p.referenceCode,
        keys: Object.keys(p),
      });
      reply(200, { success: true });
    });
  }).listen(port, "127.0.0.1", () =>
    console.log(`Listening on http://127.0.0.1:${port}/webhook`),
  );
}

async function selftest(port = 3033) {
  const secret = need("webhookSecret");
  const url = `http://127.0.0.1:${port}/webhook`;
  const raw = JSON.stringify({
    id: 999001,
    gateway: "TEST",
    transactionDate: "2026-12-02 10:00:00",
    accountNumber: "0000001234",
    subAccount: "",
    code: "RTFTEST01",
    content: "RTFTEST01 thanh toan",
    transferType: "in",
    description: "",
    transferAmount: 100000,
    accumulated: 0,
    referenceCode: "FT-SELFTEST",
  });
  const now = Math.floor(Date.now() / 1000);
  const send = (name, ts, sig, body = raw) =>
    fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-sepay-timestamp": String(ts),
        "x-sepay-signature": sig,
      },
      body,
    }).then(async (r) =>
      console.log(`${name.padEnd(14)} -> ${r.status} ${await r.text()}`),
    );
  await send("valid", now, sign(secret, now, raw));
  await send("replay", now, sign(secret, now, raw));
  await send(
    "tampered body",
    now,
    sign(secret, now, raw),
    raw.replace("100000", "100001"),
  );
  await send("wrong secret", now, sign(secret + "x", now, raw));
  await send("stale ts", now - 600, sign(secret, now - 600, raw));
}

const [cmd, ...args] = process.argv.slice(2);
const actions = {
  accounts,
  transactions: () => transactions(args),
  qr: () => qr(args),
  listen: () => listen(Number(args[0]) || 3033),
  selftest: () => selftest(Number(args[0]) || 3033),
};
if (!actions[cmd]) {
  console.error("Commands: accounts | transactions | qr | listen | selftest");
  process.exit(1);
}
await actions[cmd]();
