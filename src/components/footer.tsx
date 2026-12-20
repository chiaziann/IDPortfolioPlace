"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import {
  STUDIO_NAME,
  STUDIO_TAGLINE,
  STUDIO_LOCATION,
  STUDIO_EMAIL,
  buildWhatsAppUrl,
  formatWhatsAppDisplay,
} from "@/lib/site";

export function Footer() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-hairline bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-16 md:px-10 md:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <Link
              href="/"
              className="font-serif text-2xl tracking-[0.14em] uppercase"
            >
              {STUDIO_NAME}
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {STUDIO_TAGLINE}. Designing calm, enduring residential and
              commercial spaces tailored to how you live and work.
            </p>
            <p className="mt-4 text-xs uppercase tracking-[0.18em] text-stone">
              {STUDIO_LOCATION}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-muted">
              Explore
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link
                  href="/"
                  className="transition-opacity hover:opacity-60"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="transition-opacity hover:opacity-60"
                >
                  Selected Projects
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-opacity hover:opacity-60"
                >
                  Start an Inquiry
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-[11px] uppercase tracking-[0.2em] text-muted">
              Connect
            </h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <a
                  href={buildWhatsAppUrl(
                    `Hi ${STUDIO_NAME}, I would like to discuss a design project.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 transition-opacity hover:opacity-60"
                >
                  WhatsApp: {formatWhatsAppDisplay()}
                  <ArrowUpRight className="h-3.5 w-3.5 text-muted" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${STUDIO_EMAIL}`}
                  className="transition-opacity hover:opacity-60"
                >
                  {STUDIO_EMAIL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-4 border-t border-hairline pt-8 text-xs text-muted sm:flex-row sm:items-center">
          <p>© 2026 {STUDIO_NAME}. All rights reserved.</p>
          <Link
            href="/admin"
            className="uppercase tracking-[0.18em] text-[11px] opacity-60 transition-opacity hover:opacity-100"
          >
            Studio Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
