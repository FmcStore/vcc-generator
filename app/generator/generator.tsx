"use client";

import { useMemo, useState } from "react";
import {
  IconCalendar,
  IconCard,
  IconClose,
  IconCopy,
  IconHash,
  IconMinus,
  IconPlus,
  IconTrash,
} from "@/components/icons";
import { BrandLogo } from "@/components/brand";
import { Select, Stepper, Toast, useToast, type Option } from "@/components/controls";
import {
  BRANDS,
  cardLine,
  detectBrand,
  digitsOnly,
  generateCards,
  type Card,
} from "@/lib/generator";

const MONTH_OPTIONS: Option[] = [
  { value: "auto", label: "Auto" },
  ...Array.from({ length: 12 }, (_, i) => ({
    value: String(i + 1),
    label: String(i + 1).padStart(2, "0"),
  })),
];

export function Generator({
  initialBin,
  initialMonth,
  initialYear,
  yearPool,
}: {
  initialBin: string;
  initialMonth?: string;
  initialYear?: string;
  yearPool: number[];
}) {
  const [mode, setMode] = useState<"single" | "batch">("single");
  const [bin, setBin] = useState(() => digitsOnly(initialBin).slice(0, 19));
  const [binsText, setBinsText] = useState("");
  const [month, setMonth] = useState<number | null>(() => {
    const n = Number(initialMonth);
    return Number.isInteger(n) && n >= 1 && n <= 12 ? n : null;
  });
  const [year, setYear] = useState<number | null>(() => {
    const n = Number(initialYear);
    return Number.isInteger(n) && n >= 2000 && n <= 2100 ? n : null;
  });
  const [quantity, setQuantity] = useState(10);
  const [cards, setCards] = useState<Card[]>([]);
  const { message, copy } = useToast();

  const digits = digitsOnly(bin);
  const brand = useMemo(() => detectBrand(digits), [digits]);
  const yearOptions = useMemo<Option[]>(
    () => [
      { value: "auto", label: "Auto" },
      ...yearPool.map((y) => ({ value: String(y), label: String(y) })),
    ],
    [yearPool],
  );
  const bins = useMemo(() => {
    if (mode === "single") return digits.length >= 4 ? [digits] : [];
    const seen = new Set<string>();
    return binsText
      .split(/[\s,;]+/)
      .map((part) => digitsOnly(part).slice(0, 19))
      .filter((part) => {
        if (part.length < 4 || seen.has(part)) return false;
        seen.add(part);
        return true;
      });
  }, [mode, digits, binsText]);
  const brandsInList = useMemo(() => {
    const seen = new Set<string>();
    for (const item of bins) seen.add(detectBrand(item).id);
    return Array.from(seen);
  }, [bins]);
  const ready = bins.length > 0;

  const generate = () => {
    setCards(
      bins
        .flatMap((item) =>
          generateCards({ bin: item, count: quantity, month, year, yearPool }),
        )
        .slice(0, 500),
    );
  };

  return (
    <>
      <section className="panel">
        <div className="panel__body form">
          <div className="field">
            <div className="field__head">
              <label className="field__label" htmlFor={mode === "single" ? "bin" : "bins"}>
                <IconCard size={13} />
                {mode === "single" ? "BIN prefix" : "BIN list"}
              </label>
              <div className="mode" role="tablist" aria-label="Input mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "single"}
                  data-active={mode === "single"}
                  onClick={() => setMode("single")}
                >
                  Single
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "batch"}
                  data-active={mode === "batch"}
                  onClick={() => setMode("batch")}
                >
                  Batch
                </button>
              </div>
            </div>
            {mode === "single" ? (
              <div className="input-wrap input-wrap--lg">
                <input
                  id="bin"
                  className="input input--lg"
                  value={bin}
                  onChange={(event) => setBin(digitsOnly(event.target.value).slice(0, 19))}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && ready) generate();
                  }}
                  placeholder="424242"
                  inputMode="numeric"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="go"
                  maxLength={19}
                  aria-label="BIN prefix"
                />
                {bin.length > 0 && (
                  <button
                    type="button"
                    className="iconbtn"
                    onClick={() => setBin("")}
                    aria-label="Clear BIN"
                  >
                    <IconClose size={15} />
                  </button>
                )}
              </div>
            ) : (
              <div className="textarea-wrap">
                <textarea
                  id="bins"
                  className="textarea"
                  value={binsText}
                  onChange={(event) => setBinsText(event.target.value)}
                  placeholder={"424242\n555555\n378282"}
                  spellCheck={false}
                  autoComplete="off"
                  aria-label="BIN list, one per line"
                />
                {binsText.length > 0 && (
                  <button
                    type="button"
                    className="iconbtn textarea__clear"
                    onClick={() => setBinsText("")}
                    aria-label="Clear list"
                  >
                    <IconClose size={15} />
                  </button>
                )}
              </div>
            )}
            <div className="meta-line">
              {mode === "single" ? (
                <>
                  <span className="tag" data-brand={brand.id}>
                    {brand.id === "mastercard" && <BrandLogo id={brand.id} size={11} />}
                    {brand.name}
                  </span>
                  <span className="mono">{digits.length}</span>
                  <span className="dot-sep" />
                  <span className="mono">{brand.length} digits</span>
                  <span className="dot-sep" />
                  <span className="mono">{brand.cvv} cvv</span>
                </>
              ) : (
                <>
                  {brandsInList.map((id) => (
                    <span key={id} className="tag" data-brand={id}>
                      {BRANDS[id as keyof typeof BRANDS].name}
                    </span>
                  ))}
                  <span className="mono">{bins.length} BIN</span>
                  <span className="dot-sep" />
                  <span className="mono">{Math.min(bins.length * quantity, 500)} cards</span>
                </>
              )}
            </div>
          </div>
          <div className="form__row">
            <Select
              label="Month"
              icon={<IconCalendar size={13} />}
              value={month === null ? "auto" : String(month)}
              options={MONTH_OPTIONS}
              onChange={(value) => setMonth(value === "auto" ? null : Number(value))}
            />
            <Select
              label="Year"
              icon={<IconCalendar size={13} />}
              value={year === null ? "auto" : String(year)}
              options={yearOptions}
              onChange={(value) => setYear(value === "auto" ? null : Number(value))}
            />
            <Stepper
              label="Quantity"
              icon={<IconHash size={13} />}
              value={quantity}
              onDec={() => setQuantity((value) => Math.max(1, value - 1))}
              onInc={() => setQuantity((value) => Math.min(50, value + 1))}
              decLabel="Fewer cards"
              incLabel="More cards"
            />
          </div>
          <div className="form__foot">
            <button
              type="button"
              className="btn btn--primary"
              onClick={generate}
              disabled={!ready}
            >
              <span className="btn__label">Generate</span>
              {bins.length > 0 && (
                <span className="btn__count">{Math.min(bins.length * quantity, 500)}</span>
              )}
            </button>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <span className="panel__title">
            Cardbox
            {cards.length > 0 && <span className="count">{cards.length}</span>}
          </span>
          <div className="panel__tools">
            <button
              type="button"
              className="iconbtn"
              onClick={() => copy(cards.map(cardLine).join("\n"), `${cards.length} copied`)}
              disabled={cards.length === 0}
              aria-label="Copy all"
            >
              <IconCopy size={14} />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => setCards([])}
              disabled={cards.length === 0}
              aria-label="Clear cardbox"
            >
              <IconTrash size={14} />
            </button>
          </div>
        </div>
        {cards.length === 0 ? (
          <div className="empty">
            <span className="mono">4242424242424242|02|29|273</span>
          </div>
        ) : (
          <div className="list scroller">
            {cards.map((card, index) => (
              <button
                key={`${card.pan}-${index}`}
                type="button"
                className="row"
                onClick={() => copy(cardLine(card))}
              >
                <span className="row__idx">{String(index + 1).padStart(2, "0")}</span>
                <span className="row__value">
                  <b>{card.pan}</b>|{card.month}|{card.year}|{card.cvv}
                </span>
                <span className="row__copy">
                  <IconCopy size={13} />
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      <Toast message={message} />
    </>
  );
}
