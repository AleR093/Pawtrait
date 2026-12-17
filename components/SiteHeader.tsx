"use client";
import Link from "next/link";

function toggleTheme() {
  const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = t;
  localStorage.theme = t;
}

export default function SiteHeader() {
  return (
    <>
      <div className="strip">3 generaciones gratis · recuperas una cada 3 días</div>
      <header className="nav">
        <Link className="logo" href="/">
          <span className="mark" aria-hidden />
          <span><b>Pawtrait</b><small>Retratos de mascotas, reinventados</small></span>
        </Link>
        <nav>
          <Link href="/#styles">Estilos</Link><Link href="/#faq">FAQ</Link>
          <button className="theme" onClick={toggleTheme} aria-label="Cambiar a modo oscuro o claro">
            <svg className="moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
            <svg className="sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
          </button>
        </nav>
      </header>
    </>
  );
}
