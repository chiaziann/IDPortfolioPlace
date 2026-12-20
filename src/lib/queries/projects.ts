import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database, Project, ProjectWithImages } from "@/types/database";

function createPublicClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables."
    );
  }

  return createClient<Database>(supabaseUrl, supabaseAnonKey);
}

export async function getFeaturedProjects(limit = 6): Promise<Project[]> {
  try {
    const supabase = createPublicClient();
    const { data: featured, error } = await supabase
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .eq("is_featured", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Failed to fetch featured projects:", error.message);
      return [];
    }

    if (featured && featured.length > 0) {
      return featured;
    }

    // Fallback to most recent published projects if none are marked featured yet.
    const { data: recent, error: recentError } = await supabase
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (recentError) {
      console.error("Failed to fetch recent projects:", recentError.message);
      return [];
    }

    return recent ?? [];
  } catch (err) {
    console.error("Unexpected error fetching featured projects:", err);
    return [];
  }
}

export async function getPublishedProjects(
  category?: string
): Promise<Project[]> {
  try {
    const supabase = createPublicClient();
    let query = supabase
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (category && category !== "All") {
      query = query.ilike("category", category);
    }

    const { data, error } = await query;

    if (error) {
      console.error("Failed to fetch projects:", error.message);
      return [];
    }

    return data ?? [];
  } catch (err) {
    console.error("Unexpected error fetching projects:", err);
    return [];
  }
}

export async function getProjectBySlug(
  slug: string
): Promise<ProjectWithImages | null> {
  try {
    const supabase = createPublicClient();
    const { data: project, error } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error || !project) {
      if (error) {
        console.error("Failed to fetch project by slug:", error.message);
      }
      return null;
    }

    const { data: images, error: imagesError } = await supabase
      .from("project_images")
      .select("*")
      .eq("project_id", project.id)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (imagesError) {
      console.error("Failed to fetch project images:", imagesError.message);
    }

    return {
      ...project,
      project_images: images ?? [],
    };
  } catch (err) {
    console.error("Unexpected error fetching project by slug:", err);
    return null;
  }
}

export async function getPublishedProjectOptions(): Promise<
  Pick<Project, "id" | "title" | "slug" | "category">[]
> {
  try {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("projects")
      .select("id, title, slug, category")
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to fetch project options:", error.message);
      return [];
    }

    return data ?? [];
  } catch (err) {
    console.error("Unexpected error fetching project options:", err);
    return [];
  }
}
