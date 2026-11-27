import type { Metadata } from "next";
import { Inter, Nunito } from "next/font/google";
import "./globals.css";

// Charte « Nuage » : Nunito pour les titres, Inter pour les textes.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Les Petits Pas",
  description: "Le cahier de liaison numérique de la crèche Les Petits Pas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${inter.variable} ${nunito.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
