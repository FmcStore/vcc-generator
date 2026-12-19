import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/shell";
import { BrandLogo } from "@/components/brand";
import { IconArrowLeft, IconArrowRight } from "@/components/icons";
import { detectBrand } from "@/lib/generator";
import { freeBinBySlug } from "@/lib/free-bin";

const BRAND_NAME: Record<string, string> = { visa: "Visa", mastercard: "Mastercard", amex: "Amex" };

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = freeBinBySlug(slug);
  return { title: entry ? `${entry.name} · guar` : "Free BIN · guar" };
}

export default async function FreeBinDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = freeBinBySlug(slug);
  if (!entry) notFound();
  const brand = detectBrand(entry.bin);
  return (
    <AppShell active="free-bin">
      <div className="page">
        <Link className="backlink" href="/free-bin">
          <IconArrowLeft size={14} />
          Free BIN
        </Link>
        <header className="page__head">
          <span className="page__eyebrow">BIN detail</span>
          <h1 className="page__title">{entry.name}</h1>
          <p className="page__sub">Prefix details with a pre-filled generator shortcut.</p>
        </header>
        <section className="panel">
          <div className="panel__head">
            <span className="panel__title">Prefix details</span>
            <span className="access" data-access="free">
              free
            </span>
          </div>
          <div className="defs">
            <div className="def">
              <span>BIN</span>
              <strong className="mono">{entry.bin}</strong>
            </div>
            <div className="def">
              <span>Network</span>
              <strong>
                <span className="tag" data-brand={entry.brand}>
                  {entry.brand !== "unknown" && <BrandLogo id={entry.brand} size={11} />}
                  {BRAND_NAME[entry.brand] ?? entry.brand}
                </span>
              </strong>
            </div>
            <div className="def">
              <span>PAN</span>
              <strong className="mono">{brand.length} digits</strong>
            </div>
            <div className="def">
              <span>CVV</span>
              <strong className="mono">{brand.cvv} digits</strong>
            </div>
            <div className="def">
              <span>Expiry</span>
              <strong className="mono">Auto</strong>
            </div>
            <div className="def">
              <span>Region</span>
              <strong className="mono">{entry.region || "—"}</strong>
            </div>
          </div>
          <div className="panel__foot">
            <Link className="btn btn--primary" href={`/generator?bin=${entry.bin}`}>
              Open in generator
              <IconArrowRight size={15} />
            </Link>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
