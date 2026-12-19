"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconArrowRight } from "@/components/icons";
import type { BinLookup, BinRow } from "@/lib/bin-lookup";

const EXAMPLES = [
  { bin: "444363", label: "Visa" },
  { bin: "527912", label: "Mastercard" },
  { bin: "378282", label: "Amex" },
  { bin: "601111", label: "Discover" },
];

function titleCase(value: string) {
  return value.toLowerCase().replace(/\b[a-z]/g, (ch) => ch.toUpperCase());
}

function brandId(value: string) {
  const lower = value.toLowerCase();
  return lower.includes("visa")
    ? "visa"
    : lower.includes("master")
      ? "mastercard"
      : lower.includes("american express") || lower.includes("amex")
        ? "amex"
        : lower.includes("discover")
          ? "discover"
          : lower.includes("union")
            ? "unionpay"
            : lower.includes("jcb")
              ? "jcb"
              : lower.includes("maestro")
                ? "maestro"
                : lower.includes("diners")
                  ? "diners"
                  : "unknown";
}

type Entry = { key: string; result?: BinLookup; error?: string };

function RowMeta({ row }: { row: BinRow }) {
  const parts = [row.type ? titleCase(row.type) : null, row.issuer || null].filter(Boolean);
  return (
    <span className="quick-row__meta">
      {parts.length > 0 ? parts.join(" · ") : "No extra detail"}
      {row.countryCode ? <span className="lookup-cc mono">{row.countryCode}</span> : null}
    </span>
  );
}

export function QuickCheck() {
  const [value, setValue] = useState("");
  const [entry, setEntry] = useState<Entry | null>(null);
  const digits = value.replace(/\D/g, "").slice(0, 6);
  const current = entry?.key === digits ? entry : null;
  const busy = digits.length >= 4 && current === null;

  useEffect(() => {
    if (digits.length < 4) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/bin-lookup?bin=${digits}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw Error(`Lookup failed (${response.status})`);
        const result = (await response.json()) as BinLookup;
        setEntry({ key: digits, result });
      } catch {
        if (!controller.signal.aborted) setEntry({ key: digits, error: "Lookup failed. Try again." });
      }
    }, 200);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [digits]);

  const rows = current?.result?.rows ?? [];
  const shown = rows.slice(0, 3);

  return (
    <section className="quick" aria-labelledby="quick-title">
      <div className="quick__intro">
        <span className="quick__eyebrow">Live check</span>
        <h2 className="quick__title" id="quick-title">
          Look up a BIN without leaving the page.
        </h2>
        <p className="quick__sub">
          Six digits is enough to see brand, type, issuer, and country from the bundled dataset.
        </p>
        <Link className="quick__more" href="/lookup">
          Open full lookup
          <IconArrowRight size={14} />
        </Link>
      </div>

      <div className="quick__panel">
        <div className="input-wrap input-wrap--lg">
          <input
            className="input input--lg mono"
            value={value}
            onChange={(event) => setValue(event.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="444363"
            inputMode="numeric"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            maxLength={6}
            aria-label="BIN prefix"
            aria-describedby="quick-hint"
          />
        </div>

        <div className="lookup-examples">
          <span className="lookup-examples__label">Try</span>
          {EXAMPLES.map((example) => (
            <button
              key={example.bin}
              type="button"
              className="lookup-example"
              onClick={() => setValue(example.bin)}
            >
              <span className="mono">{example.bin}</span>
              {example.label}
            </button>
          ))}
        </div>

        <div className="quick__out" aria-live="polite" aria-busy={busy}>
          {digits.length < 4 ? (
            <span className="quick__hint" id="quick-hint">
              Type the first 4 digits to start, 6 for the exact issuer.
            </span>
          ) : busy ? (
            <span className="quick__hint">Checking…</span>
          ) : current?.error ? (
            <span className="quick__hint quick__hint--error">{current.error}</span>
          ) : rows.length === 0 ? (
            <span className="quick__hint">No match for {current?.result?.query ?? digits}.</span>
          ) : (
            <>
              <ul className="quick-rows">
                {shown.map((row) => (
                  <li key={row.bin} className="quick-row">
                    <span className="quick-row__bin mono">{row.bin}</span>
                    <span className="tag" data-brand={brandId(row.brand)}>
                      {titleCase(row.brand || "unknown")}
                    </span>
                    <RowMeta row={row} />
                  </li>
                ))}
              </ul>
              {rows.length > shown.length ? (
                <Link className="quick__more" href="/lookup">
                  {rows.length} matches, see all
                  <IconArrowRight size={14} />
                </Link>
              ) : null}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
