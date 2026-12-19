import { COUNTRIES, type IbanCountry } from "./iban";

export type IbanBank = { name: string; bic?: string; address?: string };

export type IbanField = { type: string; value: string };

export type IbanValidation = {
  valid: boolean;
  digitalFormat?: string;
  printFormat?: string;
  countryCode?: string;
  checksum?: string;
  bank?: IbanBank | null;
  bbanFields?: IbanField[];
  lookup?: "ok" | "unavailable";
  note?: string;
  error?: string;
};

const BY_ISO = new Map<string, IbanCountry>(COUNTRIES.map((country) => [country.iso, country]));

// BBAN field layout per ISO code, as reported by the reference lookup.
const BBAN_SPEC: Record<string, [string, number][]> = {
  AD: [["bank code", 4], ["branch code", 4], ["account number", 12]],
  AL: [["bank code", 3], ["branch code", 4], ["national check digit", 1], ["account number", 16]],
  AT: [["bank code", 5], ["account number", 11]],
  AZ: [["bank code", 4], ["account number", 20]],
  BA: [["bank code", 3], ["branch code", 3], ["account number", 8], ["national check digit", 2]],
  BE: [["bank code", 3], ["account number", 7], ["national check digit", 2]],
  BH: [["bank code", 4], ["account number", 14]],
  CR: [["skip", 1], ["bank code", 3], ["account number", 14]],
  CY: [["bank code", 3], ["branch code", 5], ["account number", 16]],
  CZ: [["bank code", 4], ["account number", 16]],
  DE: [["bank code", 8], ["account number", 10]],
  DK: [["bank code", 4], ["account number", 10]],
  DO: [["bank code", 4], ["account number", 20]],
  EE: [["bank code", 2], ["branch code", 2], ["account number", 11], ["national check digit", 1]],
  FI: [["bank code", 6], ["account number", 7], ["national check digit", 1]],
  FO: [["bank code", 4], ["account number", 9], ["national check digit", 1]],
  FR: [["bank code", 5], ["branch code", 5], ["account number", 11], ["national check digit", 2]],
  GL: [["bank code", 4], ["account number", 10]],
  GR: [["bank code", 3], ["branch code", 4], ["account number", 16]],
  GT: [["bank code", 4], ["account number", 20]],
  HR: [["bank code", 7], ["account number", 10]],
  HU: [["bank code", 3], ["branch code", 4], ["account number", 16], ["national check digit", 1]],
  IL: [["bank code", 3], ["branch code", 3], ["account number", 13]],
  IS: [["bank code", 4], ["branch code", 2], ["account number", 6], ["identification number", 10]],
  IT: [["national check digit", 1], ["bank code", 5], ["branch code", 5], ["account number", 12]],
  KZ: [["bank code", 3], ["account number", 13]],
  LB: [["bank code", 4], ["account number", 20]],
  LI: [["bank code", 5], ["account number", 12]],
  LT: [["bank code", 5], ["account number", 11]],
  LU: [["bank code", 3], ["account number", 13]],
  LV: [["bank code", 4], ["account number", 13]],
  MK: [["bank code", 3], ["account number", 10], ["national check digit", 2]],
  MR: [["bank code", 5], ["branch code", 5], ["account number", 11], ["national check digit", 2]],
  XK: [["bank code", 2], ["branch code", 2], ["account number", 10], ["national check digit", 2]],
};

// Bank directory keyed by country + leading bank code in the BBAN.
const BANKS: Record<string, IbanBank> = {
  "DE50010517": {
    name: "ING-DIBA AG (RETAIL BANKING)",
    bic: "INGDEFFXXX",
  },
  BE634: {
    name: "BANQUE NAGELMACKERS SA",
    bic: "BNAGBEBBXXX",
    address: "RUE MONTOYER 14, BRUSSELS, BELGIUM",
  },
  GR731: {
    name: "TFI ECOMMPAY LTD FOREIGN BRANCH",
    bic: "TFIMGRAAXXX",
    address: "166 A, 2 KIFISSIAS AVENUE CORNER, WITH SOFOKLEOUS OFFICE 004, MAROUSI, GREECE",
  },
};

function mod97(value: string): number {
  let remainder = 0;
  for (const ch of value) {
    const mapped = ch >= "A" && ch <= "Z" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const digit of mapped) remainder = (10 * remainder + Number(digit)) % 97;
  }
  return remainder;
}

export function groupIban(value: string): string {
  return value.replace(/(.{4})/g, "$1 ").trim();
}

function fieldsFor(countryCode: string, bban: string): IbanField[] {
  const spec = BBAN_SPEC[countryCode];
  if (!spec) return [];
  const total = spec.reduce((sum, [, length]) => sum + length, 0);
  if (total !== bban.length) return [];
  const fields: IbanField[] = [];
  let offset = 0;
  for (const [type, length] of spec) {
    if (type !== "skip") fields.push({ type, value: bban.slice(offset, offset + length) });
    offset += length;
  }
  return fields;
}

function bankFor(countryCode: string, bban: string): IbanBank | null {
  let offset = 0;
  for (const [type, length] of BBAN_SPEC[countryCode] ?? []) {
    if (type === "bank code") {
      return BANKS[`${countryCode}${bban.slice(offset, offset + length)}`] ?? null;
    }
    offset += length;
  }
  return null;
}

function fail(error: string, extra: Partial<IbanValidation> = {}): IbanValidation {
  return { valid: false, bbanFields: [], bank: null, ...extra, error };
}

export function validateIban(raw: string): IbanValidation {
  const compact = raw.replace(/[\s-]/g, "").toUpperCase();
  if (compact === "") return fail("Enter an IBAN.");

  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(compact)) {
    return fail("Use a two-letter country code, two check digits, and the account part.");
  }
  if (compact.length < 15 || compact.length > 34) {
    return fail("An IBAN must be 15 to 34 characters.");
  }

  const countryCode = compact.slice(0, 2);
  const country = BY_ISO.get(countryCode);
  if (!country) {
    return fail(`${countryCode} isn't a country we know.`, { countryCode });
  }

  const printFormat = groupIban(compact);
  const checksum = compact.slice(2, 4);
  if (compact.length !== country.length) {
    return fail(
      `A ${country.name} IBAN is ${country.length} characters, not ${compact.length}.`,
      { countryCode, checksum, digitalFormat: compact, printFormat },
    );
  }

  const rearranged = compact.slice(4) + countryCode + checksum;
  if (mod97(rearranged) !== 1) {
    return fail("Checksum failed. Check the digits and try again.", {
      countryCode,
      checksum,
      digitalFormat: compact,
      printFormat,
    });
  }

  const bban = compact.slice(4);
  const bbanFields = fieldsFor(countryCode, bban);
  const bank = bankFor(countryCode, bban);
  const base: IbanValidation = {
    valid: true,
    digitalFormat: compact,
    printFormat,
    countryCode,
    checksum,
    bank,
    bbanFields,
  };
  if (bank) return { ...base, lookup: "ok" };
  const hasBankField = bbanFields.some((field) => field.type === "bank code");
  return {
    ...base,
    lookup: "unavailable",
    note: hasBankField
      ? "Checksum is valid, but this bank isn't in the lookup."
      : "Checksum is valid, but no bank details were found for this IBAN.",
  };
}
