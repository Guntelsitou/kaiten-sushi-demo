import type { Metadata, Viewport } from "next";
import { Radio_Canada, Radio_Canada_Big } from "next/font/google";
import "./globals.css";

const display = Radio_Canada_Big({ variable: "--font-rcb", subsets: ["latin"], weight: ["400", "700"] });
const body = Radio_Canada({ variable: "--font-rc", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Kaiten sushi bar · Demo",
  description: "Demo de web para restaurante: reservas, chat y pedidos por QR. Hecha por Mateo Estremeiro.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${display.variable} ${body.variable}`}>
      <body>
        <aside aria-label="Aviso de demostración" style={{ background: "var(--color-ink)", color: "var(--color-paper)", padding: "10px 16px", fontSize: "14px", lineHeight: 1.45, textAlign: "center" }}>
          <strong>Demo de un restaurante ficticio</strong>, hecha por Mateo Estremeiro. Las reservas y los pedidos no se guardan: no escribas datos reales.{" "}
          <a href="?mesa=4&t=demo#carta" style={{ color: "inherit", textDecoration: "underline" }}>Probar un pedido desde la mesa 4</a>
        </aside>
        {children}
      </body>
    </html>
  );
}
