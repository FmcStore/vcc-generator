import type { Metadata } from "next";
import { AppShell } from "@/components/shell";
import { TotpPanel } from "./totp-panel";

export const metadata: Metadata = {
  title: "TOTP · Toolkit",
};

export default function TotpPage() {
  return (
    <AppShell active="totp">
      <div className="page">
        <header className="page__head">
          <span className="page__eyebrow">Utilities</span>
          <h1 className="page__title">TOTP</h1>
          <p className="page__sub">RFC 6238 codes from a base32 secret or an otpauth:// URI.</p>
        </header>
        <TotpPanel />
      </div>
    </AppShell>
  );
}
