import type { Metadata } from "next";
import "./globals.css";
import { Navbar, SiteFooter } from "@/components/layout/Navbar";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "DisClosed — Track Congress & Insider Stock Trades",
  description: "A unified feed of U.S. politician and corporate insider stock trades, with analytics and a mirror-portfolio simulator vs SPY.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
