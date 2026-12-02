import type { Metadata, Viewport } from "next";
import { Fraunces, Nunito, Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import { siteUrl } from "@/lib/site-url";

// Serif suave para títulos, parecida a la del logo
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

// Sans redondeada para el texto general
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

// Solo para detalles en coreano (드리미 서울)
const notoKr = Noto_Sans_KR({
  weight: ["400", "500"],
  variable: "--font-noto-kr",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Dreamy Seoul | Productos coreanos en México",
    template: "%s | Dreamy Seoul",
  },
  description:
    "K-skincare, álbumes y merch de K-pop, snacks coreanos, joyería, accesorios y más. Pide por WhatsApp o Instagram.",
  openGraph: {
    title: "Dreamy Seoul",
    description: "Tu rinconcito de Corea en México.",
    images: ["/brand/logo-512.png"],
    locale: "es_MX",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#b9a7d8",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body
        className={`${fraunces.variable} ${nunito.variable} ${notoKr.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}