import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import { getPublishedProjectOptions } from "@/lib/queries/projects";
import { ContactForm } from "@/components/contact-form";
import {
  STUDIO_EMAIL,
  STUDIO_LOCATION,
  STUDIO_NAME,
  buildWhatsAppUrl,
  formatWhatsAppDisplay,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start an interior design inquiry or chat with our studio directly on WhatsApp.",
};

function FormSkeleton() {
  return (
    <div className="h-[540px] w-full animate-pulse border border-hairline bg-pure p-8 md:p-10">
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="h-12 bg-surface" />
          <div className="h-12 bg-surface" />
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div className="h-12 bg-surface" />
          <div className="h-12 bg-surface" />
        </div>
        <div className="h-36 bg-surface" />
        <div className="h-12 w-44 bg-surface" />
      </div>
    </div>
  );
}

async function ContactFormContainer({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  const [{ project }, projectOptions] = await Promise.all([
    searchParams,
    getPublishedProjectOptions(),
  ]);

  return (
    <ContactForm
      projectOptions={projectOptions}
      defaultProjectId={project}
    />
  );
}

export default function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ project?: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 pb-24 pt-32 md:px-10 md:pb-32 md:pt-40">
      <header className="mb-14 max-w-2xl md:mb-16">
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted">
          Inquiries
        </p>
        <h1 className="mt-3 font-serif text-5xl font-normal tracking-tight text-foreground md:text-6xl">
          Start Your Project
        </h1>
        <p className="mt-5 text-sm leading-relaxed text-muted md:text-base">
          Tell us about your property, timeline, and aesthetic direction. We
          respond to every inquiry personally within 1–2 working days.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Form Column */}
        <div className="lg:col-span-8">
          <Suspense fallback={<FormSkeleton />}>
            <ContactFormContainer searchParams={searchParams} />
          </Suspense>
        </div>

        {/* Direct Contact Column */}
        <aside className="space-y-8 lg:col-span-4">
          <div className="border border-hairline bg-surface p-8">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">
              Fastest Response
            </p>
            <h2 className="mt-3 font-serif text-3xl font-normal text-foreground">
              Chat on WhatsApp
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Prefer sharing floor plans or inspiration photos directly? Send us
              a message on WhatsApp anytime.
            </p>
            <a
              href={buildWhatsAppUrl(
                `Hi ${STUDIO_NAME}, I would like to inquire about an interior design project.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-whatsapp px-6 py-4 text-xs uppercase tracking-[0.18em] text-white transition-colors hover:bg-whatsapp-hover"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
              Message {formatWhatsAppDisplay()}
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </a>
          </div>

          <div className="space-y-6 border-t border-hairline pt-8 text-sm">
            <div className="flex items-start gap-3">
              <Mail
                className="mt-0.5 h-4 w-4 shrink-0 text-stone"
                strokeWidth={1.5}
              />
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
                  Email
                </p>
                <a
                  href={`mailto:${STUDIO_EMAIL}`}
                  className="mt-1 inline-block text-foreground hover:opacity-70"
                >
                  {STUDIO_EMAIL}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-stone"
                strokeWidth={1.5}
              />
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
                  Studio Base
                </p>
                <p className="mt-1 text-foreground">{STUDIO_LOCATION}</p>
                <p className="mt-1 text-xs text-muted">
                  By appointment only · Serving Klang Valley &amp; nationwide
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
