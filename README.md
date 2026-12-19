# guar

Card and token utilities in one small Next.js app: Luhn-valid PAN generation, BIN lookup, IBAN generation and validation, and RFC 6238 TOTP codes.

Everything runs locally. No sign-up, no accounts, no external API calls at runtime. All data ships with the repo.

## Features

- **Generator** (`/generator`): build Luhn-valid card numbers from any prefix, single or batch, with month/year prefill and brand detection for Visa, Mastercard, and Amex.
- **BIN Lookup** (`/lookup`): check a prefix against 3,442 bundled BIN records and see scheme, type, category, issuer, and country.
- **Free BIN** (`/free-bin`): named test prefixes with network and region details.
- **IBAN Generator** (`/iban`): checksum-valid IBANs for 95 countries, with print formatting and BBAN field breakdown.
- **IBAN Validation** (`/iban/validate`): check an IBAN, see the checksum, country, and per-field BBAN values.
- **TOTP** (`/totp`): RFC 6238 codes with SHA-1, SHA-256, or SHA-512, selectable digits and period, live countdown, and one-click copy.

## Tech stack

- Next.js 16 (App Router) with React 19 and TypeScript
- Plain CSS with design tokens, no UI framework
- Local datasets in `lib/data` (BIN ranges and seeds)

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

## Routes

| Route | What it does |
| --- | --- |
| `/` | Landing page with tool index |
| `/generator` | Card number generator |
| `/lookup` | BIN lookup |
| `/free-bin` | Free BIN list |
| `/free-bin/[slug]` | Single free BIN detail |
| `/iban` | IBAN generator |
| `/iban/validate` | IBAN validator |
| `/totp` | TOTP generator |

## API

`GET /api/bin-lookup?bin=414720`

```json
{
  "status": "ok",
  "query": "414720",
  "rows": [
    {
      "bin": "414720",
      "brand": "VISA",
      "type": "CREDIT",
      "category": "",
      "issuer": "CHASE",
      "countryCode": "US",
      "country": "UNITED STATES"
    }
  ]
}
```

`POST /api/iban-validate` with `{"iban":"DE89370400440532013000"}`

```json
{
  "valid": true,
  "digitalFormat": "DE89370400440532013000",
  "printFormat": "DE89 3704 0044 0532 0130 00",
  "countryCode": "DE",
  "checksum": "89",
  "bank": null,
  "bbanFields": [{ "type": "bank code", "value": "37040044" }]
}
```

## Project layout

```
app/            routes, API handlers, global CSS
components/     shell, controls, icons, brand marks
lib/            generator, BIN lookup, IBAN, TOTP logic and datasets
lib/data/       BIN ranges, BIN seeds, ranges CSV
public/media/   self-hosted font files
```

## Notes

- Card numbers generated here are test data. They pass the Luhn check and nothing else. Do not use them for payments or anything that needs a real account.
- BIN data is a static snapshot bundled in the repo. It is not a live issuer feed.
- IBANs are generated with a valid checksum for the selected country. They are not tied to real accounts.
