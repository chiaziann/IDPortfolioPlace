import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, ArrowUpRight, MessageCircle } from "lucide-react";
import { getProjectBySlug } from "@/lib/queries/projects";
import {
  ProjectGalleryLightbox,
  type GalleryItem,
} from "@/components/project-gallery-lightbox";
import {
  buildProjectWhatsAppUrl,
  formatAreaSqft,
} from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  return {
    title: project.title,
    description:
      project.description?.slice(0, 160) ||
      `${project.category} interior design project${
        project.location ? ` in ${project.location}` : ""
      }.`,
  };
}

function ProjectDetailSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl animate-pulse px-6 pb-28 pt-32 md:px-10 md:pt-40">
      <div className="h-3 w-32 bg-surface" />
      <div className="mt-6 h-14 w-3/4 max-w-xl bg-surface" />
      <div className="mt-8 grid grid-cols-2 gap-6 border-y border-hairline py-6 md:grid-cols-6">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-2.5 w-16 bg-surface" />
            <div className="h-4 w-24 bg-surface" />
          </div>
        ))}
      </div>
      <div className="mt-12 aspect-[16/10] w-full bg-surface" />
    </div>
  );
}

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const galleryItems: GalleryItem[] = [];
  const seenUrls = new Set<string>();

  if (project.cover_image_url) {
    galleryItems.push({
      id: `cover-${project.id}`,
      image_url: project.cover_image_url,
      caption: null,
      is_before_after: false,
    });
    seenUrls.add(project.cover_image_url);
  }

  for (const img of project.project_images) {
    if (!seenUrls.has(img.image_url)) {
      galleryItems.push({
        id: img.id,
        image_url: img.image_url,
        caption: img.caption,
        is_before_after: img.is_before_after,
      });
      seenUrls.add(img.image_url);
    }
  }

  const metadataItems = [
    { label: "Category", value: project.category },
    { label: "Style", value: project.style || "—" },
    { label: "Location", value: project.location || "—" },
    { label: "Area", value: formatAreaSqft(project.area_sqft) || "—" },
    { label: "Budget Range", value: project.budget_range || "—" },
    {
      label: "Year",
      value: project.completion_year ? String(project.completion_year) : "—",
    },
  ];

  const whatsappUrl = buildProjectWhatsAppUrl(project.title);

  return (
    <>
      <article className="mx-auto w-full max-w-7xl px-6 pb-32 pt-32 md:px-10 md:pb-28 md:pt-40">
        {/* Back link */}
        <Link
          href="/projects"
          className="group inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft
            className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1"
            strokeWidth={1.5}
          />
          Back to Projects
        </Link>

        {/* Title & Category */}
        <header className="mt-8 md:mt-10">
          <p className="text-[11px] uppercase tracking-[0.22em] text-stone">
            {project.category}
            {project.location ? ` · ${project.location}` : ""}
          </p>
          <h1 className="mt-3 max-w-4xl font-serif text-4xl font-normal leading-[1.08] tracking-tight text-foreground sm:text-5xl md:text-6xl">
            {project.title}
          </h1>
        </header>

        {/* Metadata Bar */}
        <dl className="mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-hairline py-7 sm:grid-cols-3 lg:grid-cols-6">
          {metadataItems.map((item) => (
            <div key={item.label}>
              <dt className="text-[10px] uppercase tracking-[0.2em] text-muted">
                {item.label}
              </dt>
              <dd className="mt-1.5 text-sm font-normal text-foreground">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Description */}
        {project.description && (
          <section className="mt-12 grid grid-cols-1 gap-8 md:mt-16 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <h2 className="text-[11px] uppercase tracking-[0.22em] text-muted">
                Overview
              </h2>
            </div>
            <div className="lg:col-span-8">
              <p className="whitespace-pre-line text-base leading-loose text-foreground/90 md:text-[1.05rem]">
                {project.description}
              </p>
            </div>
          </section>
        )}

        {/* High-res Gallery + Lightbox */}
        <section className="mt-12 md:mt-16" aria-label="Project Gallery">
          <ProjectGalleryLightbox
            items={galleryItems}
            projectTitle={project.title}
          />
        </section>

        {/* Bottom Editorial CTA */}
        <section className="mt-20 border border-hairline bg-pure p-8 md:mt-24 md:p-14">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="text-[11px] uppercase tracking-[0.22em] text-stone">
                Inspired by {project.title}?
              </p>
              <h2 className="mt-3 font-serif text-3xl font-normal text-foreground md:text-4xl">
                Let us craft a similar mood for your space.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Message us directly on WhatsApp with this project pre-filled, or
                send your floor plan and budget via our inquiry form.
              </p>
            </div>

            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-whatsapp px-7 py-4 text-xs uppercase tracking-[0.18em] text-white transition-colors hover:bg-whatsapp-hover"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.5} />
                Request Similar Style via WhatsApp
              </a>
              <Link
                href={`/contact?project=${encodeURIComponent(project.id)}`}
                className="inline-flex items-center justify-center gap-2 border border-foreground px-7 py-4 text-xs uppercase tracking-[0.18em] text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                Inquiry Form
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
        </section>
      </article>

      {/* Floating WhatsApp CTA (always convenient on mobile & desktop) */}
      <div className="fixed bottom-5 right-5 z-30 md:bottom-8 md:right-8">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2.5 bg-whatsapp px-5 py-3.5 text-xs uppercase tracking-[0.16em] text-white shadow-lg transition-all hover:bg-whatsapp-hover hover:shadow-xl"
        >
          <MessageCircle className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          <span className="hidden sm:inline">
            Request Similar Style via WhatsApp
          </span>
          <span className="sm:hidden">Similar Style</span>
        </a>
      </div>
    </>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
