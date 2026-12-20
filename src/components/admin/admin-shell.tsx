"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import {
  ArrowUpRight,
  FolderKanban,
  Inbox,
  LogOut,
  Plus,
  Loader2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { STUDIO_NAME } from "@/lib/site";

function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  if (pathname === "/admin/login") {
    return null;
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  const isProjects =
    pathname === "/admin" || pathname?.startsWith("/admin/projects");
  const isInquiries = pathname?.startsWith("/admin/inquiries");

  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-pure/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 md:px-10">
        <div className="flex items-center gap-6 md:gap-10">
          <Link href="/admin" className="flex items-baseline gap-2.5 shrink-0">
            <span className="font-serif text-lg tracking-[0.12em] uppercase md:text-xl">
              {STUDIO_NAME}
            </span>
            <span className="hidden text-[10px] uppercase tracking-[0.2em] text-stone sm:inline">
              CMS
            </span>
          </Link>

          <nav aria-label="Admin" className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/admin"
              className={`inline-flex items-center gap-2 px-3 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
                isProjects
                  ? "bg-surface text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <FolderKanban className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Projects</span>
            </Link>
            <Link
              href="/admin/inquiries"
              className={`inline-flex items-center gap-2 px-3 py-2 text-xs uppercase tracking-[0.14em] transition-colors ${
                isInquiries
                  ? "bg-surface text-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              <Inbox className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Inquiries</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-1.5 bg-foreground px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-background transition-opacity hover:opacity-85"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">New Project</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 border border-hairline px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:border-foreground hover:text-foreground md:inline-flex"
          >
            Live Site
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            className="inline-flex items-center gap-1.5 border border-hairline px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-muted transition-colors hover:border-foreground hover:text-foreground disabled:opacity-50"
          >
            {signingOut ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}

function AdminMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  if (pathname === "/admin/login") {
    return <div className="min-h-screen bg-background">{children}</div>;
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-5 py-10 md:px-10 md:py-12">
      {children}
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Suspense
        fallback={<div className="h-16 border-b border-hairline bg-pure" />}
      >
        <AdminHeader />
      </Suspense>
      <Suspense fallback={<div className="min-h-screen bg-background" />}>
        <AdminMain>{children}</AdminMain>
      </Suspense>
    </div>
  );
}
