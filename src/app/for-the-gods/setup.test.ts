import test from "node:test";
import assert from "node:assert/strict";
import {
  GODS,
  FACTIONS,
  FIRST_GAME_GODS,
  godCountFor,
  drawGods,
  placeGods,
  drawFaction,
  buildChecklist,
  parseSaved,
} from "./setup.ts";
import type { PlayerCount, SavedState } from "./setup.ts";

function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test("GODS has the 12 gods, unique, each with summary and power", () => {
  assert.equal(GODS.length, 12);
  assert.equal(new Set(GODS.map((g) => g.name)).size, 12);
  for (const g of GODS) {
    assert.ok(g.summary.length > 0);
    assert.ok(g.power.length > 0);
    assert.ok(g.power.startsWith(g.summary), g.name);
  }
});

test("Hermes and Hera summaries include the actual benefit", () => {
  const sum = (n: string) => GODS.find((g) => g.name === n)!.summary;
  assert.ok(sum("Hermes").includes("2 additional stones"));
  assert.ok(sum("Hera").includes("later turn"));
});

test("godCountFor", () => {
  assert.equal(godCountFor(2), 4);
  assert.equal(godCountFor(3), 5);
  assert.equal(godCountFor(4), 6);
});

test("drawGods returns the right number of unique known gods", () => {
  const known = new Set(GODS.map((g) => g.name));
  for (const p of [2, 3, 4] as PlayerCount[]) {
    for (let i = 0; i < 200; i++) {
      const drawn = drawGods(p, seeded(i + 1));
      assert.equal(drawn.length, godCountFor(p));
      assert.equal(new Set(drawn).size, drawn.length);
      assert.ok(drawn.every((n) => known.has(n)));
    }
  }
});

test("drawGods can produce every god", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 200; i++) {
    for (const n of drawGods(4, seeded(i + 1))) seen.add(n);
  }
  assert.equal(seen.size, 12);
});

test("placeGods assigns letters and tokens in order", () => {
  const placed = placeGods(["Poseidon", "Artemis", "Zeus", "Hermes", "Demeter", "Athena"]);
  assert.deepEqual(placed.map((p) => p.position), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(placed.map((p) => p.letter), ["A", "B", "C", "D", "E", "F"]);
  assert.deepEqual(placed.map((p) => p.tokens), [[10, 7], [8, 6], [7, 5], [6, 4], [12, 8], [10, 5]]);
  assert.equal(placed[0].god.name, "Poseidon");
});

test("FIRST_GAME_GODS matches the rulebook", () => {
  const two = ["Poseidon", "Artemis", "Zeus", "Hermes"];
  assert.deepEqual(FIRST_GAME_GODS[2], two);
  assert.deepEqual(FIRST_GAME_GODS[3], [...two, "Demeter"]);
  assert.deepEqual(FIRST_GAME_GODS[4], [...two, "Demeter", "Athena"]);
});

test("drawFaction never returns an excluded faction", () => {
  const seen = new Set<string>();
  for (let i = 0; i < 200; i++) {
    seen.add(drawFaction(["Orpheans", "Ichthyans"], seeded(i + 1)));
  }
  assert.deepEqual([...seen].sort(), ["Hippocreneans", "Kriosians"]);
  for (let i = 0; i < 50; i++) {
    assert.equal(drawFaction(["Orpheans", "Ichthyans", "Kriosians"], seeded(i + 1)), "Hippocreneans");
  }
  assert.equal(FACTIONS.length, 4);
});

test("drawFaction throws when all factions are excluded", () => {
  assert.throws(
    () => drawFaction(["Orpheans", "Hippocreneans", "Ichthyans", "Kriosians"]),
    /No factions left/,
  );
});

test("buildChecklist — 2 players", () => {
  assert.deepEqual(buildChecklist(2, ["Poseidon", "Artemis", "Zeus", "Hermes"]), [
    "Gold glory tokens: 15 + A–D (9 tokens)",
    "Krakens: block the harbours on both small islands (4 harbours)",
    "No silver or bronze tokens under the gold tokens",
    "God stones: 3 per god — 2 on the higher-value token's region, 1 on the lower",
    "Foundation stones supply beside the board (Zeus)",
    "Spare bronze glory tokens supply beside the board (Artemis)",
  ]);
});

test("buildChecklist — 3 players, no conditional supplies", () => {
  assert.deepEqual(buildChecklist(3, ["Apollo", "Ares", "Athena", "Demeter", "Hestia"]), [
    "Gold glory tokens: 15 + A–E (11 tokens)",
    'Krakens: block the small island with the city space labelled "4" (2 harbours)',
    "Silver 6 / bronze 3 tokens beneath each gold token showing that icon",
    "God stones: 4 per god — 2 on each region with that god's letter",
  ]);
});

test("buildChecklist — 4 players with Hephaestus, Hera, Aphrodite", () => {
  const list = buildChecklist(4, ["Hera", "Aphrodite", "Hephaestus", "Apollo", "Ares", "Athena"]);
  assert.deepEqual(list, [
    "Gold glory tokens: all 13 (15 + A–F)",
    "Silver 6 / bronze 3 tokens beneath each gold token showing that icon",
    "God stones: 4 per god — 2 on each region with that god's letter",
    "Foundation stones supply beside the board (Hera, Hephaestus)",
    "Spare silver glory tokens supply beside the board (Aphrodite)",
  ]);
});

const valid: SavedState = {
  playerCount: 2,
  gods: ["Poseidon", "Artemis", "Zeus", "Hermes"],
  firstPlayer: "Orpheans",
  rejected: ["Kriosians"],
  mode: "random",
};

test("parseSaved rejects bad input", () => {
  const bad = (o: unknown) => JSON.stringify(o);
  assert.equal(parseSaved(null), null);
  assert.equal(parseSaved("not json"), null);
  assert.equal(parseSaved("{}"), null);
  assert.equal(parseSaved(bad({ ...valid, gods: ["Poseidon", "Artemis", "Zeus", "Loki"] })), null);
  assert.equal(parseSaved(bad({ ...valid, firstPlayer: "Vikings" })), null);
  assert.equal(parseSaved(bad({ ...valid, rejected: ["Vikings"] })), null);
  assert.equal(parseSaved(bad({ ...valid, playerCount: 5 })), null);
  assert.equal(parseSaved(bad({ ...valid, gods: [...valid.gods, "Hera"] })), null);
  assert.equal(parseSaved(bad({ ...valid, gods: ["Poseidon", "Poseidon", "Zeus", "Hermes"] })), null);
  assert.equal(parseSaved(bad({ ...valid, rejected: ["Orpheans"] })), null);
  assert.equal(parseSaved(bad({ ...valid, mode: "other" })), null);
});

test("parseSaved accepts a valid state", () => {
  assert.deepEqual(parseSaved(JSON.stringify(valid)), valid);
});
