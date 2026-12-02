import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { DataProvider } from "@/components/DataProvider";
import { AppShell } from "@/components/AppShell";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  display: "swap",
  variable: "--font-sans",
});

const DESCRIPTION =
  "Pokazuje, które produkty generują najwięcej pytań i reklamacji, z jakiego powodu i co w nich poprawić, żeby takich wiadomości było mniej.";

/** Na Vercelu adres produkcyjny jest w zmiennej środowiskowej, lokalnie localhost. */
const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Analizator wiadomości od klientów",
    template: "%s | Analizator wiadomości od klientów",
  },
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "pl_PL",
    siteName: "Analizator wiadomości od klientów",
    title: "Analizator wiadomości od klientów",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Analizator wiadomości od klientów",
    description: DESCRIPTION,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pl" className={inter.variable}>
      <body>
        <DataProvider>
          <AppShell>{children}</AppShell>
        </DataProvider>
      </body>
    </html>
  );
}
