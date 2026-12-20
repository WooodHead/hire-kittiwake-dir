import test from "node:test";
import assert from "node:assert/strict";
import { createApi } from "../src/worker/api";

test("health endpoint reports catalog stats", async () => {
  const api = createApi();
  const res = await api.request("/api/health");
  assert.equal(res.status, 200);
  const body = (await res.json()) as { ok: boolean; productId: string; count: number };
  assert.equal(body.ok, true);
  assert.equal(body.productId, "hire-kittiwake-dir");
  assert.ok(body.count >= 120);
});

test("empty browser sign-out succeeds while cross-origin POST is rejected", async () => {
  const api = createApi();
  const okRes = await api.request("https://hirekittiwake.windseed.app/api/account/sign-out", {
    method: "POST",
    headers: { Origin: "https://hirekittiwake.windseed.app" },
  });
  assert.equal(okRes.status, 200);
  assert.match(okRes.headers.get("set-cookie") || "", /Max-Age=0/);

  const badRes = await api.request("https://hirekittiwake.windseed.app/api/account/sign-out", {
    method: "POST",
    headers: { Origin: "https://evil.example" },
  });
  assert.equal(badRes.status, 403);
});

test("pro workbook export requires session", async () => {
  const api = createApi();
  const res = await api.request("https://hirekittiwake.windseed.app/api/export/workbook?mode=pro", {
    method: "GET",
  });
  assert.equal(res.status, 401);
});

test("sample workbook export succeeds without login", async () => {
  const api = createApi();
  const res = await api.request("https://hirekittiwake.windseed.app/api/export/workbook?mode=sample", {
    method: "GET",
  });
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type") || "", /spreadsheetml/);
});
