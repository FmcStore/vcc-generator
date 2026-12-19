"use client";

import { useEffect, useMemo, useState } from "react";
import { IconClose, IconCopy, IconKey } from "@/components/icons";
import { Select, Toast, useToast, type Option } from "@/components/controls";
import { TOTP_DEFAULTS, parseOtpauth, totpAt, type TotpOptions } from "@/lib/totp";

const DIGIT_OPTIONS: Option[] = [
  { value: "6", label: "6" },
  { value: "8", label: "8" },
];
const PERIOD_OPTIONS: Option[] = [
  { value: "30", label: "30s" },
  { value: "60", label: "60s" },
];
const ALGORITHM_OPTIONS: Option[] = [
  { value: "SHA-1", label: "SHA-1" },
  { value: "SHA-256", label: "SHA-256" },
  { value: "SHA-512", label: "SHA-512" },
];

type Result = { key: string; code: string; error: string | null };

export function TotpPanel() {
  const [secret, setSecret] = useState("");
  const [options, setOptions] = useState<Omit<TotpOptions, "secret">>({
    digits: TOTP_DEFAULTS.digits,
    period: TOTP_DEFAULTS.period,
    algorithm: TOTP_DEFAULTS.algorithm,
  });
  const [result, setResult] = useState<Result | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const { message, copy } = useToast();

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, []);

  const config = useMemo<TotpOptions>(
    () => ({
      secret,
      digits: options.digits,
      period: options.period,
      algorithm: options.algorithm,
    }),
    [secret, options],
  );

  const applyOtpauth = (raw: string) => {
    if (!raw.trim().toLowerCase().startsWith("otpauth://")) return;
    const parsed = parseOtpauth(raw);
    if (!parsed.secret) return;
    setSecret(parsed.secret);
    setOptions((prev) => ({
      ...prev,
      digits: parsed.digits ?? prev.digits,
      period: parsed.period ?? prev.period,
      algorithm: parsed.algorithm ?? prev.algorithm,
    }));
  };

  const counter = now === null ? null : Math.floor(now / 1000 / config.period);
  const key = `${config.secret}|${config.digits}|${config.period}|${config.algorithm}|${counter}`;

  useEffect(() => {
    if (counter === null || config.secret === "") return;
    let cancelled = false;
    totpAt(config, counter * config.period * 1000)
      .then((code) => {
        if (!cancelled) setResult({ key, code, error: null });
      })
      .catch((error) => {
        if (!cancelled) {
          setResult({
            key,
            code: "",
            error: error instanceof Error ? error.message : "Invalid secret",
          });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [counter, config, key]);

  const current = result?.key === key ? result : null;
  const code = current?.code ?? "";
  const error = config.secret === "" ? null : (current?.error ?? null);
  const remaining =
    now === null
      ? config.period
      : Math.max(0, Math.ceil(config.period - (now / 1000) % config.period));
  const progress = remaining / config.period;
  const half = Math.ceil(code.length / 2);
  const circumference = 2 * Math.PI * 18;

  return (
    <>
      <section className="panel">
        <div className="panel__body form">
          <div className="field">
            <label className="field__label" htmlFor="secret">
              <IconKey size={13} />
              Secret
            </label>
            <div className="input-wrap input-wrap--lg">
              <input
                id="secret"
                className="input input--lg"
                value={secret}
                onChange={(event) => setSecret(event.target.value)}
                onBlur={(event) => applyOtpauth(event.target.value)}
                onPaste={(event) => {
                  const text = event.clipboardData.getData("text");
                  if (text.trim().toLowerCase().startsWith("otpauth://")) {
                    event.preventDefault();
                    applyOtpauth(text);
                  }
                }}
                placeholder="JBSWY3DPEHPK3PXP"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label="TOTP secret or otpauth URI"
              />
              {secret.length > 0 && (
                <button
                  type="button"
                  className="iconbtn"
                  onClick={() => setSecret("")}
                  aria-label="Clear secret"
                >
                  <IconClose size={15} />
                </button>
              )}
            </div>
            <div className="meta-line">
              <span className="mono">
                {config.algorithm} · {config.period}s
              </span>
              <span className="dot-sep" />
              <span className="mono">{config.digits} digits</span>
              {error && (
                <>
                  <span className="dot-sep" />
                  <span style={{ color: "var(--danger)" }}>{error}</span>
                </>
              )}
            </div>
          </div>
          <div className="form__row">
            <Select
              label="Digits"
              value={String(options.digits)}
              options={DIGIT_OPTIONS}
              onChange={(value) => setOptions((prev) => ({ ...prev, digits: Number(value) }))}
            />
            <Select
              label="Period"
              value={String(options.period)}
              options={PERIOD_OPTIONS}
              onChange={(value) => setOptions((prev) => ({ ...prev, period: Number(value) }))}
            />
            <Select
              label="Algorithm"
              value={options.algorithm}
              options={ALGORITHM_OPTIONS}
              onChange={(value) =>
                setOptions((prev) => ({ ...prev, algorithm: value as TotpOptions["algorithm"] }))
              }
            />
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <span className="panel__title">Code</span>
          <button
            type="button"
            className="iconbtn"
            onClick={() => code && copy(code)}
            disabled={!code}
            aria-label="Copy code"
          >
            <IconCopy size={14} />
          </button>
        </div>
        <div className="code-panel">
          <div className="code-row">
            <span className="code-digits" data-empty={code === ""}>
              {code ? `${code.slice(0, half)} ${code.slice(half)}` : "•".repeat(config.digits)}
            </span>
            <span className="ring">
              <svg width="44" height="44" viewBox="0 0 44 44">
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="rgba(0,0,0,0.09)"
                  strokeWidth="3"
                />
                <circle
                  cx="22"
                  cy="22"
                  r="18"
                  fill="none"
                  stroke="url(#ring)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={circumference * (1 - progress)}
                />
                <defs>
                  <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#486f5a" />
                    <stop offset="1" stopColor="#8fae9c" />
                  </linearGradient>
                </defs>
              </svg>
              <span className="ring__num">{remaining}</span>
            </span>
          </div>
          <div className="bar">
            <i style={{ width: `${100 * progress}%` }} />
          </div>
        </div>
      </section>

      <Toast message={message} />
    </>
  );
}
