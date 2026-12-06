export type PlayerCount = 2 | 3 | 4;

export type GodName =
  | "Aphrodite"
  | "Apollo"
  | "Ares"
  | "Artemis"
  | "Athena"
  | "Demeter"
  | "Hephaestus"
  | "Hera"
  | "Hermes"
  | "Hestia"
  | "Poseidon"
  | "Zeus";

export type Letter = "A" | "B" | "C" | "D" | "E" | "F";

export type FactionName = "Orpheans" | "Hippocreneans" | "Ichthyans" | "Kriosians";

export interface God {
  name: GodName;
  summary: string;
  power: string;
}

export interface Faction {
  name: FactionName;
  colour: string;
  symbol: string;
}

export interface PlacedGod {
  position: number;
  letter: Letter;
  tokens: [number, number];
  god: God;
}

export interface SavedState {
  playerCount: PlayerCount;
  gods: GodName[];
  firstPlayer: FactionName;
  rejected: FactionName[];
  mode: "random" | "first-game";
}

function god(name: GodName, power: string, sentences = 1): God {
  let end = 0;
  for (let i = 0; i < sentences; i++) end = power.indexOf(".", end) + 1;
  const summary = power.slice(0, end);
  return { name, summary, power };
}

export const GODS: God[] = [
  god(
    "Aphrodite",
    "After you dedicate a temple to Aphrodite, gain a silver glory token at the end of the game if your Aphrodite temple is the tallest temple in the region. If your Aphrodite temple is not the single tallest temple in the region at the end of the game, you gain nothing more. That silver glory token is not awarded to another player. Glory tokens on the region still follow normal scoring rules at the end of the game. If the Aphrodite stone is taken by the power of Ares, the temple is no longer dedicated to Aphrodite, and it cannot earn that silver glory token, even if it remains the tallest.",
  ),
  god(
    "Apollo",
    "When you dedicate a temple to Apollo, at the end of your turn draw 7 stones instead of 5. If you cannot draw the full 7 stones, you trigger the game end.",
  ),
  god(
    "Ares",
    "When you dedicate a temple to Ares, remove the god stone from the top of another player's temple in the same region and immediately place it in your bag. The owner of that temple may re-dedicate it on a later turn. Removing a god stone from another player's temple never causes that player to remove or lose their player stones and foundation stones that they played, or glory tokens that they gained, when they established, elevated, or dedicated that temple.",
  ),
  god(
    "Artemis",
    "When you dedicate a temple to Artemis, gain a bronze glory token from the supply if at least one other ship is in the same harbour. If there is more than one other ship in that harbour, you still gain only one bronze glory token.",
  ),
  god(
    "Athena",
    "When you dedicate a temple to Athena, you may swap the location of the Athena temple with one of your other temples on the same island. You must exchange the entire temple stack containing the Athena god stone with another complete temple stack on that island. You cannot swap the Athena temple into a region in which you do not already have a temple.",
  ),
  god(
    "Demeter",
    "When you dedicate a temple to Demeter, you may use any stones left in your hand (except god stones) to elevate one of your other temples anywhere on the board. You may only elevate the other temple using stones remaining in your hand, following all the usual Elevate rules. You cannot establish a temple, and you cannot dedicate a temple.",
  ),
  god(
    "Hephaestus",
    "When you dedicate a temple to Hephaestus, take a foundation stone from the supply and add it to the base of that temple.",
  ),
  god(
    "Hera",
    "When you dedicate a temple to Hera, take a foundation stone from the supply and put it in your bag. If you draw this foundation stone on a later turn, you may add it to the base of any temple you establish or elevate that turn.",
    2,
  ),
  god(
    "Hermes",
    "When you dedicate a temple to Hermes, do not return any leftover stones to your bag. Instead, immediately draw 2 additional stones from your bag and complete another Move and Build phase following the normal rules. Then complete the Draw phase as normal. If you cannot draw the full 2 additional stones, you trigger the game end, but you may finish this turn.",
    2,
  ),
  god(
    "Hestia",
    "When you dedicate a temple to Hestia, you may build the temple using player stones of 2 different ranks. If you dedicate a temple to Hestia when establishing a new temple, you may combine player stones of 2 different ranks. You may place player stones in any order. If you dedicate a temple to Hestia when elevating an existing temple, you may use player stones of the rank already in the temple and of one other rank. You must place the new stones on top of the existing stones (but under the god stone). If you elevate the temple again on a later turn, you may use player stones of either rank already in the temple, but not add stones of a third, different rank. The entire temple becomes the rank of the top-most player stone. Replace the cornice accordingly.",
  ),
  god(
    "Poseidon",
    "Before you dedicate a temple to Poseidon, you may move your ship to any harbour for free, then dedicate your temple in that region to Poseidon. If you have the Poseidon stone in your hand, you may choose to use the power of Poseidon this turn, move to any harbour for free (instead of your Move action), and then perform your Build action. You must dedicate that temple to Poseidon this turn. If you do not or cannot dedicate your temple to Poseidon, you cannot use the power.",
  ),
  god(
    "Zeus",
    "When you dedicate a temple to Zeus, add a foundation stone to each of your other temples on the same island. Take foundation stones from the supply and add one to the base of each of your other already established temples on the same island as the Zeus temple (but not the Zeus temple itself).",
  ),
];

