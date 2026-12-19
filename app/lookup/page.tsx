import type { Metadata } from "next";
import { AppShell } from "@/components/shell";
import { BinLookupPanel } from "./lookup-panel";

export const metadata: Metadata = {
  title: "BIN Lookup · Toolkit",
};

export default function LookupPage() {
  return (
    <AppShell active="lookup">
      <div className="page">
        <header className="page__head">
          <span className="page__eyebrow">Lookup</span>
          <h1 className="page__title">BIN Lookup</h1>
          <p className="page__sub">
            Check a prefix against the issuer database — brand, type, category, issuer, and
            country.
          </p>
        </header>
        <BinLookupPanel />
      </div>
    </AppShell>
  );
}
