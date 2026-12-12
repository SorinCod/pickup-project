import type { Metadata } from "next";
import { Cormorant_Garamond, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// „latin-ext” conține literele românești (ă, ș, ț); fără el ar apărea într-un font de rezervă.

// Titluri: serif elegant, ca pe coperțile de vinil și etichetele vechi.
const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600"],
});

// Textul obișnuit: curat și ușor de citit la dimensiuni mici.
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
});

// Cifre (an, durată, numărători): ca pe afișajul unui aparat.
const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Pickup",
  description: "Un pick-up virtual: caută un album, pune discul pe platan și ascultă.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ro"
      className={`${cormorant.variable} ${inter.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}