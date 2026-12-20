import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { ProjectsDashboard } from "@/components/admin/projects-dashboard";

export const metadata: Metadata = {
  title: "Projects",
};

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-10">
      <div className="flex items-end justify-between border-b border-hairline pb-8">
        <div className="h-12 w-64 bg-surface" />
        <div className="h-11 w-40 bg-surface" />
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-surface" />
        ))}
      </div>
      <div className="h-72 bg-surface" />
    </div>
  );
}

async function DashboardContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login?next=/admin");
  }

  const [projectsResult, inquiriesResult] = await Promise.all([
    supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("inquiries")
      .select("id", { count: "exact", head: true })
      .eq("status", "new"),
  ]);

  if (projectsResult.error) {
    return (
      <div className="border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        Failed to load projects: {projectsResult.error.message}
      </div>
    );
  }

  return (
    <ProjectsDashboard
      initialProjects={projectsResult.data ?? []}
      newInquiryCount={inquiriesResult.count ?? 0}
    />
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
