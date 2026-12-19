import Link from "next/link";
import {
  IconFreeBin,
  IconGenerator,
  IconGlobe,
  IconKey,
  IconSearch,
  IconTelegram,
} from "@/components/icons";

export type NavKey = "generator" | "free-bin" | "lookup" | "iban" | "totp";

const NAV: { key: NavKey; href: string; label: string; icon: React.ReactNode }[] = [
  { key: "generator", href: "/generator", label: "Generator", icon: <IconGenerator size={16} /> },
  { key: "free-bin", href: "/free-bin", label: "Free BIN", icon: <IconFreeBin size={16} /> },
  { key: "lookup", href: "/lookup", label: "BIN Lookup", icon: <IconSearch size={16} /> },
  { key: "iban", href: "/iban", label: "IBAN", icon: <IconGlobe size={16} /> },
  { key: "totp", href: "/totp", label: "TOTP", icon: <IconKey size={16} /> },
];

export function AppShell({ active, children }: { active: NavKey; children: React.ReactNode }) {
  return (
    <div className="shell">
      <aside className="sidebar">
        <Link className="brand" href="/">
          <span className="brand__mark" aria-hidden="true">
            <img src="/icon.png" alt="" width={30} height={30} />
          </span>
          <span className="brand__name">guar</span>
        </Link>
        <nav className="nav" aria-label="Tools">
          <span className="nav__label">Workspace</span>
          {NAV.map((item) => (
            <Link
              key={item.key}
              className="nav__link"
              data-active={active === item.key}
              href={item.href}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="sidebar__foot">
          <a
            className="nav__link"
            href="https://t.me/masantoid"
            target="_blank"
            rel="noreferrer noopener"
          >
            <IconTelegram size={16} />
            Telegram channel
          </a>
          <span className="sidebar__note">Card and token utilities.</span>
        </div>
      </aside>
      <header className="topbar">
        <Link className="brand" href="/">
          <span className="brand__mark" aria-hidden="true">
            <img src="/icon.png" alt="" width={30} height={30} />
          </span>
          <span className="brand__name">guar</span>
        </Link>
        <nav className="nav-icons" aria-label="Tools">
          {NAV.map((item) => (
            <Link
              key={item.key}
              className="nav-icon"
              data-active={active === item.key}
              aria-label={item.label}
              title={item.label}
              href={item.href}
            >
              {item.key === "generator" ? (
                <IconGenerator size={17} />
              ) : item.key === "free-bin" ? (
                <IconFreeBin size={17} />
              ) : item.key === "lookup" ? (
                <IconSearch size={17} />
              ) : item.key === "iban" ? (
                <IconGlobe size={17} />
              ) : (
                <IconKey size={17} />
              )}
            </Link>
          ))}
          <span className="nav-icons__sep" aria-hidden="true" />
          <a
            className="nav-icon"
            href="https://t.me/masantoid"
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Telegram channel"
            title="Telegram"
          >
            <IconTelegram size={16} />
          </a>
        </nav>
      </header>
      <div className="main">{children}</div>
      <footer className="appfoot">
        <span>guar · card and token utilities</span>
        <a
          className="footlink"
          href="https://t.me/masantoid"
          target="_blank"
          rel="noreferrer noopener"
        >
          <IconTelegram size={13} />
          Telegram
        </a>
      </footer>
    </div>
  );
}
