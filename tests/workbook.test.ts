import test from "node:test";
import assert from "node:assert/strict";
import { inflateRawSync } from "node:zlib";
import { buildHiringWorkbook } from "../src/lib/workbook";

function unzipEntries(bytes: Uint8Array): Map<string, string> {
  const buf = Buffer.from(bytes);
  const out = new Map<string, string>();
  let off = 0;
  while (off + 30 <= buf.length && buf.readUInt32LE(off) === 0x04034b50) {
    const method = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.subarray(off + 30, off + 30 + nameLen).toString("utf8");
    const dataStart = off + 30 + nameLen + extraLen;
    const raw = buf.subarray(dataStart, dataStart + compSize);
    const inflated = method === 8 ? inflateRawSync(raw) : raw;
    out.set(name, inflated.toString("utf8"));
    off = dataStart + compSize;
  }
  return out;
}

test("sample workbook generates 5 sheets with valid OOXML and formulas", () => {
  const bytes = buildHiringWorkbook("sample", { headcount: 50, activeJobs: 8, hiringSeats: 5, cycle: "annual" });
  const entries = unzipEntries(bytes);
  assert.ok(entries.has("xl/workbook.xml"));
  const wbXml = entries.get("xl/workbook.xml")!;
  assert.match(wbXml, /Inputs &amp; Summary/);
  assert.match(wbXml, /All Priced Plans/);
  assert.match(wbXml, /Headcount Cliffs/);
  assert.match(wbXml, /Open Source &amp; Licenses/);
  assert.match(wbXml, /Methodology &amp; Notes/);
  assert.match(entries.get("xl/worksheets/sheet2.xml") || "", /<f>/);
});

test("pro workbook generates full formulas for annual and monthly cycles", () => {
  const ann = buildHiringWorkbook("pro", { headcount: 100, activeJobs: 15, hiringSeats: 8, cycle: "annual" });
  const mon = buildHiringWorkbook("pro", { headcount: 100, activeJobs: 15, hiringSeats: 8, cycle: "monthly" });
  assert.ok(ann.length > 5000);
  assert.ok(mon.length > 5000);
  const s1 = unzipEntries(ann).get("xl/worksheets/sheet1.xml") || "";
  assert.match(s1, /MEDIAN/);
  assert.match(s1, /COUNTA/);
});

test("workbook contains non-legal-advice disclaimer", () => {
  const entries = unzipEntries(buildHiringWorkbook("pro"));
  const combined = [...entries.values()].join("\n");
  assert.match(combined, /do not constitute employment law/i);
});
