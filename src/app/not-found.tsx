import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-3xl flex-col items-center justify-center px-6 py-32 text-center">
      <p className="text-[11px] uppercase tracking-[0.24em] text-stone">
        Error 404
      </p>
      <h1 className="mt-4 font-serif text-5xl font-normal text-foreground md:text-6xl">
        Page Not Found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
        The project or page you are looking for may have been moved or is no
        longer published.
      </p>
      <Link
        href="/projects"
        className="mt-10 inline-flex items-center gap-2 border border-foreground px-7 py-3.5 text-xs uppercase tracking-[0.2em] text-foreground transition-colors hover:bg-foreground hover:text-background"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
        Return to Projects
      </Link>
    </div>
  );
}
