import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Newsreader } from "next/font/google";
import "./globals.css";

// Original: serif con itálica (como «Flat white» del reel) + etiquetas monoespaciadas.
const serif = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
  style: ["normal", "italic"],
  weight: "variable",
});

// Apple, Stripe y Linear: sans geométrica (SF Pro en Apple cuando el equipo la tiene).
const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap", weight: "variable" });

const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap", weight: "variable" });

export const metadata: Metadata = {
  title: "bruma · café de especialidad · Palermo Soho",
  description:
    "Café de especialidad en Palermo Soho, Buenos Aires. Una mesa de baldosas que gira con cada café, y la misma web con el DESIGN.md de Apple, Stripe y Linear.",
  openGraph: {
    title: "bruma · café de especialidad",
    description: "La misma web con cuatro sistemas de diseño. Concepto de demostración con imágenes creadas con IA.",
    locale: "es_AR",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" data-estilo="original" className={`${serif.variable} ${sans.variable} ${mono.variable} antialiased`}>
      <body className="min-h-svh">{children}</body>
    </html>
  );
}
