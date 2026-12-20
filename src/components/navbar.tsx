"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { STUDIO_NAME, buildWhatsAppUrl } from "@/lib/site";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const isHome = pathname === "/";
  const isTransparent = isHome && !scrolled && !menuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        isTransparent
          ? "bg-transparent text-white"
          : "bg-background/92 backdrop-blur-md text-foreground border-b border-hairline"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6 md:px-10">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="font-serif text-xl tracking-[0.14em] uppercase md:text-2xl transition-opacity hover:opacity-75"
        >
          {STUDIO_NAME}
        </Link>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-10 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-xs uppercase tracking-[0.18em] transition-opacity ${
                  active
                    ? "opacity-100 underline underline-offset-8 decoration-[1px]"
                    : "opacity-75 hover:opacity-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <a
            href={buildWhatsAppUrl(
              `Hi ${STUDIO_NAME}, I'd like to inquire about an interior design project.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 border px-4 py-2 text-[11px] uppercase tracking-[0.18em] transition-colors ${
              isTransparent
                ? "border-white/50 text-white hover:bg-white hover:text-foreground"
                : "border-foreground text-foreground hover:bg-foreground hover:text-background"
            }`}
          >
            WhatsApp
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
        </nav>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="inline-flex h-10 w-10 items-center justify-center md:hidden"
        >
          {menuOpen ? (
            <X className="h-5 w-5" strokeWidth={1.5} />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="border-t border-hairline bg-background text-foreground md:hidden">
          <nav
            aria-label="Mobile"
            className="flex flex-col px-6 py-8 gap-6"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`font-serif text-3xl tracking-wide transition-opacity ${
                    active ? "opacity-100" : "opacity-65 hover:opacity-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <a
              href={buildWhatsAppUrl(
                `Hi ${STUDIO_NAME}, I'd like to inquire about an interior design project.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 bg-whatsapp px-6 py-4 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:bg-whatsapp-hover"
            >
              Chat on WhatsApp
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
