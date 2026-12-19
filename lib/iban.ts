export type IbanCountry = {
  key: string;
  iso: string;
  length: number;
  letters: number;
  name: string;
};

const NAME_OVERRIDES: Record<string, string> = {
  UAE: "United Arab Emirates",
  UK: "United Kingdom",
  Saudi: "Saudi Arabia",
  Dominicana: "Dominican Republic",
  Nicuragua: "Nicaragua",
  Macedonia: "North Macedonia",
  Virgin_Islands: "Virgin Islands",
  Costa_rica: "Costa Rica",
  Faroe_Islands: "Faroe Islands",
  Timor_Leste: "Timor-Leste",
  Sao_Tome_Principe: "São Tomé and Príncipe",
};

// key:iso:length:letters
const TABLE = [
  "Albania:AL:28:0", "Algeria:DZ:24:0", "Andorra:AD:24:0", "Angola:AO:25:0",
  "Austria:AT:20:0", "Azerbaijan:AZ:28:4", "Bahrain:BH:22:4", "Belgium:BE:16:0",
  "Benin:BJ:26:1", "Bosnia:BA:20:0", "Brazil:BR:29:0", "Bulgaria:BG:22:4",
  "Burkina_Faso:BF:27:0", "Burundi:BI:16:0", "Cameroon:CM:27:0", "Cape_Verde:CV:25:0",
  "Chad:TD:27:0", "Comoros:KM:27:0", "Congo:CG:27:0", "Costa_rica:CR:22:0",
  "Croatia:HR:21:0", "Cyprus:CY:28:0", "Czechia:CZ:24:0", "Denmark:DK:18:0",
  "Dominicana:DO:28:4", "Egypt:EG:27:0", "Estonia:EE:20:0", "Faroe_Islands:FO:18:0",
  "Finland:FI:18:0", "France:FR:27:0", "Gabon:GA:27:0", "Georgia:GE:22:0",
  "Germany:DE:22:0", "Gibraltar:GI:23:4", "Greece:GR:27:0", "Greenland:GL:18:0",
  "Guatemala:GT:28:0", "Honduras:HN:28:4", "Hungary:HU:28:0", "Iceland:IS:26:0",
  "Iran:IR:26:0", "Ireland:IE:22:4", "Israel:IL:23:0", "Italy:IT:27:1",
  "Ivory_Coast:CI:28:1", "Jordan:JO:30:4", "Kazakhstan:KZ:20:0", "Kosovo:XK:20:0",
  "Kuwait:KW:30:4", "Latvia:LV:21:4", "Lebanon:LB:28:0", "Liechtenstein:LI:21:0",
].join(",");

const TABLE_2 = [
  "Lithuania:LT:20:0", "Luxembourg:LU:20:0", "Macedonia:MK:19:0", "Madagascar:MG:27:0",
  "Mali:ML:28:1", "Malta:MT:31:4", "Mauritania:MR:27:0", "Mauritius:MU:30:4",
  "Moldova:MD:24:0", "Monaco:MC:27:0", "Montenegro:ME:22:0", "Morocco:MA:28:0",
  "Mozambique:MZ:25:0", "Netherlands:NL:18:4", "Nicuragua:NI:32:4", "Niger:NE:28:0",
  "Norway:NO:15:0", "Pakistan:PK:24:4", "Palestine:PS:29:4", "Poland:PL:28:0",
  "Portugal:PT:25:0", "Qatar:QA:29:4", "Romania:RO:24:4", "Saint_Lucia:LC:32:4",
  "San_Marino:SM:27:1", "Sao_Tome_Principe:ST:25:0", "Saudi:SA:24:0", "Senegal:SN:28:1",
  "Serbia:RS:22:0", "Seychelles:SC:31:4", "Slovakia:SK:24:0", "Slovenia:SI:19:0",
  "Spain:ES:24:0", "Sweden:SE:24:0", "Switzerland:CH:21:0", "Timor_Leste:TL:23:0",
  "Togo:TG:28:0", "Tunisia:TN:24:0", "Turkey:TR:26:0", "UAE:AE:23:0",
  "UK:GB:22:4", "Ukraine:UA:29:0", "Virgin_Islands:VG:24:4",
].join(",");

export const COUNTRIES: IbanCountry[] = `${TABLE},${TABLE_2}`
  .split(",")
  .map((row) => {
    const [key, iso, length, letters] = row.split(":");
    return {
      key,
      iso,
      length: Number(length),
      letters: Number(letters),
      name: NAME_OVERRIDES[key] ?? key.replace(/_/g, " "),
    };
  });

