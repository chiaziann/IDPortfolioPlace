import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="h-[460px] w-full max-w-md animate-pulse border border-hairline bg-pure" />
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
