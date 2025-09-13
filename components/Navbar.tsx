"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useAdminGate } from "@/hooks/useAdmins";
import { auth } from "@/lib/firebase/firebase";
import { signOut } from "firebase/auth";
import { useUserProfile } from "@/hooks/useUserProfile";
import { avatars, PigAvatar1 } from "@/components/admin/PigAvatars"; // <-- RUTA CORREGIDA

const WHATSAPP_NUMBER = "50672752645";
const NAV_ITEMS = [
  { href: "/", label: "Home" }, { href: "/adopciones", label: "Adopciones" },
  { href: "/servicios", label: "Servicios" }, { href: "/blog", label: "Blog" },
  { href: "/contacto", label: "Contacto" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, userProfile, loading } = useUserProfile();
  const { allowed } = useAdminGate();
  const [menuOpen, setMenuOpen] = useState(false);
  
  const CurrentAvatar = userProfile?.avatar ? avatars[userProfile.avatar] : null;
  const SiteLogo = PigAvatar1;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    setMenuOpen(false);
    await signOut(auth);
  };
  
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hola 👋, me interesa adoptar un mini pig 🐷. ¿Podemos hablar?")}`;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuOpen && !(event.target as HTMLElement).closest('.user-menu-container')) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  return (
    <header className={`sticky top-0 z-50 bg-white/80 backdrop-blur border-b transition-shadow ${scrolled ? "shadow-md" : ""}`}>
      <div className="mx-auto max-w-6xl px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <SiteLogo className="h-8 w-8 text-pink-600" />
          <span className="text-lg md:text-xl font-extrabold tracking-tight">
            Yo Tengo un <span className="text-pink-600">Mini Pig</span>
          </span>
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return <Link key={item.href} href={item.href} className={`relative text-sm transition-colors ${active ? "text-pink-700 font-semibold" : "text-gray-600 hover:text-pink-700"}`}>{item.label}{active && <span className="absolute -bottom-1 left-0 h-0.5 w-full bg-pink-600 rounded" />}</Link>;
          })}
        </nav>
        <div className="hidden md:flex items-center gap-4">
          <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn-wa text-sm px-3 py-2 rounded-md"><span>WhatsApp</span></a>
          {loading ? <div className="h-9 w-24 bg-gray-200 rounded-md animate-pulse"></div> : user ? (
            <div className="relative user-menu-container">
              <button onClick={() => setMenuOpen(!menuOpen)} className="flex items-center focus:outline-none rounded-full ring-2 ring-offset-2 ring-pink-300">
                {CurrentAvatar ? <CurrentAvatar className="w-9 h-9" /> : <img src={`https://ui-avatars.com/api/?name=${user.displayName || user.email}&background=f3e8ff&color=7c3aed`} alt="Avatar" className="w-9 h-9 rounded-full" />}
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-50 border">
                  <div className="px-4 py-2 border-b"><p className="text-sm font-semibold truncate">{user.displayName || "Usuario"}</p><p className="text-xs text-gray-500 truncate">{user.email}</p></div>
                  {allowed && <Link href="/admin" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setMenuOpen(false)}>Panel de Control</Link>}
                  <Link href="/configuracion" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" onClick={() => setMenuOpen(false)}>Configuración</Link>
                  <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100">Cerrar sesión</button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/login" className="text-sm text-purple-950 px-3 py-2 border border-gray-500 hover:border-pink-600 hover:text-pink-700 rounded-md transition">Ingresar</Link>
          )}
        </div>
        <button className="md:hidden text-2xl" onClick={() => setOpen((v) => !v)} aria-label="Abrir menú">☰</button>
      </div>
       {open && <div className="md:hidden border-t bg-white">{/* Menú móvil */}</div>}
    </header>
  );
} // <-- ESTA LLAVE FALTABA