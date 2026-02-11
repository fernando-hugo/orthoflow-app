import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

// CONFIGURAÇÃO DE METADADOS (SEO E ÍCONES)
export const metadata: Metadata = {
  title: "Orthoflow | Anubis Tech",
  description: "Ecossistema Cirúrgico Inteligente",
  manifest: "/manifest.json", // Vamos criar este arquivo a seguir
  icons: {
    icon: "/icon.png",
    shortcut: "/icon.png",
    apple: "/icon.png", // Essencial para o ícone aparecer bonito no iPhone
  },
};

// CONFIGURAÇÃO DE CORES DA BARRA DO NAVEGADOR
export const viewport: Viewport = {
  themeColor: "#020617", // Cor azul marinho que combina com seu app
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-br">
      <head>
        {/* Garante que o ícone seja carregado prioritariamente */}
        <link rel="apple-touch-icon" href="/icon.png" />
      </head>
      <body className={inter.className}>{children}</body>
    </html>
  );
}
