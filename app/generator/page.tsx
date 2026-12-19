import { AppShell } from "@/components/shell";
import { Generator } from "./generator";

export default async function GeneratorPage({
  searchParams,
}: {
  searchParams: Promise<{ bin?: string; month?: string; year?: string }>;
}) {
  const params = await searchParams;
  const year = new Date().getFullYear();
  return (
    <AppShell active="generator">
      <div className="page">
        <header className="page__head">
          <span className="page__eyebrow">Utilities</span>
          <h1 className="page__title">BIN Generator</h1>
          <p className="page__sub">Luhn-valid PANs from any prefix, with optional expiry.</p>
        </header>
        <Generator
          initialBin={params.bin ?? ""}
          initialMonth={params.month}
          initialYear={params.year}
          yearPool={Array.from({ length: 9 }, (_, i) => year + i)}
        />
      </div>
    </AppShell>
  );
}
