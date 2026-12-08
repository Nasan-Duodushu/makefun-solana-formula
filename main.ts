import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Daily Solana research + alerting formula: a loop that would survive
// a quiet Sunday as well as a violent one. Named sources (Helius,
// Birdeye, Solscan), a fixed run order, a hard alert threshold with
// dedupe and muting so repeats never spam, and a fail-safe that pages
// once and serves a marked-stale snapshot instead of guessing.
const steps = [
  "Daily Solana research loop, 08:00 UTC.",
  "1) Pull: Helius webhooks + Birdeye price/volume + Solscan new pairs into Postgres via a cron worker.",
  "2) Score: an LLM pass ranks each token on volume spike, holder growth, and rug signals — liquidity locked, mint authority revoked.",
  "3) Alert: only scores 7/10 or higher hit Telegram, max 3 a day, dedupe by mint, mute repeats for 24h.",
  "4) Fail safe: a source down twice retries with backoff, then pages once and serves yesterday's snapshot marked stale — never silent, never a guess.",
];

async function main(): Promise<void> {
  const text = steps.join("\n");
  if (text.length < 1 || text.length > 600) {
    throw new Error(`entry must be 1-600 chars, got ${text.length}`);
  }
  for (const source of ["Helius", "Birdeye", "Solscan"]) {
    if (!text.includes(source)) {
      throw new Error(`formula must name its sources, missing ${source}`);
    }
  }
  // All four numbered steps must be present — pull, score, alert,
  // fail safe — or the loop has a hole in it.
  for (let n = 1; n <= 4; n++) {
    if (!text.includes(`${n})`)) {
      throw new Error(`formula is missing step ${n}`);
    }
  }
  const outDir = "/output";
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, "entry.txt"), text, "utf8");
  console.log(text);
}

await main();