export const FACTIONS: Faction[] = [
  { name: "Orpheans", colour: "orange", symbol: "lyre" },
  { name: "Hippocreneans", colour: "blue", symbol: "winged horse" },
  { name: "Ichthyans", colour: "magenta", symbol: "two fish" },
  { name: "Kriosians", colour: "green", symbol: "ram" },
];

export const LETTER_TOKENS: Record<Letter, [number, number]> = {
  A: [10, 7],
  B: [8, 6],
  C: [7, 5],
  D: [6, 4],
  E: [12, 8],
  F: [10, 5],
};

const LETTERS: Letter[] = ["A", "B", "C", "D", "E", "F"];

const FIRST_GAME_TWO: GodName[] = ["Poseidon", "Artemis", "Zeus", "Hermes"];

export const FIRST_GAME_GODS: Record<PlayerCount, GodName[]> = {
  2: FIRST_GAME_TWO,
  3: [...FIRST_GAME_TWO, "Demeter"],
  4: [...FIRST_GAME_TWO, "Demeter", "Athena"],
};

export function godCountFor(p: PlayerCount): number {
  return p + 2;
}

export function drawGods(p: PlayerCount, rng: () => number = Math.random): GodName[] {
  const names = GODS.map((g) => g.name);
  for (let i = names.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [names[i], names[j]] = [names[j], names[i]];
  }
  return names.slice(0, godCountFor(p));
}

export function placeGods(names: GodName[]): PlacedGod[] {
  return names.map((name, i) => {
    const letter = LETTERS[i];
    return {
      position: i + 1,
      letter,
      tokens: LETTER_TOKENS[letter],
      god: GODS.find((g) => g.name === name)!,
    };
  });
}

export function drawFaction(exclude: FactionName[], rng: () => number = Math.random): FactionName {
  const pool = FACTIONS.filter((f) => !exclude.includes(f.name));
  if (pool.length === 0) throw new Error("No factions left");
  return pool[Math.floor(rng() * pool.length)].name;
}

export function buildChecklist(p: PlayerCount, gods: GodName[]): string[] {
  const lines: string[] = [];
  if (p === 2) lines.push("Gold glory tokens: 15 + A–D (9 tokens)");
  else if (p === 3) lines.push("Gold glory tokens: 15 + A–E (11 tokens)");
  else lines.push("Gold glory tokens: all 13 (15 + A–F)");

  if (p === 2) {
    lines.push("Krakens: block the harbours on both small islands (4 harbours)");
    lines.push("No silver or bronze tokens under the gold tokens");
    lines.push("God stones: 3 per god — 2 on the higher-value token's region, 1 on the lower");
  } else {
    if (p === 3) {
      lines.push('Krakens: block the small island with the city space labelled "4" (2 harbours)');
    }
    lines.push("Silver 6 / bronze 3 tokens beneath each gold token showing that icon");
    lines.push("God stones: 4 per god — 2 on each region with that god's letter");
  }

  const foundation = gods.filter((g) => g === "Hephaestus" || g === "Hera" || g === "Zeus");
  if (foundation.length > 0) {
    lines.push(`Foundation stones supply beside the board (${foundation.join(", ")})`);
  }
  if (gods.includes("Aphrodite")) {
    lines.push("Spare silver glory tokens supply beside the board (Aphrodite)");
  }
  if (gods.includes("Artemis")) {
    lines.push("Spare bronze glory tokens supply beside the board (Artemis)");
  }
  return lines;
}

const GOD_NAMES: string[] = GODS.map((g) => g.name);
const FACTION_NAMES: string[] = FACTIONS.map((f) => f.name);

export function parseSaved(raw: string | null): SavedState | null {
  if (raw === null) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const d = data as Record<string, unknown>;

  const pc = d.playerCount;
  if (pc !== 2 && pc !== 3 && pc !== 4) return null;
  if (d.mode !== "random" && d.mode !== "first-game") return null;

  if (!Array.isArray(d.gods) || d.gods.length !== godCountFor(pc)) return null;
  if (!d.gods.every((g) => typeof g === "string" && GOD_NAMES.includes(g))) return null;
  if (new Set(d.gods).size !== d.gods.length) return null;

  if (typeof d.firstPlayer !== "string" || !FACTION_NAMES.includes(d.firstPlayer)) return null;
  if (!Array.isArray(d.rejected)) return null;
  if (!d.rejected.every((f) => typeof f === "string" && FACTION_NAMES.includes(f))) return null;
  if (new Set(d.rejected).size !== d.rejected.length) return null;
  if (d.rejected.includes(d.firstPlayer)) return null;

  return {
    playerCount: pc,
    gods: d.gods as GodName[],
    firstPlayer: d.firstPlayer as FactionName,
    rejected: d.rejected as FactionName[],
    mode: d.mode,
  };
}
