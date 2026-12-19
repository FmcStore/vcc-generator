"use client";

import { useEffect, useId, useRef, useState } from "react";
import { IconCheck, IconChevronDown, IconMinus, IconPlus } from "./icons";

export type Option = { value: string; label: string };

export function Select({
  label,
  icon,
  value,
  options,
  onChange,
}: {
  label: string;
  icon?: React.ReactNode;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const id = useId();
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const current = options[index];

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const openPanel = () => {
    setActive(index);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const el = panelRef.current?.querySelector('[data-active="true"]');
    (el as HTMLElement | null)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const choose = (next: string) => {
    onChange(next);
    setOpen(false);
  };

  return (
    <div className="field">
      <span className="field__label">
        {icon}
        {label}
      </span>
      <div
        className="select"
        ref={rootRef}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setOpen(false);
            return;
          }
          if (!open) {
            if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              openPanel();
            }
            return;
          }
          switch (event.key) {
            case "ArrowDown":
              event.preventDefault();
              setActive((current) => Math.min(options.length - 1, current + 1));
              break;
            case "ArrowUp":
              event.preventDefault();
              setActive((current) => Math.max(0, current - 1));
              break;
            case "Home":
              event.preventDefault();
              setActive(0);
              break;
            case "End":
              event.preventDefault();
              setActive(options.length - 1);
              break;
            case "Enter":
            case " ":
              event.preventDefault();
              choose(options[active].value);
              break;
            case "Tab":
              setOpen(false);
          }
        }}
      >
        <button
          type="button"
          className="select__trigger"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? id : undefined}
          onClick={() => (open ? setOpen(false) : openPanel())}
        >
          <span className="select__value">{current?.label ?? ""}</span>
          <IconChevronDown size={15} className="select__chev" />
        </button>
        {open && (
          <div className="select__panel" role="listbox" id={id} ref={panelRef} tabIndex={-1}>
            {options.map((option, i) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={option.value === value}
                data-active={i === active}
                className="select__option"
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(option.value)}
              >
                <span>{option.label}</span>
                {option.value === value && <IconCheck size={14} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function StepperControl({
  value,
  min = 1,
  max = 50,
  onDec,
  onInc,
  decLabel,
  incLabel,
}: {
  value: number;
  min?: number;
  max?: number;
  onDec: () => void;
  onInc: () => void;
  decLabel: string;
  incLabel: string;
}) {
  return (
    <div className="stepper">
      <button type="button" onClick={onDec} disabled={value <= min} aria-label={decLabel}>
        <IconMinus size={15} />
      </button>
      <span className="stepper__value">{value}</span>
      <button type="button" onClick={onInc} disabled={value >= max} aria-label={incLabel}>
        <IconPlus size={15} />
      </button>
    </div>
  );
}

export function Stepper({
  label,
  icon,
  ...props
}: {
  label: string;
  icon?: React.ReactNode;
} & Parameters<typeof StepperControl>[0]) {
  return (
    <div className="field">
      <span className="field__label">
        {icon}
        {label}
      </span>
      <StepperControl {...props} />
    </div>
  );
}

export function Toast({ message }: { message: string | null }) {
  return (
    <div className="toast" data-show={message !== null} role="status" aria-live="polite">
      <IconCheck size={14} />
      {message ?? ""}
    </div>
  );
}

export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = (text: string) => {
    setMessage(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), 1500);
  };
  useEffect(
    () => () => {
      clearTimeout(timer.current);
    },
    [],
  );
  const copy = async (text: string, note?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      show(note ?? "Copied");
    } catch {
      show("Copy failed");
    }
  };
  return { message, show, copy };
}
