"use client";

import { useState } from "react";
import { IconCopy, IconGlobe, IconHash, IconTrash } from "@/components/icons";
import { StepperControl, Toast, useToast } from "@/components/controls";
import {
  COUNTRIES,
  OTHER_COUNTRIES,
  POPULAR_COUNTRIES,
  countryByKey,
  generateIban,
} from "@/lib/iban";

export function IbanGenerator() {
  const [country, setCountry] = useState("Netherlands");
  const [quantity, setQuantity] = useState(5);
  const [list, setList] = useState<string[]>([]);
  const { message, copy, show } = useToast();
  const selected = countryByKey(country) ?? COUNTRIES[0];

  const generate = () => {
    try {
      setList(Array.from({ length: quantity }, () => generateIban(selected.key)));
    } catch {
      show("Could not generate");
    }
  };

  return (
    <>
      <section className="panel">
        <div className="panel__body form">
          <div className="iban-form__row">
            <div className="field">
              <label className="field__label" htmlFor="iban-country">
                <IconGlobe size={13} />
                Country
              </label>
              <select
                id="iban-country"
                className="select-input"
                value={selected.key}
                onChange={(event) => {
                  setCountry(event.target.value);
                  setList([]);
                }}
              >
                <optgroup label="Popular">
                  {POPULAR_COUNTRIES.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.name} · {item.iso}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="All countries">
                  {OTHER_COUNTRIES.map((item) => (
                    <option key={item.key} value={item.key}>
                      {item.name} · {item.iso}
                    </option>
                  ))}
                </optgroup>
              </select>
              <div className="meta-line">
                <span className="mono">
                  {selected.iso} · {selected.length} characters
                </span>
                <span>{selected.letters > 0 ? "letters and digits" : "digits"}</span>
              </div>
            </div>
            <div className="field">
              <span className="field__label">
                <IconHash size={13} />
                Quantity
              </span>
              <StepperControl
                value={quantity}
                onDec={() => setQuantity((value) => Math.max(1, value - 1))}
                onInc={() => setQuantity((value) => Math.min(50, value + 1))}
                decLabel="Fewer IBANs"
                incLabel="More IBANs"
              />
            </div>
          </div>
          <div className="form__foot iban-form__foot">
            <span className="note">Test data only. Not real bank accounts.</span>
            <button type="button" className="btn btn--primary" onClick={generate}>
              <span className="btn__label">Generate</span>
              <span className="btn__count">{quantity}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="panel">
        <div className="panel__head">
          <span className="panel__title">
            IBANs
            {list.length > 0 && <span className="count">{list.length}</span>}
          </span>
          <div className="panel__tools">
            <button
              type="button"
              className="iconbtn"
              onClick={() => copy(list.join("\n"), `${list.length} copied`)}
              disabled={list.length === 0}
              aria-label="Copy all"
            >
              <IconCopy size={14} />
            </button>
            <button
              type="button"
              className="iconbtn"
              onClick={() => setList([])}
              disabled={list.length === 0}
              aria-label="Clear IBANs"
            >
              <IconTrash size={14} />
            </button>
          </div>
        </div>
        {list.length === 0 ? (
          <div className="empty">
            <span className="mono">NL91 ABNA 0417 1643 00</span>
          </div>
        ) : (
          <div className="list scroller">
            {list.map((value, index) => (
              <button
                key={`${value}-${index}`}
                type="button"
                className="row"
                onClick={() => copy(value, "IBAN copied")}
              >
                <span className="row__idx">{String(index + 1).padStart(2, "0")}</span>
                <span className="row__value">{value.replace(/(.{4})/g, "$1 ").trim()}</span>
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
