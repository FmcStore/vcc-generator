import Link from "next/link";
import { QuickCheck } from "./quick-check";
import {
  IconArrowRight,
  IconFreeBin,
  IconGenerator,
  IconGlobe,
  IconKey,
  IconSearch,
  IconTelegram,
} from "@/components/icons";

const navLinks = [
  { href: "/generator", label: "Generator" },
  { href: "/free-bin", label: "Free BIN" },
  { href: "/lookup", label: "BIN Lookup" },
  { href: "/iban", label: "IBAN Generator" },
  { href: "/totp", label: "TOTP" },
];

const tools = [
  {
    href: "/generator",
    name: "Generator",
    desc: "Luhn-valid PANs from any prefix, with expiry prefill.",
    icon: <IconGenerator size={17} />,
  },
  {
    href: "/free-bin",
    name: "Free BIN",
    desc: "Named test prefixes with network and region details.",
    icon: <IconFreeBin size={17} />,
  },
  {
    href: "/lookup",
    name: "BIN Lookup",
    desc: "Check any prefix against the issuer database.",
    icon: <IconSearch size={17} />,
  },
  {
    href: "/iban",
    name: "IBAN Generator",
    desc: "Checksum-valid test IBANs for 95 countries.",
    icon: <IconGlobe size={17} />,
  },
  {
    href: "/totp",
    name: "TOTP",
    desc: "RFC 6238 codes with a live countdown and copy.",
    icon: <IconKey size={17} />,
  },
];

export default function LandingPage() {
  return (
    <main className="landing">
      <header className="landing__bar">
        <Link className="brand" href="/">
          <span className="brand__mark" aria-hidden="true">
            <img src="/icon.png" alt="" width={30} height={30} />
          </span>
          <span className="brand__name">guar</span>
        </Link>
        <nav className="landing__nav" aria-label="Tools">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href}>
              {link.label}
            </Link>
          ))}
          <a href="https://t.me/FmcStore1" target="_blank" rel="noreferrer noopener">
            Telegram
          </a>
        </nav>
      </header>

      <div className="landing__top">
        <section className="hero">
          <span className="hero__eyebrow">Card &amp; token utilities</span>
          <h1 className="hero__title">
            Cards and codes,
            <br />
            <span>without the hassle.</span>
          </h1>
          <p className="hero__lede">
            Generate Luhn-valid PANs, look up BIN prefixes, create test IBANs, and get TOTP codes.
            Quick checks, no sign-up, no clutter.
          </p>
          <div className="hero__actions">
            <Link className="btn btn--primary btn--lg" href="/generator">
              <span className="btn__label">Open generator</span>
              <IconArrowRight size={15} className="btn__arrow" />
            </Link>
            <Link className="btn btn--ghost btn--lg" href="/totp">
              Generate TOTP
            </Link>
          </div>
        </section>

        <div className="stage" aria-hidden="true">
          <span className="stage__aura" />
          <span className="stage__ring" />
          <div className="stage__card">
            <div className="stage__card-top">
              <span className="stage__chip" />
              <span className="stage__brand">VISA</span>
            </div>
            <div className="stage__number">•••• •••• •••• 4242</div>
            <div className="stage__card-bottom">
              <div>
                <span className="stage__label">EXP</span>
                <strong className="stage__value">02/29</strong>
              </div>
              <div>
                <span className="stage__label">CVV</span>
                <strong className="stage__value">273</strong>
              </div>
            </div>
            <span className="stage__sheen" />
          </div>
        </div>
      </div>

      <QuickCheck />

      <section className="tools" aria-label="Tools">
        {tools.map((tool) => (
          <Link key={tool.href} className="tool" href={tool.href}>
            <span className="tool__icon">{tool.icon}</span>
            <span className="tool__name">{tool.name}</span>
            <span className="tool__desc">{tool.desc}</span>
            <IconArrowRight size={14} className="tool__arrow" />
          </Link>
        ))}
      </section>

      <footer className="landing__foot">
        <span>Utilities for quick checks.</span>
        <a className="footlink" href="https://t.me/FmcStore1" target="_blank" rel="noreferrer noopener">
          <IconTelegram size={14} />
          Telegram channel
        </a>
      </footer>
    </main>
  );
}
