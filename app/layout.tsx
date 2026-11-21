import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Letra de la marca Vetta (la misma que la guía de cuidados del equipo).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vetta",
  description: "¿Es seguro para tu perro o gato? Comida, medicamentos y productos para mascotas.",
};

export const viewport: Viewport = {
  themeColor: "#F5F5F7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
