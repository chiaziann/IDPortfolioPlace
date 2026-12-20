"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  ImagePlus,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  removePortfolioImagesByUrls,
  slugifyTitle,
  uploadPortfolioImage,
  validateImageFile,
} from "@/lib/supabase/storage";
import { PROJECT_CATEGORIES } from "@/lib/site";
import type { Project, ProjectImage } from "@/types/database";

const CATEGORY_OPTIONS = PROJECT_CATEGORIES.filter((c) => c !== "All");

const projectSchema = z.object({
  title: z.string().trim().min(2, "Project title is required."),
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Use lowercase letters, numbers, and hyphens only (e.g. bangsar-loft)."
    ),
  category: z.string().trim().min(1, "Please select a category."),
  style: z.string().trim().optional(),
  location: z.string().trim().optional(),
  area_sqft: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (/^\d+$/.test(v) && Number(v) > 0),
      "Area must be a positive whole number."
    ),
  budget_range: z.string().trim().optional(),
  completion_year: z
    .string()
    .trim()
    .refine(
      (v) =>
        v === "" ||
        (/^\d{4}$/.test(v) && Number(v) >= 1990 && Number(v) <= 2100),
      "Enter a valid 4-digit year."
    ),
  description: z.string().trim().optional(),
  sort_order: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^-?\d+$/.test(v),
      "Sort order must be an integer."
    ),
  is_featured: z.boolean(),
  is_published: z.boolean(),
});

type ProjectFormValues = z.infer<typeof projectSchema>;

interface EditableGalleryItem {
  key: string;
  id?: string;
  previewUrl: string;
  existingUrl?: string;
  file?: File;
  caption: string;
  is_before_after: boolean;
}

interface ProjectFormProps {
  initialProject?: Project;
  initialImages?: ProjectImage[];
}

