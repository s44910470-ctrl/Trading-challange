import "./globals.css";
import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Zuperior — Demo Trading Terminal",
  description: "Multi-market demo trading terminal with watchlists, TradingView charts, demo orders and price alerts. Virtual funds only.",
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
