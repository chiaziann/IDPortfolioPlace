import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { ProjectForm } from "@/components/admin/project-form";

export const metadata: Metadata = {
  title: "Edit Project",
};

function EditorSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="h-16 border-b border-hairline pb-7">
        <div className="h-8 w-56 bg-surface" />
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="h-[520px] bg-surface lg:col-span-8" />
        <div className="h-[360px] bg-surface lg:col-span-4" />
      </div>
    </div>
  );
}

async function EditProjectContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/admin/login?next=/admin/projects/${id}`);
  }

  const [{ data: project, error: projectError }, { data: images }] =
    await Promise.all([
      supabase.from("projects").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("project_images")
        .select("*")
        .eq("project_id", id)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: true }),
    ]);

  if (projectError || !project) {
    notFound();
  }

  return (
    <ProjectForm initialProject={project} initialImages={images ?? []} />
  );
}

export default function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <EditProjectContent params={params} />
    </Suspense>
  );
}