export const POPULAR_KEYS = [
  "Netherlands",
  "UK",
  "Germany",
  "France",
  "Spain",
  "Italy",
  "Switzerland",
  "Belgium",
  "UAE",
  "Saudi",
];

const POPULAR = new Set(POPULAR_KEYS);
export const POPULAR_COUNTRIES = POPULAR_KEYS.map((key) =>
  COUNTRIES.find((country) => country.key === key),
).filter((country): country is IbanCountry => country !== undefined);
export const OTHER_COUNTRIES = COUNTRIES.filter((country) => !POPULAR.has(country.key)).sort(
  (a, b) => a.name.localeCompare(b.name),
);

export function countryByKey(key: string): IbanCountry | undefined {
  return COUNTRIES.find((country) => country.key === key);
}

const NL_BANKS = ["ABNA", "RABO", "INGB"];
const UK_SORT = ["200318", "200326", "200353", "200378", "200380", "200384", "200395", "200401", "200404"];
const AL_BANKS = ["61456613", "13411321", "21451126", "87938313"];
const AT_BANKS = ["14000", "19360", "19470", "11000", "54000", "12000", "20604", "32000", "60000", "20404", "36218", "32195", "66163", "34000", "20111", "22500"];
const BE_BANKS = ["199", "173", "798", "587", "988", "817", "978", "548", "897", "557", "631", "519", "953", "663", "456", "233", "954", "812", "999", "561", "549", "957", "485", "321", "436", "429", "131", "735", "878"];
const GR_BANKS = ["010", "011", "014", "017"];
const HR_BANKS = ["2340009", "2500009", "2402006", "2360000", "2484008"];
const HU_BANKS = ["10700024", "13100007", "10918001"];
const AE_BANKS = ["021", "003", "033", "035", "026"];
const BG_BANKS = ["STSA9300", "UNCR7000", "RZBB9155", "TTBB9400", "BNPA9440", "IORT8094"];
const ES_BANKS = ["2100", "2095", "0081", "2080", "0182", "0487", "0075", "3190", "2038", "1465", "3004", "0128"];
const FR_BANKS = ["12739", "10096", "14508", "17569", "30003"];
const FR_BRANCHES = ["00070", "00050", "00040", "00030"];
const RO_BANKS = ["PORL", "RZBR"];
const PT_BANKS = ["00350651"];

const FR_LETTER_VALUES: Record<string, string> = {
  A: "1", B: "2", C: "3", D: "4", E: "5", F: "6", G: "7", H: "8", I: "9",
  J: "1", K: "2", L: "3", M: "4", N: "5", O: "6", P: "7", Q: "8", R: "9",
  S: "2", T: "3", U: "4", V: "5", W: "6", X: "7", Y: "8", Z: "9",
};

function fill(count: number, alphabet: string): string {
  const buf = new Uint32Array(count);
  crypto.getRandomValues(buf);
  let out = "";
  for (const value of buf) out += alphabet[value % alphabet.length];
  return out;
}

function digits(count: number, alphabet = "123456789"): string {
  return fill(count, alphabet);
}

function letters(count: number): string {
  return fill(count, "ABCDEFGHIJKLMNOPQRSTUVWXYZ");
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function norwegianCheck(value: string): number {
  const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 10; i += 1) sum += Number(value[i]) * weights[i];
  return (11 - (sum % 11)) % 11;
}

function spanishCheck(value: string): number {
  const odd = [1, 2, 4, 8, 5, 10, 9, 7, 3, 6];
  let sum = 0;
  for (let i = 0; i < 10; i += 1) sum += Number(value[i]) * odd[i];
  let check = 11 - (sum % 11);
  if (check === 11) check = 0;
  if (check === 10) check = 1;
  return check;
}

function mod97(value: string): number {
  let rem = 0;
  for (const ch of value) {
    const mapped = ch >= "A" && ch <= "Z" ? String(ch.charCodeAt(0) - 55) : ch;
    for (const digit of mapped) rem = (10 * rem + Number(digit)) % 97;
  }
  return rem;
}

function estonianCheck(value: string): string {
  const weights = [7, 3, 1];
  let sum = 0;
  for (let i = 0; i < value.length; i += 1) {
    sum += Number(value[value.length - 1 - i]) * weights[i % weights.length];
  }
  return String((10 - (sum % 10)) % 10);
}

function italianCin(value: string): string {
  const odd = [1, 0, 5, 7, 9, 13, 15, 17, 19, 21];
  let sum = 0;
  for (let i = 1; i < 22; i += 2) sum += Number(value[i]);
  for (let i = 0; i < 22; i += 2) sum += odd[Number(value[i])];
  return String.fromCharCode(65 + (sum % 26));
}

