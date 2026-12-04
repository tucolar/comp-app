import type { Metadata } from "next";
import {AppRouterCacheProvider} from "@mui/material-nextjs/v16-appRouter";
import { Geist, Geist_Mono } from "next/font/google";
import {Providers} from "./Providers";
import {CookieConsent} from "./CookieConsent";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Comp-App | Figure comparison studio",
  description: "Compare figure heights and lengths with a visual scale, or calculate size and weight changes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <AppRouterCacheProvider>
          <Providers>
            {children}
            <CookieConsent />
          </Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
