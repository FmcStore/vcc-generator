import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { IbanGenerator } from "./iban-generator";

export const metadata: Metadata = {
  title: "IBAN Generator · Toolkit",
};

export default function IbanPage() {
  return (
    <AppShell active="iban">
      <div className="page">
        <header className="page__head">
          <span className="page__eyebrow">Utilities</span>
          <h1 className="page__title">IBAN Generator</h1>
          <p className="page__sub">
            Checksum-valid test IBANs for 95 countries, generated in your browser.
          </p>
        </header>
        <nav className="subtabs" aria-label="IBAN tools">
          <Link data-active="true" href="/iban">
            Generate
          </Link>
          <Link data-active="false" href="/iban/validate">
            Validate
          </Link>
        </nav>
        <IbanGenerator />
      </div>
    </AppShell>
  );
}