function portugueseCheck(value: string): string {
  const weights = [73, 17, 89, 38, 62, 45, 53, 15, 50, 5, 49, 34, 81, 76, 27, 90, 9, 30, 3];
  let sum = 0;
  for (let i = 0; i < 19; i += 1) sum += Number(value[i]) * weights[i];
  return String(97 - (sum % 97)).padStart(2, "0");
}

export function generateBban(country: IbanCountry): string {
  switch (country.key) {
    case "Netherlands":
      return pick(NL_BANKS) + digits(10, "0123456789");
    case "UK":
      return `BARC${pick(UK_SORT)}${digits(8)}`;
    case "Brazil":
      return `${digits(23)}${letters(1)}${digits(1)}`;
    case "Seychelles":
      return `${digits(24)}${letters(3)}`;
    case "Switzerland":
      return `89144${digits(12)}`;
    case "Mauritius":
      return `${letters(4)}${digits(19)}${letters(3)}`;
    case "Albania":
      return `${pick(AL_BANKS)}${digits(16)}`;
    case "Belgium": {
      const base = `${pick(BE_BANKS)}${digits(7)}`;
      const check = Number(base) % 97;
      return `${base}${String(check === 0 ? 97 : check).padStart(2, "0")}`;
    }
    case "Bosnia":
      return `102${digits(13)}`;
    case "Estonia": {
      const base = digits(13);
      return `12${base}${estonianCheck(base)}`;
    }
    case "Czechia":
      return `5051${digits(16)}`;
    case "Greece":
      return `${pick(GR_BANKS)}${digits(20)}`;
    case "Germany":
      return `50010517${digits(10)}`;
    case "Denmark":
      return `5051${digits(10)}`;
    case "Italy": {
      const base = `0300203280${digits(12)}`;
      return `${italianCin(base)}${base}`;
    }
    case "Luxembourg":
      return `010${digits(13)}`;
    case "Liechtenstein":
      return `08800${digits(12)}`;
    case "Ireland":
      return `BOFI900017${digits(8)}`;
    case "Poland":
      return `10902402${digits(16)}`;
    case "Austria":
      return `${pick(AT_BANKS)}${digits(11)}`;
    case "Croatia":
      return `${pick(HR_BANKS)}${digits(10)}`;
    case "Kosovo":
      return `11${digits(14)}`;
    case "San_Marino":
      return `0322509800${digits(13)}`;
    case "Hungary":
      return `${pick(HU_BANKS)}${digits(16)}`;
    case "UAE":
      return `${pick(AE_BANKS)}${digits(16)}`;
    case "Bulgaria":
      return `${pick(BG_BANKS)}${digits(10)}`;
    case "Spain": {
      const bank = pick(ES_BANKS) + digits(4);
      const account = digits(10);
      const bankCheck = spanishCheck(`00${bank}`);
      const accountCheck = spanishCheck(account);
      return `${bank}${bankCheck}${accountCheck}${account}`;
    }
    case "Turkey":
      return `00062${digits(17)}`;
    case "Norway": {
      let account = digits(10);
      let check = norwegianCheck(account);
      while (check === 10) {
        account = digits(10);
        check = norwegianCheck(account);
      }
      return `${account}${check}`;
    }
    case "Monaco":
    case "France": {
      const bank = pick(FR_BANKS);
      const branch = pick(FR_BRANCHES);
      const account = `${digits(10)}${letters(1)}`;
      const numeric = Number(account.replace(/[A-Z]/g, (ch) => FR_LETTER_VALUES[ch] ?? ""));
      const check = String(97 - ((89 * Number(bank) + 15 * Number(branch) + 3 * numeric) % 97)).padStart(2, "0");
      return `${bank}${branch}${account}${check}`;
    }
    case "Romania":
      return `${pick(RO_BANKS)}${digits(16)}`;
    case "Costa_rica":
      return `0${digits(17)}`;
    case "Portugal": {
      const base = `${pick(PT_BANKS)}${digits(11)}`;
      return `${base}${portugueseCheck(base)}`;
    }
    default: {
      const count = country.length - 4 - country.letters;
      return `${letters(country.letters)}${digits(count)}`;
    }
  }
}

export function generateIban(key: string): string {
  const country = countryByKey(key);
  if (!country) throw Error(`Unsupported IBAN country: ${key}`);
  const bban = generateBban(country);
  const check = 98 - mod97(`${bban}${country.iso}00`);
  const iban = `${country.iso}${String(check).padStart(2, "0")}${bban}`;
  if (iban.length !== country.length) {
    throw Error(`Generated ${country.key} IBAN has length ${iban.length}, expected ${country.length}`);
  }
  return iban;
}
