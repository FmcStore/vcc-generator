export type TotpOptions = {
  secret: string;
  digits: number;
  period: number;
  algorithm: "SHA-1" | "SHA-256" | "SHA-512";
};

export const TOTP_DEFAULTS: TotpOptions = {
  secret: "",
  digits: 6,
  period: 30,
  algorithm: "SHA-1",
};

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Decode(input: string): Uint8Array<ArrayBuffer> {
  const clean = input.replace(/[\s-]/g, "").replace(/=+$/, "").toUpperCase();
  if (clean.length === 0) return new Uint8Array(new ArrayBuffer(0));
  const bytes: number[] = [];
  let bits = 0;
  let buffer = 0;
  for (const ch of clean) {
    const value = BASE32_ALPHABET.indexOf(ch);
    if (value === -1) throw Error("Invalid base32 character");
    buffer = (buffer << 5) | value;
    bits += 5;
    if (bits >= 8) {
      bytes.push((buffer >>> (bits - 8)) & 255);
      bits -= 8;
      buffer &= (1 << bits) - 1;
    }
  }
  const out = new Uint8Array(new ArrayBuffer(bytes.length));
  out.set(bytes);
  return out;
}

export async function hotp(
  secret: Uint8Array<ArrayBuffer>,
  counter: number,
  digits: number,
  algorithm: string,
): Promise<string> {
  const msg = new Uint8Array(8);
  let value = counter;
  for (let i = 7; i >= 0; i -= 1) {
    msg[i] = value & 0xff;
    value = Math.floor(value / 256);
  }
  const key = await crypto.subtle.importKey(
    "raw",
    secret,
    { name: "HMAC", hash: algorithm },
    false,
    ["sign"],
  );
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, msg));
  const offset = mac[mac.length - 1] & 15;
  const code =
    (((mac[offset] & 127) << 24) |
      ((mac[offset + 1] & 255) << 16) |
      ((mac[offset + 2] & 255) << 8) |
      (mac[offset + 3] & 255)) %
    10 ** digits;
  return String(code).padStart(digits, "0");
}

export async function totpAt(options: TotpOptions, timeMs: number): Promise<string> {
  const secret = base32Decode(options.secret);
  if (secret.length === 0) throw Error("Empty secret");
  const counter = Math.floor(timeMs / 1000 / options.period);
  return hotp(secret, counter, options.digits, options.algorithm);
}

export type ParsedOtpauth = {
  secret: string;
  digits?: number;
  period?: number;
  algorithm?: TotpOptions["algorithm"];
};

export function parseOtpauth(raw: string): ParsedOtpauth {
  const trimmed = raw.trim();
  if (!trimmed.toLowerCase().startsWith("otpauth://")) return { secret: trimmed };
  const url = new URL(trimmed);
  const algorithm = url.searchParams.get("algorithm");
  const digits = Number(url.searchParams.get("digits"));
  const period = Number(url.searchParams.get("period"));
  return {
    secret: url.searchParams.get("secret") ?? "",
    digits: digits === 6 || digits === 8 ? digits : undefined,
    period: Number.isFinite(period) && period >= 10 && period <= 120 ? period : undefined,
    algorithm:
      algorithm === "SHA256" || algorithm === "SHA-256"
        ? "SHA-256"
        : algorithm === "SHA512" || algorithm === "SHA-512"
          ? "SHA-512"
          : algorithm
            ? "SHA-1"
            : undefined,
  };
}
