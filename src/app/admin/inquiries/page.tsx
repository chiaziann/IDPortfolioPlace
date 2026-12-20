import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { InquiriesTable } from "@/components/admin/inquiries-table";

export const metadata: Metadata = {
  title: "Inquiries",
};

function InquiriesSkeleton() {
  return (
    <div className="animate-pulse space-y-8">
      <div className="h-16 border-b border-hairline pb-8">
        <div className="h-10 w-64 bg-surface" />
      </div>
      <div className="flex gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-9 w-24 bg-surface" />
        ))}
      </div>
      <div className="h-80 bg-surface" />
    </div>
  );
}

async function InquiriesContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login?next=/admin/inquiries");
  }

  const [inquiriesResult, projectsResult] = await Promise.all([
    supabase
      .from("inquiries")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("projects").select("id, title, slug"),
  ]);

  if (inquiriesResult.error) {
    return (
      <div className="border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        Failed to load inquiries: {inquiriesResult.error.message}
      </div>
    );
  }

  const projectMap: Record<string, { title: string; slug: string }> = {};
  for (const project of projectsResult.data ?? []) {
    projectMap[project.id] = { title: project.title, slug: project.slug };
  }

  return (
    <InquiriesTable
      initialInquiries={inquiriesResult.data ?? []}
      projectMap={projectMap}
    />
  );
}

export default function AdminInquiriesPage() {
  return (
    <Suspense fallback={<InquiriesSkeleton />}>
      <InquiriesContent />
    </Suspense>
  );
}
