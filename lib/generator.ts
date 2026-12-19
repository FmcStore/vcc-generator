export type BrandId = "visa" | "mastercard" | "amex" | "unknown";

export type Brand = {
  id: BrandId;
  name: string;
  length: number;
  cvv: number;
  gaps: number[];
};

export const BRANDS: Record<BrandId, Brand> = {
  visa: { id: "visa", name: "Visa", length: 16, cvv: 3, gaps: [4, 4, 4, 4] },
  mastercard: {
    id: "mastercard",
    name: "Mastercard",
    length: 16,
    cvv: 3,
    gaps: [4, 4, 4, 4],
  },
  amex: { id: "amex", name: "Amex", length: 15, cvv: 4, gaps: [4, 6, 5] },
  unknown: { id: "unknown", name: "Card", length: 16, cvv: 3, gaps: [4, 4, 4, 4] },
};

export function digitsOnly(value: string): string {
  return value.replace(/\D+/g, "");
}

export function detectBrand(prefix: string): Brand {
  const bin = digitsOnly(prefix);
  if (/^3[47]/.test(bin)) return BRANDS.amex;
  if (/^4/.test(bin)) return BRANDS.visa;
  if (/^5[1-5]/.test(bin)) return BRANDS.mastercard;
  if (bin.length >= 4) {
    const head = Number(bin.slice(0, 4));
    if (head >= 2221 && head <= 2720) return BRANDS.mastercard;
  } else if (/^2[2-7]/.test(bin)) {
    return BRANDS.mastercard;
  }
  return BRANDS.unknown;
}

export function randomDigits(count: number): string {
  if (count <= 0) return "";
  const out: string[] = [];
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.getRandomValues) {
    const buf = new Uint8Array(Math.max(2 * count, 16));
    while (out.length < count) {
      cryptoObj.getRandomValues(buf);
      for (const byte of buf) {
        if (byte >= 250) continue;
        out.push(String(byte % 10));
        if (out.length === count) break;
      }
    }
    return out.join("");
  }
  for (let i = 0; i < count; i += 1) {
    out.push(String(Math.floor(10 * Math.random())));
  }
  return out.join("");
}

export function randomInt(min: number, max: number): number {
  if (max <= min) return min;
  const span = max - min + 1;
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.getRandomValues) {
    const ceiling = Math.floor(256 / span) * span;
    const buf = new Uint8Array(1);
    for (;;) {
      cryptoObj.getRandomValues(buf);
      if (buf[0] < ceiling) return min + (buf[0] % span);
    }
  }
  return min + Math.floor(Math.random() * span);
}

export function luhnCheckDigit(body: string): string {
  let sum = 0;
  let dbl = true;
  for (let i = body.length - 1; i >= 0; i -= 1) {
    let d = body.charCodeAt(i) - 48;
    if (d < 0 || d > 9) throw Error("luhnCheckDigit expects digits only");
    if (dbl && (d *= 2) > 9) d -= 9;
    sum += d;
    dbl = !dbl;
  }
  return String((10 - (sum % 10)) % 10);
}

export function makePan(prefix: string, brand: Brand = detectBrand(prefix)): string {
  const clean = digitsOnly(prefix);
  const target = Math.max(brand.length, clean.length + 1);
  const body = clean + randomDigits(target - 1 - clean.length);
  return body + luhnCheckDigit(body);
}

export type Card = {
  pan: string;
  month: string;
  year: string;
  cvv: string;
  brandId: BrandId;
};

export function cardLine(card: Card): string {
  return `${card.pan}|${card.month}|${card.year}|${card.cvv}`;
}

export function generateCards({
  bin,
  count = 1,
  month = null,
  year = null,
  yearPool,
}: {
  bin: string;
  count?: number;
  month?: number | null;
  year?: number | null;
  yearPool?: number[];
}): Card[] {
  const brand = detectBrand(bin);
  const pool = yearPool?.length ? yearPool : [new Date().getFullYear()];
  const cards: Card[] = [];
  for (let i = 0; i < count; i += 1) {
    const m = month ?? randomInt(1, 12);
    const y = year ?? pool[randomInt(0, pool.length - 1)];
    cards.push({
      pan: makePan(bin, brand),
      month: String(m).padStart(2, "0"),
      year: String(y % 100).padStart(2, "0"),
      cvv: randomDigits(brand.cvv),
      brandId: brand.id,
    });
  }
  return cards;
}
