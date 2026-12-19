import { AppShell } from "@/components/shell";
import { IconChevronRight } from "@/components/icons";
import { FREE_BINS } from "@/lib/free-bin";
import Link from "next/link";

const BRAND_LABEL: Record<string, string> = { visa: "VISA", mastercard: "MC", amex: "AMEX" };

export default function FreeBinPage() {
  return (
    <AppShell active="free-bin">
      <div className="page">
        <header className="page__head">
          <span className="page__eyebrow">Library</span>
          <h1 className="page__title">Free BIN</h1>
          <p className="page__sub">Named test prefixes with network, region, and expiry prefill.</p>
        </header>
        <section className="panel">
          <div className="panel__head">
            <span className="panel__title">
              All prefixes<span className="count">{FREE_BINS.length}</span>
            </span>
          </div>
          <div className="entries">
            {FREE_BINS.map((entry) => (
              <Link key={entry.slug} className="entry" href={`/free-bin/${entry.slug}`}>
                <span className="entry__net" data-brand={entry.brand}>
                  {BRAND_LABEL[entry.brand] ?? entry.brand.toUpperCase()}
                </span>
                <span className="entry__name">{entry.name}</span>
                {entry.region && <span className="entry__region">{entry.region}</span>}
                <span className="entry__bin mono">{entry.bin}</span>
                <IconChevronRight size={15} className="entry__chev" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
