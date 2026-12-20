"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowUpRight,
  Edit3,
  Eye,
  EyeOff,
  Inbox,
  Loader2,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { removePortfolioImagesByUrls } from "@/lib/supabase/storage";
import type { Project } from "@/types/database";

interface ProjectsDashboardProps {
  initialProjects: Project[];
  newInquiryCount: number;
}

export function ProjectsDashboard({
  initialProjects,
  newInquiryCount,
}: ProjectsDashboardProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const publishedCount = projects.filter((p) => p.is_published).length;
  const featuredCount = projects.filter((p) => p.is_featured).length;

  async function togglePublished(project: Project) {
    setErrorMessage(null);
    setBusyId(project.id);
    const nextValue = !project.is_published;

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("projects")
        .update({ is_published: nextValue })
        .eq("id", project.id);

      if (error) {
        setErrorMessage(`Could not update status: ${error.message}`);
        return;
      }

      setProjects((prev) =>
        prev.map((p) =>
          p.id === project.id ? { ...p, is_published: nextValue } : p
        )
      );
    } finally {
      setBusyId(null);
    }
  }

  async function toggleFeatured(project: Project) {
    setErrorMessage(null);
    setBusyId(project.id);
    const nextValue = !project.is_featured;

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("projects")
        .update({ is_featured: nextValue })
        .eq("id", project.id);

      if (error) {
        setErrorMessage(`Could not update featured state: ${error.message}`);
        return;
      }

      setProjects((prev) =>
        prev.map((p) =>
          p.id === project.id ? { ...p, is_featured: nextValue } : p
        )
      );
    } finally {
      setBusyId(null);
    }
  }

  async function deleteProject(project: Project) {
    const confirmed = window.confirm(
      `Delete "${project.title}" and all of its gallery images? This action cannot be undone.`
    );
    if (!confirmed) return;

    setErrorMessage(null);
    setBusyId(project.id);

    try {
      const supabase = createClient();

      const { data: galleryRows } = await supabase
        .from("project_images")
        .select("image_url")
        .eq("project_id", project.id);

      const { error: imagesDeleteError } = await supabase
        .from("project_images")
        .delete()
        .eq("project_id", project.id);

      if (imagesDeleteError) {
        setErrorMessage(
          `Could not delete project gallery records: ${imagesDeleteError.message}`
        );
        return;
      }

      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", project.id);

      if (error) {
        setErrorMessage(`Could not delete project: ${error.message}`);
        return;
      }

      const urlsToRemove = [
        project.cover_image_url,
        ...(galleryRows?.map((r) => r.image_url) ?? []),
      ];
      await removePortfolioImagesByUrls(supabase, urlsToRemove);

      setProjects((prev) => prev.filter((p) => p.id !== project.id));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col items-start justify-between gap-6 border-b border-hairline pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-muted">
            Studio Dashboard
          </p>
          <h1 className="mt-2 font-serif text-4xl font-normal text-foreground md:text-5xl">
            Portfolio Projects
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center gap-2 border border-hairline bg-pure px-5 py-3 text-xs uppercase tracking-[0.16em] text-foreground transition-colors hover:border-foreground"
          >
            <Inbox className="h-4 w-4 text-stone" strokeWidth={1.5} />
            Inquiries
            {newInquiryCount > 0 && (
              <span className="ml-1 inline-flex h-5 min-w-5 items-center justify-center bg-whatsapp px-1.5 text-[10px] font-medium text-white">
                {newInquiryCount}
              </span>
            )}
          </Link>
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-2 bg-foreground px-5 py-3 text-xs uppercase tracking-[0.16em] text-background transition-opacity hover:opacity-85"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Add Project
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="border border-hairline bg-pure p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
            Total Projects
          </p>
          <p className="mt-2 font-serif text-3xl text-foreground">
            {projects.length}
          </p>
        </div>
        <div className="border border-hairline bg-pure p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
            Published
          </p>
          <p className="mt-2 font-serif text-3xl text-foreground">
            {publishedCount}
          </p>
        </div>
        <div className="border border-hairline bg-pure p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
            Featured
          </p>
          <p className="mt-2 font-serif text-3xl text-foreground">
            {featuredCount}
          </p>
        </div>
        <Link
          href="/admin/inquiries"
          className="border border-hairline bg-pure p-5 transition-colors hover:border-foreground"
        >
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
            New Inquiries
          </p>
          <p className="mt-2 font-serif text-3xl text-whatsapp">
            {newInquiryCount}
          </p>
        </Link>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {/* Projects List */}
      {projects.length === 0 ? (
        <div className="border border-hairline bg-pure px-6 py-20 text-center">
          <p className="font-serif text-3xl text-foreground">
            No projects yet.
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            Create your first portfolio project and upload cover and gallery
            images to Supabase Storage.
          </p>
          <Link
            href="/admin/projects/new"
            className="mt-8 inline-flex items-center gap-2 bg-foreground px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-background transition-opacity hover:opacity-85"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            Create First Project
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto border border-hairline bg-pure">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-hairline bg-surface/60 text-[10px] uppercase tracking-[0.2em] text-muted">
                <th className="px-5 py-4 font-medium">Project</th>
                <th className="px-5 py-4 font-medium">Category</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 font-medium">Featured</th>
                <th className="px-5 py-4 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline">
              {projects.map((project) => {
                const isBusy = busyId === project.id;
                return (
                  <tr
                    key={project.id}
                    className={`transition-colors hover:bg-surface/30 ${
                      isBusy ? "opacity-60" : ""
                    }`}
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-4">
                        <div className="relative h-14 w-20 shrink-0 overflow-hidden bg-surface">
                          {project.cover_image_url ? (
                            <Image
                              src={project.cover_image_url}
                              alt={project.title}
                              fill
                              sizes="80px"
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-wider text-stone">
                              No Img
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/projects/${project.id}`}
                            className="block truncate font-serif text-xl text-foreground hover:opacity-70"
                          >
                            {project.title}
                          </Link>
                          <p className="mt-0.5 truncate text-xs text-muted">
                            /{project.slug}
                            {project.location ? ` · ${project.location}` : ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="text-xs uppercase tracking-[0.14em] text-muted">
                        {project.category}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => togglePublished(project)}
                        className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                          project.is_published
                            ? "border-whatsapp/30 bg-whatsapp/10 text-whatsapp hover:bg-whatsapp/20"
                            : "border-hairline bg-surface text-muted hover:border-foreground hover:text-foreground"
                        }`}
                      >
                        {project.is_published ? (
                          <Eye className="h-3.5 w-3.5" strokeWidth={1.5} />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5" strokeWidth={1.5} />
                        )}
                        {project.is_published ? "Published" : "Draft"}
                      </button>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => toggleFeatured(project)}
                        aria-label={
                          project.is_featured
                            ? `Remove ${project.title} from featured`
                            : `Mark ${project.title} as featured`
                        }
                        className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                          project.is_featured
                            ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                            : "border-hairline bg-pure text-muted hover:border-foreground hover:text-foreground"
                        }`}
                      >
                        <Star
                          className={`h-3.5 w-3.5 ${
                            project.is_featured ? "fill-amber-600" : ""
                          }`}
                          strokeWidth={1.5}
                        />
                        {project.is_featured ? "Featured" : "Standard"}
                      </button>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {project.is_published && (
                          <Link
                            href={`/projects/${project.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Preview ${project.title}`}
                            className="inline-flex h-9 w-9 items-center justify-center border border-hairline text-muted transition-colors hover:border-foreground hover:text-foreground"
                          >
                            <ArrowUpRight
                              className="h-4 w-4"
                              strokeWidth={1.5}
                            />
                          </Link>
                        )}
                        <Link
                          href={`/admin/projects/${project.id}`}
                          aria-label={`Edit ${project.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center border border-hairline text-muted transition-colors hover:border-foreground hover:text-foreground"
                        >
                          <Edit3 className="h-4 w-4" strokeWidth={1.5} />
                        </Link>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => deleteProject(project)}
                          aria-label={`Delete ${project.title}`}
                          className="inline-flex h-9 w-9 items-center justify-center border border-hairline text-muted transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-40"
                        >
                          {isBusy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
