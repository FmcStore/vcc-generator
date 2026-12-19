import seeds from "./data/bin-seeds.json";
import ranges from "./data/bin-ranges.json";

export type BinRow = {
  bin: string;
  brand: string;
  type: string;
  category: string;
  issuer: string;
  countryCode: string;
  country: string;
};

export type BinLookup = {
  status: "ok" | "short" | "empty";
  query: string;
  rows: BinRow[];
};

type RawRow = {
  bin: string;
  brand?: string | null;
  type?: string | null;
  category?: string | null;
  issuer?: string | null;
  countryCode?: string | null;
  country?: string | null;
};

const TABLE = new Map<string, BinRow>();

// Seeds win: they are the exact responses captured from the reference.
for (const entry of Object.values(seeds as Record<string, BinLookup>)) {
  for (const row of entry.rows as RawRow[]) {
    TABLE.set(row.bin, normalize(row));
  }
}

for (const row of ranges as RawRow[]) {
  if (TABLE.has(row.bin)) continue;
  TABLE.set(row.bin, normalize(row));
}

function normalize(row: RawRow): BinRow {
  return {
    bin: row.bin,
    brand: row.brand ?? "",
    type: row.type ?? "",
    category: row.category ?? "",
    issuer: row.issuer ?? "",
    countryCode: row.countryCode ?? "",
    country: row.country ?? "",
  };
}

const KEYS = [...TABLE.keys()].sort();

const SEED_LOOKUPS = seeds as Record<string, BinLookup>;

export function lookupBin(input: string): BinLookup {
  const query = input.replace(/\D/g, "");
  if (query.length < 4) return { status: "short", query, rows: [] };
  const seeded = SEED_LOOKUPS[query];
  if (seeded) return { ...seeded, query };
  const rows: BinRow[] = [];
  if (query.length <= 5) {
    for (const key of KEYS) {
      if (!key.startsWith(query)) continue;
      const row = TABLE.get(key);
      if (row) rows.push(row);
    }
  } else {
    const row = TABLE.get(query.slice(0, 6));
    if (row) rows.push(row);
  }
  return { status: rows.length > 0 ? "ok" : "empty", query, rows: rows.slice(0, 50) };
}
