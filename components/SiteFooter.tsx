"use client";
import Link from "next/link";
import CookieSettings from "./CookieSettings";

export default function SiteFooter() {
  return (
    <footer>
      <nav aria-label="Legal" className="foot">
        <Link href="/terminos">Términos</Link>
        <Link href="/privacidad">Privacidad</Link>
        <Link href="/cookies">Cookies</Link>
        <CookieSettings className="linkbtn" />
      </nav>
      <p>© {new Date().getFullYear()} Pawtrait</p>
    </footer>
  );
}
