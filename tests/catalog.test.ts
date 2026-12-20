import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { commercialItems, estimateMonthlyCost, items, ossItems } from "../src/lib/catalog";
import { BUDGET_SCENARIOS, COMPARE_PAIRS, GUIDES } from "../src/data/collections";

test("catalog has balanced coverage, verified USD rates, and active OSS repos", () => {
  assert.ok(items.length >= 150, `Expected >=150 items, got ${items.length}`);
  assert.ok(commercialItems.length >= 40, `Expected >=40 commercial USD rates, got ${commercialItems.length}`);
  assert.ok(ossItems.length >= 20, `Expected >=20 OSS items, got ${ossItems.length}`);
  for (const it of ossItems) {
    assert.ok(it.license && it.license !== "NOASSERTION", `Unclear license on ${it.slug}`);
  }
});

test("every catalog item has 1:1 local logo and preview image", () => {
  const logoDir = path.resolve("public/media/logos");
  const prevDir = path.resolve("public/media/previews");
  const logos = new Set(fs.readdirSync(logoDir).filter((f) => f.endsWith(".png")));
  const prevs = new Set(fs.readdirSync(prevDir).filter((f) => f.endsWith(".jpg")));
  assert.equal(logos.size, items.length, `Logo count ${logos.size} != items ${items.length}`);
  assert.equal(prevs.size, items.length, `Preview count ${prevs.size} != items ${items.length}`);
  for (const it of items) {
    assert.ok(logos.has(`${it.slug}.png`), `Missing logo ${it.slug}`);
    assert.ok(prevs.has(`${it.slug}.jpg`), `Missing preview ${it.slug}`);
  }
});

test("collections satisfy directory structure counts and valid slugs", () => {
  assert.equal(COMPARE_PAIRS.length, 28);
  assert.equal(BUDGET_SCENARIOS.length, 24);
  assert.equal(GUIDES.length, 4);
  const slugs = new Set(items.map((x) => x.slug));
  for (const p of COMPARE_PAIRS) {
    assert.ok(slugs.has(p.left), `Missing pair left ${p.left}`);
    assert.ok(slugs.has(p.right), `Missing pair right ${p.right}`);
  }
  const seatTool = commercialItems.find((it) => it.rate?.unit === "per_seat");
  assert.ok(seatTool);
  const c2 = estimateMonthlyCost(seatTool!, { headcount: 20, activeJobs: 4, hiringSeats: 2, cycle: "annual" });
  const c5 = estimateMonthlyCost(seatTool!, { headcount: 20, activeJobs: 4, hiringSeats: 5, cycle: "annual" });
  assert.ok(c2 !== null && c5 !== null && c5 > c2);
});
