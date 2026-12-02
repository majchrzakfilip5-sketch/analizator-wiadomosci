import type { Metadata } from "next";

export const metadata: Metadata = { title: "Wiadomości" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
