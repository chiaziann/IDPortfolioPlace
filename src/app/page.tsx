import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getFeaturedProjects } from "@/lib/queries/projects";
import { ProjectCard } from "@/components/project-card";
import {
  STUDIO_LOCATION,
  STUDIO_NAME,
  STUDIO_TAGLINE,
  buildWhatsAppUrl,
} from "@/lib/site";

async function HeroBackdrop() {
  const projects = await getFeaturedProjects(1);
  const heroProject = projects.find((p) => p.cover_image_url);

  if (!heroProject?.cover_image_url) {
    return null;
  }

  return (
    <>
      <Image
        src={heroProject.cover_image_url}
        alt={heroProject.title}
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#121210]/80 via-[#121210]/35 to-[#121210]/35" />
    </>
  );
}

function FeaturedProjectsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2].map((item) => (
        <div key={item} className="animate-pulse">
          <div className="aspect-[4/3] w-full bg-surface" />
          <div className="mt-4 h-3 w-28 bg-surface" />
          <div className="mt-2 h-6 w-48 bg-surface" />
        </div>
      ))}
    </div>
  );
}

async function FeaturedProjectsGrid() {
  const projects = await getFeaturedProjects(6);

  if (projects.length === 0) {
    return (
      <div className="border border-hairline bg-pure px-6 py-16 text-center md:py-24">
        <p className="text-[11px] uppercase tracking-[0.22em] text-stone">
          Portfolio Curating
        </p>
        <h3 className="mt-3 font-serif text-3xl font-normal text-foreground">
          New interior works are being prepared.
        </h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
          Reach out directly on WhatsApp to request our private PDF lookbook and
          recent residential or commercial case studies.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <a
            href={buildWhatsAppUrl(
              `Hi ${STUDIO_NAME}, I would like to request your latest portfolio lookbook.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-whatsapp px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-white transition-colors hover:bg-whatsapp-hover"
          >
            Request via WhatsApp
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
      {projects.map((project, index) => (
        <ProjectCard
          key={project.id}
          project={project}
          aspect={index % 3 === 1 ? "portrait" : "landscape"}
        />
      ))}
    </div>
  );
}

async function AboutVisual() {
  const projects = await getFeaturedProjects(2);
  const secondary = projects.find((p, i) => i > 0 && p.cover_image_url) ?? projects[0];

  if (secondary?.cover_image_url) {
    return (
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
        <Image
          src={secondary.cover_image_url}
          alt={secondary.title}
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover"
        />
      </div>
    );
  }

  return <MaterialBoardFallback />;
}

function MaterialBoardFallback() {
  const swatches = [
    { name: "Limewash Chalk", code: "#FAFAFA", border: true },
    { name: "Honed Travertine", code: "#E3DCD1", border: false },
    { name: "Smoked Oak", code: "#8C7D6B", border: false },
    { name: "Raw Charcoal", code: "#1A1A1A", border: false },
  ];

  return (
    <div className="flex aspect-[4/5] w-full flex-col justify-between border border-hairline bg-surface p-8 md:p-10">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted">
          Material Palette
        </p>
        <p className="mt-2 font-serif text-2xl italic text-foreground">
          Tactile stillness &amp; natural light
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {swatches.map((swatch) => (
          <div key={swatch.name} className="space-y-2">
            <div
              className={`h-24 w-full sm:h-28 ${
                swatch.border ? "border border-hairline" : ""
              }`}
              style={{ backgroundColor: swatch.code }}
            />
            <div className="flex items-center justify-between text-[11px] text-muted">
              <span>{swatch.name}</span>
              <span className="font-mono text-[10px] opacity-75">
                {swatch.code}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      {/* Full-Bleed Hero */}
      <section className="relative flex min-h-[88vh] w-full flex-col justify-end overflow-hidden bg-[#1D1B18] text-white md:min-h-[94vh]">
        {/* Architectural editorial backdrop fallback */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#3A352E_0%,_#1D1B18_58%,_#141311_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "96px 96px",
          }}
        />

        {/* If a featured project image exists in Supabase, layer it cleanly over the hero */}
        <Suspense fallback={null}>
          <HeroBackdrop />
        </Suspense>

        <div className="relative z-10 mx-auto w-full max-w-7xl px-6 pb-16 pt-32 md:px-10 md:pb-24">
          <p className="text-[11px] uppercase tracking-[0.26em] text-white/80">
            {STUDIO_LOCATION}
          </p>
          <h1 className="mt-5 max-w-3xl font-serif text-5xl font-light leading-[1.06] tracking-tight sm:text-6xl md:text-7xl">
            {STUDIO_TAGLINE}
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-relaxed text-white/80 md:text-base">
            We shape composed residential and commercial environments anchored
            in proportion, natural light, and honest materials.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
            <Link
              href="/projects"
              className="inline-flex items-center justify-center gap-2 bg-white px-7 py-4 text-xs uppercase tracking-[0.2em] text-foreground transition-opacity hover:opacity-90"
            >
              View Portfolio
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
            </Link>
            <a
              href={buildWhatsAppUrl(
                `Hi ${STUDIO_NAME}, I'd like to schedule an interior design consultation.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 border border-white/45 px-7 py-4 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-foreground"
            >
              Book via WhatsApp
              <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
            </a>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="mx-auto w-full max-w-7xl px-6 py-20 md:px-10 md:py-28">
        <div className="flex flex-col items-start justify-between gap-6 border-b border-hairline pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-muted">
              Selected Works
            </p>
            <h2 className="mt-2 font-serif text-4xl font-normal tracking-tight text-foreground md:text-5xl">
              Featured Projects
            </h2>
          </div>
          <Link
            href="/projects"
            className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-foreground transition-opacity hover:opacity-70"
          >
            Explore All Projects
            <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-1"
              strokeWidth={1.5}
            />
          </Link>
        </div>

        <div className="mt-12 md:mt-16">
          <Suspense fallback={<FeaturedProjectsSkeleton />}>
            <FeaturedProjectsGrid />
          </Suspense>
        </div>
      </section>

      {/* About Studio */}
      <section className="border-y border-hairline bg-pure">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-6 py-20 md:px-10 md:py-28 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Suspense fallback={<MaterialBoardFallback />}>
              <AboutVisual />
            </Suspense>
          </div>

          <div className="lg:col-span-7">
            <p className="text-[11px] uppercase tracking-[0.22em] text-muted">
              The Studio
            </p>
            <h2 className="mt-3 max-w-xl font-serif text-4xl font-normal leading-[1.14] text-foreground md:text-5xl">
              Thoughtful spaces designed to outlast trends.
            </h2>
            <p className="mt-6 max-w-xl text-sm leading-loose text-muted md:text-base">
              {STUDIO_NAME} is an interior architecture practice focused on
              tactile warmth, spatial clarity, and effortless daily living. From
              private residences and bespoke kitchens to refined retail and
              workplace environments, every project is tailored from concept
              sketches through final styling.
            </p>

            <div className="mt-10 grid grid-cols-2 gap-8 border-t border-hairline pt-8 sm:grid-cols-3">
              <div>
                <p className="font-serif text-3xl text-foreground md:text-4xl">
                  End-to-End
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-muted">
                  Design &amp; Build
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl text-foreground md:text-4xl">
                  Bespoke
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-muted">
                  Material Curation
                </p>
              </div>
              <div>
                <p className="font-serif text-3xl text-foreground md:text-4xl">
                  Malaysia
                </p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-muted">
                  Serving Nationwide
                </p>
              </div>
            </div>

            <div className="mt-10">
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 border-b border-foreground pb-1.5 text-xs uppercase tracking-[0.2em] text-foreground transition-opacity hover:opacity-65"
              >
                Start a Conversation
                <ArrowRight
                  className="h-4 w-4 transition-transform group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto w-full max-w-7xl px-6 py-24 text-center md:px-10 md:py-32">
        <p className="text-[11px] uppercase tracking-[0.24em] text-muted">
          Begin Your Project
        </p>
        <h2 className="mx-auto mt-4 max-w-2xl font-serif text-4xl font-normal leading-[1.12] text-foreground sm:text-5xl md:text-6xl">
          Planning a renovation or new space?
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-relaxed text-muted md:text-base">
          Share your floor plan, preferred style, or reference project. We reply
          promptly on WhatsApp and email.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href={buildWhatsAppUrl(
              `Hi ${STUDIO_NAME}, I'm planning a renovation and would like to consult with your team.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 bg-whatsapp px-8 py-4 text-xs uppercase tracking-[0.2em] text-white transition-colors hover:bg-whatsapp-hover sm:w-auto"
          >
            Chat on WhatsApp
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
          </a>
          <Link
            href="/contact"
            className="inline-flex w-full items-center justify-center gap-2 border border-foreground px-8 py-4 text-xs uppercase tracking-[0.2em] text-foreground transition-colors hover:bg-foreground hover:text-background sm:w-auto"
          >
            Send Project Inquiry
          </Link>
        </div>
      </section>
    </>
  );
}
