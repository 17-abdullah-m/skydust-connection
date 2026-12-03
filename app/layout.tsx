import type { Metadata } from "next";
import localFont from "next/font/local";
import { CartProvider } from "./components/CartProvider";
import { LanguageProvider } from "./components/LanguageProvider";
import { WhatsAppButton } from "./components/WhatsAppButton";
import "./globals.css";

const geistSans = localFont({ src: "./fonts/geist-latin-wght-normal.woff2", variable: "--font-geist-sans", weight: "100 900" });
const geistMono = localFont({ src: "./fonts/geist-mono-latin-wght-normal.woff2", variable: "--font-geist-mono", weight: "100 900" });
const arabic = localFont({
  src: [
    { path: "./fonts/cairo-latin-wght-normal.woff2", weight: "200 1000" },
    { path: "./fonts/cairo-arabic-wght-normal.woff2", weight: "200 1000" },
  ],
  variable: "--font-cairo",
});
const display = localFont({
  src: "../public/emerald/cormorant-garamond-latin-wght-normal.woff2",
  variable: "--font-cormorant",
  weight: "300 700",
});

export const metadata: Metadata = {
  title: "SKYDUST Pakistan | Scent Diffuser | Home Fragrance",
  description:
    "SKYDUST scent diffusers, aroma oils, reed diffusers, room sprays and candles. Clean fragrance for home and hospitality.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} ${arabic.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#111]">
        <LanguageProvider>
          <CartProvider>
            {children}
            <WhatsAppButton />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
