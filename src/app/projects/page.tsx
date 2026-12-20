import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getPublishedProjects } from "@/lib/queries/projects";
import { ProjectCard } from "@/components/project-card";
import { PROJECT_CATEGORIES } from "@/lib/site";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Explore residential, commercial, kitchen, and bedroom interior design works.",
};

function GallerySkeleton() {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[4/3] w-full bg-surface" />
          <div className="mt-4 h-3 w-28 bg-surface" />
          <div className="mt-2 h-6 w-52 bg-surface" />
        </div>
      ))}
    </div>
  );
}

interface ProjectsContentProps {
  searchParams: Promise<{ category?: string }>;
}

async function ProjectsContent({ searchParams }: ProjectsContentProps) {
  const { category: rawCategory } = await searchParams;
  const activeCategory = PROJECT_CATEGORIES.find(
    (c) => c.toLowerCase() === rawCategory?.toLowerCase()
  ) ?? "All";

  const projects = await getPublishedProjects(activeCategory);

  return (
    <>
      {/* Filter Pills */}
      <nav
        aria-label="Filter projects by category"
        className="flex flex-wrap items-center gap-2 border-b border-hairline pb-8"
      >
        {PROJECT_CATEGORIES.map((category) => {
          const isActive = category === activeCategory;
          const href =
            category === "All"
              ? "/projects"
              : `/projects?category=${encodeURIComponent(category)}`;

          return (
            <Link
              key={category}
              href={href}
              className={`border px-5 py-2.5 text-[11px] uppercase tracking-[0.18em] transition-colors ${
                isActive
                  ? "border-foreground bg-foreground text-background"
                  : "border-hairline bg-transparent text-muted hover:border-foreground hover:text-foreground"
              }`}
            >
              {category}
            </Link>
          );
        })}
      </nav>

      {/* Grid */}
      <div className="mt-12 md:mt-16">
        {projects.length === 0 ? (
          <div className="border border-hairline bg-pure px-6 py-20 text-center">
            <p className="font-serif text-3xl text-foreground">
              {activeCategory === "All"
                ? "No published projects yet."
                : `No ${activeCategory.toLowerCase()} projects yet.`}
            </p>
            <p className="mx-auto mt-3 max-w-md text-sm text-muted">
              {activeCategory === "All"
                ? "Projects published in the Studio Admin CMS will appear here automatically."
                : "Browse another category or view our complete portfolio."}
            </p>
            {activeCategory !== "All" && (
              <Link
                href="/projects"
                className="mt-8 inline-flex border border-foreground px-6 py-3 text-xs uppercase tracking-[0.18em] text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                View All Projects
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                aspect={index % 4 === 1 ? "portrait" : "landscape"}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  return (
    <div className="mx-auto w-full max-w-7xl px-6 pb-24 pt-32 md:px-10 md:pb-32 md:pt-40">
      <header className="mb-12 max-w-2xl md:mb-16">
        <p className="text-[11px] uppercase tracking-[0.22em] text-muted">
          Portfolio
        </p>
        <h1 className="mt-3 font-serif text-5xl font-normal tracking-tight text-foreground md:text-6xl">
          Selected Projects
        </h1>
        <p className="mt-5 text-sm leading-relaxed text-muted md:text-base">
          A curated archive of residential homes, bespoke kitchens, calm
          bedrooms, and commercial interiors crafted across Malaysia.
        </p>
      </header>

      <Suspense fallback={<GallerySkeleton />}>
        <ProjectsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
