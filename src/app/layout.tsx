import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Zuperior | Global Trading Workspace", template: "%s | Zuperior" },
  description: "A modern multi-market trading workspace for Forex, indices, stocks, commodities and crypto. Explore markets, analyse charts and review positions with transparent market-data status.",
  applicationName: "Zuperior",
  manifest: "./manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Zuperior" },
  icons: { icon: "./icon.svg", apple: "./icon.svg" }
};
export const viewport: Viewport = {
  width: "device-width", initialScale: 1, maximumScale: 5, userScalable: true, viewportFit: "cover",
  themeColor: "#080b11"
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
