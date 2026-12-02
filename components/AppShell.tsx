"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GITHUB_URL } from "@/lib/site";
import { useData } from "@/components/DataProvider";

type IconName = "ranking" | "chart" | "inbox" | "spark" | "code";

const LINKS: { href: string; label: string; icon: IconName; title: string }[] = [
  { href: "/", label: "Produkty do poprawy", icon: "ranking", title: "Produkty do poprawy" },
  { href: "/przeglad", label: "Przegląd", icon: "chart", title: "Przegląd" },
  { href: "/wiadomosci", label: "Wiadomości", icon: "inbox", title: "Wiadomości" },
  {
    href: "/sprawdz",
    label: "Sprawdź wiadomość",
    icon: "spark",
    title: "Sprawdź na własnej wiadomości",
  },
  { href: "/kod", label: "Kod", icon: "code", title: "Kod" },
];

function Icon({ name }: { name: IconName }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: "false" as const,
  };

  if (name === "ranking") {
    return (
      <svg {...common}>
        <path d="M2.5 4h7M2.5 8h11M2.5 12h4.5" />
      </svg>
    );
  }
  if (name === "chart") {
    return (
      <svg {...common}>
        <path d="M2.5 13.5V9m4 4.5V4m4 9.5v-6m4 6V6" />
      </svg>
    );
  }
  if (name === "code") {
    return (
      <svg {...common}>
        <path d="M5.8 3.5 3 8l2.8 4.5M10.2 3.5 13 8l-2.8 4.5" />
      </svg>
    );
  }
  if (name === "inbox") {
    return (
      <svg {...common}>
        <path d="M2.5 9.5h3l1 2h3l1-2h3M2.5 9.5 4 3.5h8l1.5 6v3a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" />
      </svg>
    );
  }
  return (
    <svg {...common} strokeWidth={1.2}>
      <path d="M8 2.2 9 5.4a1.6 1.6 0 0 0 1.1 1.1L13.3 7.5 10.1 8.6A1.6 1.6 0 0 0 9 9.7L8 12.9 7 9.7a1.6 1.6 0 0 0-1.1-1.1L2.7 7.5 5.9 6.5A1.6 1.6 0 0 0 7 5.4z" />
    </svg>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { messages, addedCount, products } = useData();

  function isActive(href: string): boolean {
    if (href === "/") return pathname === "/" || pathname.startsWith("/produkt");
    return pathname.startsWith(href);
  }

  const current = LINKS.find((link) => isActive(link.href));
  const productId = pathname.startsWith("/produkt/")
    ? decodeURIComponent(pathname.slice("/produkt/".length))
    : null;
  const productName = productId
    ? (products.find((product) => product.id === productId)?.name ?? "Produkt")
    : null;
  const title = productName ?? current?.title ?? "Nie znaleziono strony";

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <span className="sidebar__mark" aria-hidden="true" />
          <span>
            <h1 className="sidebar__title">Analizator wiadomości od klientów</h1>
            <span className="sidebar__subtitle">Proste demo</span>
          </span>
        </div>

        <nav className="sidebar__nav" aria-label="Widoki">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`sidenav${isActive(link.href) ? " sidenav--active" : ""}`}
              aria-current={isActive(link.href) ? "page" : undefined}
            >
              <Icon name={link.icon} />
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar__foot">
          <span className="sidebar__foot-label">Źródło danych</span>
          <span className="sidebar__foot-value">Dane demo</span>
          <span className="sidebar__foot-note num">
            {messages.length} wiadomości
            {addedCount > 0 ? `, w tym ${addedCount} dodanych w tej sesji` : ""}
          </span>
          <a className="sidebar__github" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path
                fill="currentColor"
                d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z"
              />
            </svg>
            Kod na GitHubie
          </a>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <h2 className="topbar__title">{title}</h2>
          <span className="topbar__meta">Dane fikcyjne</span>
        </header>
        <div className="content">{children}</div>
        <footer className="appfooter">
          <span>Projekt demonstracyjny, dane fikcyjne. Filip Majchrzak</span>
          <span className="appfooter__contact">
            <a className="appfooter__link" href="tel:+48788524622">
              +48 788 524 622
            </a>
            <a className="appfooter__link" href="mailto:majchrzakfilip5@gmail.com">
              majchrzakfilip5@gmail.com
            </a>
          </span>
        </footer>
      </div>
    </div>
  );
}
