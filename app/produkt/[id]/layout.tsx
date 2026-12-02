import type { Metadata } from "next";
import { demoSource } from "@/lib/sources/demo-source";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = demoSource.readProducts().find((item) => item.id === decodeURIComponent(id));
  return { title: product?.name ?? "Nie znaleziono produktu" };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
