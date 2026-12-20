import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/types/database";

interface ProjectCardProps {
  project: Project;
  aspect?: "landscape" | "portrait";
}

export function ProjectCard({
  project,
  aspect = "landscape",
}: ProjectCardProps) {
  const aspectClass = aspect === "portrait" ? "aspect-[4/5]" : "aspect-[4/3]";

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group block focus:outline-none"
    >
      <div
        className={`relative w-full overflow-hidden bg-surface ${aspectClass}`}
      >
        {project.cover_image_url ? (
          <Image
            src={project.cover_image_url}
            alt={project.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center border border-hairline bg-surface p-6 text-center">
            <span className="font-serif text-lg italic text-stone">
              Photography forthcoming
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-foreground/0 transition-colors duration-500 group-hover:bg-foreground/10" />
      </div>

      <div className="mt-4 flex items-start justify-between gap-4 border-b border-transparent pb-3 transition-colors group-hover:border-hairline">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-muted">
            {project.category}
            {project.location ? ` · ${project.location}` : ""}
          </p>
          <h3 className="mt-1.5 font-serif text-2xl font-normal tracking-tight text-foreground md:text-[1.65rem]">
            {project.title}
          </h3>
        </div>
        <ArrowUpRight
          className="mt-1 h-4 w-4 shrink-0 text-stone transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
          strokeWidth={1.5}
        />
      </div>
    </Link>
  );
}
