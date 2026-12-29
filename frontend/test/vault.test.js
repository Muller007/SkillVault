import test from "node:test";
import assert from "node:assert/strict";
import {
  professionals,
  initial,
  searchPros,
  saveProfile,
  addEvidence,
  makeRequest,
  changeStatus,
  allowed,
  today,
  read,
} from "../src/vault.js";
test("marketplace filters by query, location and evidence", () => {
  assert.equal(searchPros(professionals, { query: "assembly" }).length, 1);
  assert.equal(searchPros(professionals, { area: "Soweto" }).length, 1);
  assert.equal(searchPros(professionals, { evidenceOnly: true }).length, 5);
  assert.equal(searchPros(professionals, { query: "nonexistent" }).length, 0);
});
test("profile validates required values and deduplicates skills", () => {
  const p = initial().profile;
  assert.throws(() => saveProfile({ ...p, name: " ", skills: "Assembly" }, p));
  const next = saveProfile(
    { ...p, name: "Demo alias", skills: "Assembly, Repair, Assembly" },
    p,
  );
  assert.deepEqual(next.skills, ["Assembly", "Repair"]);
  assert.deepEqual(next.evidence, p.evidence);
});
test("evidence is self-submitted and validates input", () => {
  assert.throws(() =>
    addEvidence({ title: "", kind: "Work sample", description: "Example" }),
  );
  const e = addEvidence({
    title: "Sample",
    kind: "Work sample",
    description: "Fictional example",
  });
  assert.equal(e.title, "Sample");
  assert.equal(e.verified, undefined);
});
test("request lifecycle rejects invalid transitions and old dates", () => {
  assert.throws(() =>
    makeRequest(professionals[0], {
      description: "Demo job",
      date: "2000-01-01",
    }),
  );
  const r = makeRequest(professionals[0], {
    description: "Demo job",
    date: today(),
  });
  assert.equal(r.status, "Requested");
  assert.throws(() => changeStatus(r, "Completed"));
  const next = changeStatus(changeStatus(r, "Accepted"), "Completed");
  assert.deepEqual(allowed(next.status), []);
  assert.throws(() => changeStatus(next, "Cancelled"));
});
test("storage handles valid, missing and corrupt data", () => {
  const state = initial();
  assert.deepEqual(read({ getItem: () => JSON.stringify(state) }), state);
  assert.deepEqual(read({ getItem: () => null }), state);
  assert.deepEqual(read({ getItem: () => "{broken" }), state);
});
