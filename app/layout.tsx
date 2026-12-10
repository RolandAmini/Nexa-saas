import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: {
    default: "nexa — Outils B2B, Création Web, Marketing en Ligne & Consultancy",
    template: "%s | nexa",
  },
  description:
    "Suite d'outils B2B (devis, factures, achats, CRM, livraisons) et entreprise de consultancy spécialisée dans la création de sites web, le marketing en ligne et la visibilité digitale.",
  keywords: [
    "Nexa",
    "outils B2B",
    "ERP B2B",
    "création de site web",
    "marketing en ligne",
    "visibilité en ligne",
    "consultancy digital",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fr"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#111111] font-sans">
        {children}
      </body>
    </html>
  );
}