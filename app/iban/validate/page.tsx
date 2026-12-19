import type { Metadata } from "next";
import Link from "next/link";
import { AppShell } from "@/components/shell";
import { IbanValidator } from "./iban-validator";

export const metadata: Metadata = {
  title: "IBAN Validation · Toolkit",
};

export default function IbanValidatePage() {
  return (
    <AppShell active="iban">
      <div className="page">
        <header className="page__head">
          <span className="page__eyebrow">Utilities</span>
          <h1 className="page__title">IBAN Validation</h1>
          <p className="page__sub">
            Verify the checksum and look up the issuing bank, BIC, and BBAN.
          </p>
        </header>
        <nav className="subtabs" aria-label="IBAN tools">
          <Link data-active="false" href="/iban">
            Generate
          </Link>
          <Link data-active="true" href="/iban/validate">
            Validate
          </Link>
        </nav>
        <IbanValidator />
      </div>
    </AppShell>
  );
}
