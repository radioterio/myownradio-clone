#!/usr/bin/env node
// Smoke test for the proxy/data layer. Run against the clone (default) or the
// live legacy app: BASE=https://radioter.io node scripts/smoke.mjs
const BASE = process.env.BASE ?? "http://localhost:3000";

let failures = 0;
const ok = (name, cond, extra = "") => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  (${extra})` : ""}`);
  if (!cond) failures++;
};

async function json(path) {
  const res = await fetch(`${BASE}${path}`);
  return { status: res.status, body: await res.json().catch(() => null) };
}

// 1. Envelope checks
{
  const { status, body } = await json("/api/v2/channels/popular?limit=1");
  ok("channels/popular envelope", status === 200 && body?.code === 1 && Array.isArray(body?.data?.channels?.items));
}
{
  const { body } = await json("/api/v2/stats/listeners");
  ok("stats/listeners is int", body?.code === 1 && Number.isInteger(body?.data));
}
{
  const { body } = await json("/api/v2/streams/getSchedule?stream_id=535");
  ok(
    "getSchedule shape",
    body?.code === 1 && Array.isArray(body?.data?.tracks) && Number.isInteger(body?.data?.current),
  );
}
{
  const { body } = await json("/api/v2/schedule/onSelectedChannels?stream_ids=535");
  ok("onSelectedChannels record", body?.code === 1 && typeof body?.data === "object");
}
{
  const { body } = await json("/api/v2/channels/suggest?query=radio");
  ok("suggest array", body?.code === 1 && Array.isArray(body?.data));
}
{
  const { status, body } = await json("/api/v2/self");
  ok("unauthed self is code:0 (HTTP 200)", status === 200 && body?.code === 0);
}

// 2. Cover redirect relay
{
  const res = await fetch(`${BASE}/content/streamcovers/stream00484_rdJXycYf.png?size=64`, {
    redirect: "manual",
  });
  ok("cover 302 relay", res.status >= 300 && res.status < 400 && !!res.headers.get("location"));
}

// 3. /flow streaming with ICY metadata
{
  const controller = new AbortController();
  try {
    const res = await fetch(`${BASE}/flow?s=535&f=mp3_128k`, {
      headers: { "icy-metadata": "1" },
      signal: controller.signal,
    });
    const metaint = res.headers.get("icy-metaint");
    const contentType = res.headers.get("content-type");
    let received = 0;
    const reader = res.body.getReader();
    const started = Date.now();
    while (received < 65536 && Date.now() - started < 15000) {
      const { done, value } = await reader.read();
      if (done) break;
      received += value?.length ?? 0;
    }
    controller.abort();
    ok("/flow icy-metaint present", !!metaint, `metaint=${metaint} type=${contentType}`);
    ok("/flow streams bytes", received >= 65536, `${received} bytes`);
  } catch (error) {
    if (error.name !== "AbortError") {
      ok("/flow reachable", false, String(error));
    }
  }
}

console.log(failures ? `\n${failures} failure(s)` : "\nAll smoke checks passed");
process.exit(failures ? 1 : 0);
