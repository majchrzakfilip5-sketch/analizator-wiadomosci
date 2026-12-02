import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sprawdź na własnej wiadomości" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
