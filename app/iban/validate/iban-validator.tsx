"use client";

import { useState } from "react";
import { IconCheck, IconClose, IconCopy, IconSearch } from "@/components/icons";
import type { IbanValidation } from "@/lib/iban-validate";

export function IbanValidator() {
  const [value, setValue] = useState("");
  const [result, setResult] = useState<IbanValidation | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const validate = async (raw: string) => {
    const iban = raw.trim();
    if (!iban) {
      setError("Enter an IBAN first.");
      return;
    }
    setBusy(true);
    setError(null);
    setResult(null);
    setCopied(false);
    try {
      const response = await fetch("/api/iban-validate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ iban }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(
          data !== null && typeof data === "object" && "error" in data && typeof data.error === "string"
            ? data.error
            : "Validation failed.",
        );
        return;
      }
      if (typeof data !== "object" || data === null || !("valid" in data) || typeof data.valid !== "boolean") {
        setError("The validator returned an unexpected response.");
        return;
      }
      const parsed = data as IbanValidation;
      setResult(parsed);
      if (parsed.printFormat) setValue(parsed.printFormat);
    } catch {
      setError("Could not reach the validator. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  const valid = result?.valid === true;

  return (
    <>
      <section className="panel">
        <form
          className="panel__body form"
          onSubmit={(event) => {
            event.preventDefault();
            validate(value);
          }}
        >
          <div className="field">
            <label className="field__label" htmlFor="iban-input">
              <IconSearch size={13} />
              IBAN
            </label>
            <div className="input-wrap input-wrap--lg">
              <input
                id="iban-input"
                className="input input--lg"
                value={value}
                onChange={(event) =>
                  setValue(
                    event.target.value
                      .replace(/[^A-Za-z0-9 ]/g, "")
                      .toUpperCase()
                      .slice(0, 42),
                  )
                }
                placeholder="DE52 5001 0517 4192 1472 96"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                maxLength={42}
                aria-describedby="iban-hint"
              />
              {value.length > 0 && (
                <button
                  type="button"
                  className="iconbtn"
                  onClick={() => setValue("")}
                  aria-label="Clear IBAN"
                >
                  <IconClose size={15} />
                </button>
              )}
            </div>
            <div className="meta-line" id="iban-hint">
              <span>Spaces and hyphens are ignored.</span>
            </div>
          </div>
          <div className="lookup-examples">
            <span className="lookup-examples__label">Try</span>
            <button
              type="button"
              className="lookup-example"
              onClick={() => {
                setValue("DE52 5001 0517 4192 1472 96");
                validate("DE52500105174192147296");
              }}
            >
              <span className="mono">DE52…7296</span>
              ING Germany
            </button>
          </div>
          <div className="form__foot">
            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy ? "Validating…" : "Validate IBAN"}
            </button>
          </div>
        </form>
      </section>

      <section className="iban-results" aria-live="polite" aria-busy={busy}>
        {busy ? (
          <div className="panel skeleton skeleton--tall" />
        ) : error ? (
          <div className="panel">
            <div className="empty">
              <span className="empty__title">{error}</span>
              <span>Check the IBAN and try again.</span>
            </div>
          </div>
        ) : result ? (
          <article className="iban-result" data-valid={valid}>
            <div className="iban-status">
              <span className="iban-status__icon" data-valid={valid}>
                {valid ? <IconCheck size={16} /> : <IconClose size={16} />}
              </span>
              <div className="iban-status__text">
                <strong>{valid ? "Valid IBAN" : "Invalid IBAN"}</strong>
                <span>
                  {valid ? (result.bank?.name ?? "Checksum verified") : "The checksum or format is wrong."}
                </span>
              </div>
              {valid && result.digitalFormat && (
                <button
                  type="button"
                  className="iconbtn"
                  onClick={() => copy(result.digitalFormat ?? "")}
                  aria-label="Copy IBAN"
                >
                  {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                </button>
              )}
            </div>
            {result.printFormat && (
              <div className="iban-print-row">
                <span className="iban-print mono">{result.printFormat}</span>
              </div>
            )}
            {!valid && result.error ? <p className="iban-error">{result.error}</p> : null}
            {valid ? (
              <>
                <div className="iban-facts">
                  <div className="iban-fact">
                    <span>Country</span>
                    <strong>{result.countryCode ?? "—"}</strong>
                  </div>
                  <div className="iban-fact">
                    <span>Checksum</span>
                    <strong className="mono">{result.checksum ?? "—"}</strong>
                  </div>
                  {result.bank?.bic && (
                    <div className="iban-fact">
                      <span>BIC</span>
                      <strong className="mono">{result.bank.bic}</strong>
                    </div>
                  )}
                </div>
                {result.bank?.address && (
                  <div className="iban-bank">
                    <span>Address</span>
                    <strong>{result.bank.address}</strong>
                  </div>
                )}
                {(result.bbanFields?.length ?? 0) > 0 && (
                  <div className="bban">
                    <span className="bban__title">BBAN</span>
                    <div className="bban-list">
                      {result.bbanFields?.map((field) => (
                        <div className="bban-row" key={field.type}>
                          <span>{field.type}</span>
                          <strong className="mono">{field.value}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {result.note && <p className="iban-note">{result.note}</p>}
              </>
            ) : null}
          </article>
        ) : (
          <div className="panel">
            <div className="empty">
              <span className="empty__title">No IBAN checked yet</span>
              <span>Checksum validation plus bank details from Wise.</span>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
