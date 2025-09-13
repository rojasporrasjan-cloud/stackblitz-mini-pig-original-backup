// app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import Navbar from "@/components/Navbar";
import { LogoProvider } from "@/context/LogoContext"; // Importamos el proveedor

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yo Tengo un Mini Pig Costa Rica",
  description:
    "Tu nuevo mejor amigo en Costa Rica. Mini pigs para adopción/venta.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className={`${poppins.className} antialiased`}>
        <LogoProvider> {/* Envolvemos la app con el proveedor */}
          <div className="min-h-screen bg-[#F4F1EA] text-[#2B2A28]">
            <Navbar />
            {children}
            <footer className="border-t mt-12">
              <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-[#6B625B]">
                © {new Date().getFullYear()} Yo Tengo un Mini Pig Costa Rica
              </div>
            </footer>
          </div>
        </LogoProvider>
      </body>
    </html>
  );
}