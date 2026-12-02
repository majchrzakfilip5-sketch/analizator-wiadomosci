import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Dawny adres panelu na żywo, na wypadek gdyby ktoś miał stary link.
  async redirects() {
    return [{ source: "/sprawdz", destination: "/dodaj", permanent: false }];
  },
};

export default nextConfig;