export function ProjectForm({
  initialProject,
  initialImages = [],
}: ProjectFormProps) {
  const router = useRouter();
  const isEditing = Boolean(initialProject);
  const [slugEdited, setSlugEdited] = useState(isEditing);
  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    initialProject?.cover_image_url ?? null
  );
  const [coverRemoved, setCoverRemoved] = useState(false);

  const [galleryItems, setGalleryItems] = useState<EditableGalleryItem[]>(() =>
    initialImages.map((img) => ({
      key: img.id,
      id: img.id,
      previewUrl: img.image_url,
      existingUrl: img.image_url,
      caption: img.caption ?? "",
      is_before_after: img.is_before_after,
    }))
  );
  const [removedImages, setRemovedImages] = useState<
    { id: string; url: string }[]
  >([]);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Track created blob URLs for cleanup on unmount.
  const blobUrlsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const urls = blobUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function trackBlobUrl(file: File): string {
    const url = URL.createObjectURL(file);
    blobUrlsRef.current.add(url);
    return url;
  }

  function releaseBlobUrl(url: string | null) {
    if (url && url.startsWith("blob:") && blobUrlsRef.current.has(url)) {
      URL.revokeObjectURL(url);
      blobUrlsRef.current.delete(url);
    }
  }

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      title: initialProject?.title ?? "",
      slug: initialProject?.slug ?? "",
      category: initialProject?.category ?? "Residential",
      style: initialProject?.style ?? "",
      location: initialProject?.location ?? "",
      area_sqft: initialProject?.area_sqft
        ? String(initialProject.area_sqft)
        : "",
      budget_range: initialProject?.budget_range ?? "",
      completion_year: initialProject?.completion_year
        ? String(initialProject.completion_year)
        : "",
      description: initialProject?.description ?? "",
      sort_order:
        initialProject?.sort_order !== undefined
          ? String(initialProject.sort_order)
          : "0",
      is_featured: initialProject?.is_featured ?? false,
      is_published: initialProject?.is_published ?? true,
    },
  });

  const watchedSlug = useWatch({ control, name: "slug" });
  const watchedPublished = useWatch({ control, name: "is_published" });

  function handleCoverSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setSubmitError(validationError);
      return;
    }

    setSubmitError(null);
    releaseBlobUrl(coverPreview);
    setCoverFile(file);
    setCoverPreview(trackBlobUrl(file));
    setCoverRemoved(false);
  }

  function handleCoverRemove() {
    releaseBlobUrl(coverPreview);
    setCoverFile(null);
    setCoverPreview(null);
    setCoverRemoved(true);
  }

  function handleGallerySelect(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;

    const errorsList: string[] = [];
    const newItems: EditableGalleryItem[] = [];

    for (const file of files) {
      const err = validateImageFile(file);
      if (err) {
        errorsList.push(err);
        continue;
      }
      newItems.push({
        key: `new-${crypto.randomUUID()}`,
        previewUrl: trackBlobUrl(file),
        file,
        caption: "",
        is_before_after: false,
      });
    }

    if (errorsList.length > 0) {
      setSubmitError(errorsList.join(" "));
    } else {
      setSubmitError(null);
    }

    if (newItems.length > 0) {
      setGalleryItems((prev) => [...prev, ...newItems]);
    }
  }

  function moveGalleryItem(index: number, direction: -1 | 1) {
    setGalleryItems((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  }

  function removeGalleryItem(item: EditableGalleryItem) {
    if (item.id && item.existingUrl) {
      setRemovedImages((prev) => [
        ...prev,
        { id: item.id!, url: item.existingUrl! },
      ]);
    } else {
      releaseBlobUrl(item.previewUrl);
    }
    setGalleryItems((prev) => prev.filter((g) => g.key !== item.key));
  }

  async function onSubmit(values: ProjectFormValues) {
    setSubmitError(null);
    setStatusMessage("Preparing upload...");

    try {
      const supabase = createClient();
      const oldCoverUrl = initialProject?.cover_image_url ?? null;
      let finalCoverUrl: string | null = coverRemoved ? null : oldCoverUrl;
      let shouldDeleteOldCover = Boolean(coverRemoved && oldCoverUrl);

      if (coverFile) {
        setStatusMessage("Uploading cover image...");
        const uploaded = await uploadPortfolioImage(
          supabase,
          coverFile,
          "covers"
        );
        finalCoverUrl = uploaded.publicUrl;
        if (oldCoverUrl && oldCoverUrl !== finalCoverUrl) {
          shouldDeleteOldCover = true;
        }
      }

      const payload = {
        title: values.title,
        slug: values.slug,
        category: values.category,
        style: values.style || null,
        location: values.location || null,
        area_sqft: values.area_sqft ? Number(values.area_sqft) : null,
        budget_range: values.budget_range || null,
        completion_year: values.completion_year
          ? Number(values.completion_year)
          : null,
        description: values.description || null,
        cover_image_url: finalCoverUrl,
        is_featured: values.is_featured,
        is_published: values.is_published,
        sort_order: values.sort_order ? Number(values.sort_order) : 0,
      };

      let projectId = initialProject?.id;

      if (isEditing && projectId) {
        setStatusMessage("Updating project details...");
        const { error } = await supabase
          .from("projects")
          .update(payload)
          .eq("id", projectId);

        if (error) {
          throw new Error(error.message);
        }
      } else {
        setStatusMessage("Creating project...");
        const { data: created, error } = await supabase
          .from("projects")
          .insert(payload)
          .select("id")
          .single();

        if (error || !created) {
          throw new Error(error?.message || "Failed to create project.");
        }
        projectId = created.id;
      }

      // Remove deleted gallery rows + storage files.
      if (removedImages.length > 0) {
        setStatusMessage("Removing deleted gallery images...");
        const idsToDelete = removedImages.map((r) => r.id);
        const { error: delError } = await supabase
          .from("project_images")
          .delete()
          .in("id", idsToDelete);

        if (delError) {
          throw new Error(delError.message);
        }

        await removePortfolioImagesByUrls(
          supabase,
          removedImages.map((r) => r.url)
        );
      }

      // Save gallery items: upload new files & update existing metadata/sort order.
      const totalNew = galleryItems.filter((g) => g.file).length;
      let uploadedCount = 0;

      for (let i = 0; i < galleryItems.length; i++) {
        const item = galleryItems[i];
        if (item.file) {
          uploadedCount += 1;
          setStatusMessage(
            `Uploading gallery image ${uploadedCount} of ${totalNew}...`
          );
          const uploaded = await uploadPortfolioImage(
            supabase,
            item.file,
            "gallery"
          );

          const { error: insertImgError } = await supabase
            .from("project_images")
            .insert({
              project_id: projectId,
              image_url: uploaded.publicUrl,
              caption: item.caption.trim() || null,
              is_before_after: item.is_before_after,
              sort_order: i,
            });

          if (insertImgError) {
            throw new Error(insertImgError.message);
          }
        } else if (item.id) {
          const { error: updateImgError } = await supabase
            .from("project_images")
            .update({
              caption: item.caption.trim() || null,
              is_before_after: item.is_before_after,
              sort_order: i,
            })
            .eq("id", item.id);

          if (updateImgError) {
            throw new Error(updateImgError.message);
          }
        }
      }

      if (shouldDeleteOldCover && oldCoverUrl) {
        await removePortfolioImagesByUrls(supabase, [oldCoverUrl]);
      }

      setStatusMessage("Saved.");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while saving the project.";
      setSubmitError(message);
      setStatusMessage(null);
    }
  }

  const inputBase =
    "mt-2 w-full border border-hairline bg-pure px-4 py-3 text-sm text-foreground placeholder:text-stone/70 transition-colors focus:border-foreground focus:outline-none";
  const labelBase = "block text-[11px] uppercase tracking-[0.18em] text-muted";

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col items-start justify-between gap-5 border-b border-hairline pb-7 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Back to Projects
          </Link>
          <h1 className="mt-3 font-serif text-4xl font-normal text-foreground">
            {isEditing ? "Edit Project" : "New Project"}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {isEditing && watchedPublished && watchedSlug && (
            <Link
              href={`/projects/${watchedSlug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-hairline bg-pure px-4 py-3 text-xs uppercase tracking-[0.16em] text-foreground transition-colors hover:border-foreground"
            >
              Preview Live
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          )}
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 bg-foreground px-7 py-3 text-xs uppercase tracking-[0.18em] text-background transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
            )}
            {isSubmitting
              ? statusMessage || "Saving..."
              : isEditing
                ? "Save Changes"
                : "Create Project"}
          </button>
        </div>
      </div>

      {submitError && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Column */}
        <div className="space-y-8 lg:col-span-8">
          {/* Metadata Card */}
          <section className="space-y-6 border border-hairline bg-pure p-6 md:p-8">
            <h2 className="text-[11px] uppercase tracking-[0.22em] text-muted">
              Project Details
            </h2>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="title" className={labelBase}>
                  Project Title *
                </label>
                <input
                  id="title"
                  type="text"
                  placeholder="e.g. Bangsar Warm Minimalist Residence"
                  {...register("title", {
                    onChange: (e) => {
                      if (!slugEdited) {
                        setValue("slug", slugifyTitle(e.target.value), {
                          shouldValidate: false,
                        });
                      }
                    },
                  })}
                  className={inputBase}
                />
                {errors.title && (
                  <p className="mt-1.5 text-xs text-red-700">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="slug" className={labelBase}>
                  URL Slug *
                </label>
                <div className="mt-2 flex items-center border border-hairline bg-surface/50 focus-within:border-foreground">
                  <span className="select-none px-3.5 text-xs text-stone">
                    /projects/
                  </span>
                  <input
                    id="slug"
                    type="text"
                    placeholder="bangsar-warm-minimalist-residence"
                    {...register("slug", {
                      onChange: () => {
                        setSlugEdited(true);
                      },
                    })}
                    className="w-full bg-pure px-3 py-3 text-sm text-foreground focus:outline-none"
                  />
                </div>
                {errors.slug && (
                  <p className="mt-1.5 text-xs text-red-700">
                    {errors.slug.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="category" className={labelBase}>
                  Category *
                </label>
                <select
                  id="category"
                  {...register("category")}
                  className={inputBase}
                >
                  {CATEGORY_OPTIONS.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1.5 text-xs text-red-700">
                    {errors.category.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="style" className={labelBase}>
                  Design Style
                </label>
                <input
                  id="style"
                  type="text"
                  placeholder="e.g. Japandi / Modern Minimalist"
                  {...register("style")}
                  className={inputBase}
                />
              </div>

              <div>
                <label htmlFor="location" className={labelBase}>
                  Location
                </label>
                <input
                  id="location"
                  type="text"
                  placeholder="e.g. Mont Kiara, Kuala Lumpur"
                  {...register("location")}
                  className={inputBase}
                />
              </div>

              <div>
                <label htmlFor="area_sqft" className={labelBase}>
                  Area (sq.ft)
                </label>
                <input
                  id="area_sqft"
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 1650"
                  {...register("area_sqft")}
                  className={inputBase}
                />
                {errors.area_sqft && (
                  <p className="mt-1.5 text-xs text-red-700">
                    {errors.area_sqft.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="budget_range" className={labelBase}>
                  Budget Range
                </label>
                <input
                  id="budget_range"
                  type="text"
                  placeholder="e.g. RM 180k – RM 220k"
                  {...register("budget_range")}
                  className={inputBase}
                />
              </div>

              <div>
                <label htmlFor="completion_year" className={labelBase}>
                  Completion Year
                </label>
                <input
                  id="completion_year"
                  type="text"
                  inputMode="numeric"
                  placeholder="e.g. 2026"
                  {...register("completion_year")}
                  className={inputBase}
                />
                {errors.completion_year && (
                  <p className="mt-1.5 text-xs text-red-700">
                    {errors.completion_year.message}
                  </p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className={labelBase}>
                  Project Description
                </label>
                <textarea
                  id="description"
                  rows={5}
                  placeholder="Describe the design brief, material selections, spatial layout, and key transformations."
                  {...register("description")}
                  className={inputBase}
                />
              </div>
            </div>
          </section>

          {/* Gallery Images Card */}
          <section className="space-y-6 border border-hairline bg-pure p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-[11px] uppercase tracking-[0.22em] text-muted">
                  Gallery Images ({galleryItems.length})
                </h2>
                <p className="mt-1 text-xs text-stone">
                  Select multiple high-res images (up to 10MB each). Uploaded to
                  Supabase bucket <code className="text-foreground">portfolio-images</code>.
                </p>
              </div>

              <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleGallerySelect}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="inline-flex items-center gap-2 border border-foreground px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                <ImagePlus className="h-4 w-4" strokeWidth={1.5} />
                Add Gallery Photos
              </button>
            </div>

            {galleryItems.length === 0 ? (
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center border border-dashed border-hairline bg-surface/40 px-6 py-12 text-center transition-colors hover:border-foreground"
              >
                <Upload className="h-6 w-6 text-stone" strokeWidth={1.5} />
                <p className="mt-3 text-sm text-foreground">
                  Click to choose one or more gallery photos
                </p>
                <p className="mt-1 text-xs text-muted">
                  JPG, PNG, or WebP · Max 10MB per image
                </p>
              </button>
            ) : (
              <div className="space-y-4">
                {galleryItems.map((item, index) => (
                  <div
                    key={item.key}
                    className="flex flex-col gap-4 border border-hairline bg-background/60 p-4 sm:flex-row sm:items-start"
                  >
                    <div className="relative h-28 w-full shrink-0 overflow-hidden bg-surface sm:w-40">
                      <Image
                        src={item.previewUrl}
                        alt={item.caption || `Gallery photo ${index + 1}`}
                        fill
                        unoptimized={item.previewUrl.startsWith("blob:")}
                        sizes="160px"
                        className="object-cover"
                      />
                      {item.file && (
                        <span className="absolute left-2 top-2 bg-foreground/85 px-2 py-0.5 text-[9px] uppercase tracking-[0.14em] text-background">
                          New
                        </span>
                      )}
                    </div>

                    <div className="flex-1 space-y-3">
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.18em] text-muted">
                          Caption (Optional)
                        </label>
                        <input
                          type="text"
                          value={item.caption}
                          onChange={(e) => {
                            const val = e.target.value;
                            setGalleryItems((prev) =>
                              prev.map((g) =>
                                g.key === item.key ? { ...g, caption: val } : g
                              )
                            );
                          }}
                          placeholder="e.g. Custom oak island with honed travertine top"
                          className="mt-1.5 w-full border border-hairline bg-pure px-3 py-2 text-sm text-foreground placeholder:text-stone/60 focus:border-foreground focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-muted">
                          <input
                            type="checkbox"
                            checked={item.is_before_after}
                            onChange={(e) => {
                              const checked = e.target.checked;
                              setGalleryItems((prev) =>
                                prev.map((g) =>
                                  g.key === item.key
                                    ? { ...g, is_before_after: checked }
                                    : g
                                )
                              );
                            }}
                            className="h-4 w-4 accent-foreground"
                          />
                          Mark as Before / After
                        </label>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveGalleryItem(index, -1)}
                            aria-label="Move image up"
                            className="inline-flex h-8 w-8 items-center justify-center border border-hairline bg-pure text-muted hover:border-foreground hover:text-foreground disabled:opacity-35"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={index === galleryItems.length - 1}
                            onClick={() => moveGalleryItem(index, 1)}
                            aria-label="Move image down"
                            className="inline-flex h-8 w-8 items-center justify-center border border-hairline bg-pure text-muted hover:border-foreground hover:text-foreground disabled:opacity-35"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeGalleryItem(item)}
                            aria-label="Remove image"
                            className="inline-flex h-8 w-8 items-center justify-center border border-hairline bg-pure text-muted hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar Column */}
        <aside className="space-y-8 lg:col-span-4">
          {/* Cover Image */}
          <section className="space-y-4 border border-hairline bg-pure p-6">
            <h2 className="text-[11px] uppercase tracking-[0.22em] text-muted">
              Cover Image
            </h2>

            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverSelect}
              className="hidden"
            />

            {coverPreview ? (
              <div className="space-y-3">
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface">
                  <Image
                    src={coverPreview}
                    alt="Cover preview"
                    fill
                    unoptimized={coverPreview.startsWith("blob:")}
                    sizes="(max-width: 1024px) 100vw, 360px"
                    className="object-cover"
                  />
                  {coverFile && (
                    <span className="absolute left-3 top-3 bg-foreground/85 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-background">
                      Pending Upload
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="flex-1 border border-hairline px-4 py-2.5 text-[11px] uppercase tracking-[0.16em] text-foreground transition-colors hover:border-foreground"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={handleCoverRemove}
                    className="inline-flex h-10 w-10 items-center justify-center border border-hairline text-muted transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                    aria-label="Remove cover image"
                  >
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => coverInputRef.current?.click()}
                className="flex aspect-[4/3] w-full flex-col items-center justify-center border border-dashed border-hairline bg-surface/40 px-4 text-center transition-colors hover:border-foreground"
              >
                <Upload className="h-6 w-6 text-stone" strokeWidth={1.5} />
                <p className="mt-3 text-sm text-foreground">
                  Upload cover photo
                </p>
                <p className="mt-1 text-xs text-muted">
                  Recommended 4:3 or 16:10
                </p>
              </button>
            )}
          </section>

          {/* Publishing Settings */}
          <section className="space-y-5 border border-hairline bg-pure p-6">
            <h2 className="text-[11px] uppercase tracking-[0.22em] text-muted">
              Publishing
            </h2>

            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                {...register("is_published")}
                className="mt-0.5 h-4 w-4 accent-foreground"
              />
              <div>
                <p className="text-sm text-foreground">Published</p>
                <p className="text-xs text-muted">
                  Visible on the public portfolio and gallery.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                {...register("is_featured")}
                className="mt-0.5 h-4 w-4 accent-foreground"
              />
              <div>
                <p className="text-sm text-foreground">Featured on Home</p>
                <p className="text-xs text-muted">
                  Highlighted in the hero and Featured Projects grid.
                </p>
              </div>
            </label>

            <div className="border-t border-hairline pt-4">
              <label htmlFor="sort_order" className={labelBase}>
                Sort Order
              </label>
              <input
                id="sort_order"
                type="text"
                inputMode="numeric"
                {...register("sort_order")}
                className={inputBase}
              />
              <p className="mt-1.5 text-xs text-stone">
                Lower numbers appear first.
              </p>
              {errors.sort_order && (
                <p className="mt-1 text-xs text-red-700">
                  {errors.sort_order.message}
                </p>
              )}
            </div>
          </section>
        </aside>
      </div>
    </form>
  );
}
