"use client";

import { useEffect, useState } from "react";
import { IconCheck, IconClose, IconCopy, IconSearch } from "@/components/icons";
import type { BinLookup, BinRow } from "@/lib/bin-lookup";

const EXAMPLES = [
  { bin: "424242", label: "Visa" },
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

function Meta({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="lookup-meta">
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}

function LookupCard({
  row,
  copied,
  onCopy,
}: {
  row: BinRow;
  copied: boolean;
  onCopy: () => void;
}) {
  const meta: { label: string; value: React.ReactNode }[] = [];
  if (row.issuer) meta.push({ label: "Issuer", value: row.issuer });
  if (row.country) {
    meta.push({
      label: "Country",
      value: (
        <>
          {row.countryCode ? <span className="lookup-cc mono">{row.countryCode}</span> : null}
          {titleCase(row.country)}
        </>
      ),
    });
  }
  if (row.category) meta.push({ label: "Category", value: titleCase(row.category) });

  return (
    <article className="lookup-card">
      <div className="lookup-card__head">
        <span className="lookup-card__bin mono">{row.bin}</span>
        <span className="tag" data-brand={brandId(row.brand)}>
          {titleCase(row.brand)}
        </span>
        {row.type ? <span className="lookup-card__type">{titleCase(row.type)}</span> : null}
        <button
          type="button"
          className="iconbtn lookup-card__copy"
          onClick={onCopy}
          aria-label={`Copy BIN ${row.bin}`}
        >
          {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
        </button>
      </div>
      {meta.length > 0 ? (
        <div className="lookup-card__meta">
          {meta.map((item) => (
            <Meta key={item.label} label={item.label}>
              {item.value}
            </Meta>
          ))}
        </div>
      ) : null}
    </article>
  );
}

type Entry = { key: string; result?: BinLookup; error?: string };

export function BinLookupPanel() {
  const [value, setValue] = useState("");
  const [entry, setEntry] = useState<Entry | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const digits = value.replace(/\D/g, "");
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
    }, 220);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [digits]);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied((prev) => (prev === text ? null : prev)), 1200);
    } catch {
      setCopied(null);
    }
  };

  const rows = current?.result?.rows ?? [];

  return (
    <>
      <section className="panel">
        <div className="panel__body form">
          <div className="field">
            <div className="field__head">
              <label className="field__label" htmlFor="bin-lookup">
                <IconSearch size={13} />
                BIN or card number
              </label>
            </div>
            <div className="input-wrap input-wrap--lg">
              <input
                id="bin-lookup"
                className="input input--lg"
                value={value}
                onChange={(event) =>
                  setValue(event.target.value.replace(/\D/g, "").slice(0, 19))
                }
                placeholder="424242"
                inputMode="numeric"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                maxLength={19}
                aria-describedby="bin-lookup-hint"
              />
              {value.length > 0 && (
                <button
                  type="button"
                  className="iconbtn"
                  onClick={() => setValue("")}
                  aria-label="Clear BIN"
                >
                  <IconClose size={15} />
                </button>
              )}
            </div>
            <div className="meta-line" id="bin-lookup-hint">
              <span>Type 4 digits to browse prefixes, or 6 for the exact issuer.</span>
            </div>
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
        </div>
      </section>

      <section className="lookup-results" aria-live="polite" aria-busy={busy}>
        {digits.length < 4 ? (
          <div className="panel">
            <div className="empty">
              <span className="empty__title">Enter at least 4 digits</span>
              <span>The first six digits are used for an exact lookup.</span>
            </div>
          </div>
        ) : busy ? (
          <div className="panel skeleton skeleton--tall" />
        ) : current?.error ? (
          <div className="panel">
            <div className="empty">
              <span className="empty__title">{current.error}</span>
              <span>Check your connection and try again.</span>
            </div>
          </div>
        ) : rows.length === 0 ? (
          <div className="panel">
            <div className="empty">
              <span className="empty__title">No match for {current?.result?.query ?? digits}</span>
              <span>Check the prefix or try another BIN.</span>
            </div>
          </div>
        ) : (
          <>
            <div className="lookup-summary">
              <span>
                {rows.length} {rows.length === 1 ? "match" : "matches"}
              </span>
              <span className="mono">{current?.result?.query}</span>
            </div>
            {rows.length === 1 ? (
              <div className="lookup-list">
                <LookupCard
                  row={rows[0]}
                  copied={copied === rows[0].bin}
                  onCopy={() => copy(rows[0].bin)}
                />
              </div>
            ) : (
              <div className="panel">
                <div className="lookup-table-wrap">
                  <table className="lookup-table">
                    <thead>
                      <tr>
                        <th>BIN</th>
                        <th>Brand</th>
                        <th>Type</th>
                        <th>Issuer</th>
                        <th>Country</th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row) => (
                        <tr key={row.bin}>
                          <td className="mono">{row.bin}</td>
                          <td>
                            <span className="tag" data-brand={brandId(row.brand)}>
                              {titleCase(row.brand)}
                            </span>
                          </td>
                          <td>{row.type ? titleCase(row.type) : "—"}</td>
                          <td className="lookup-table__issuer">{row.issuer || "—"}</td>
                          <td>
                            {row.country ? (
                              <>
                                {row.countryCode ? (
                                  <span className="lookup-cc mono">{row.countryCode}</span>
                                ) : null}
                                {titleCase(row.country)}
                              </>
                            ) : (
                              "—"
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </section>

    </>
  );
}
