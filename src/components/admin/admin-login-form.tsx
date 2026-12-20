"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { STUDIO_NAME } from "@/lib/site";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

type LoginValues = z.infer<typeof loginSchema>;

export function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [authError, setAuthError] = useState<string | null>(null);

  const rawNext = searchParams.get("next") || "/admin";
  const safeNext =
    rawNext.startsWith("/admin") && !rawNext.startsWith("/admin/login")
      ? rawNext
      : "/admin";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginValues) {
    setAuthError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        setAuthError(error.message || "Invalid email or password.");
        return;
      }

      router.push(safeNext);
      router.refresh();
    } catch {
      setAuthError("Could not sign in right now. Please try again.");
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-md border border-hairline bg-pure p-8 sm:p-10">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="font-serif text-xl tracking-[0.14em] uppercase text-foreground"
          >
            {STUDIO_NAME}
          </Link>
          <span className="inline-flex h-9 w-9 items-center justify-center bg-surface text-stone">
            <Lock className="h-4 w-4" strokeWidth={1.5} />
          </span>
        </div>

        <h1 className="mt-8 font-serif text-3xl font-normal text-foreground">
          Studio Admin Sign In
        </h1>
        <p className="mt-2 text-sm text-muted">
          Sign in with your Supabase owner account to manage portfolio projects
          and client inquiries.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-8 space-y-5"
        >
          {authError && (
            <div
              role="alert"
              className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {authError}
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-[11px] uppercase tracking-[0.18em] text-muted"
            >
              Email Address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="owner@studio.com"
              {...register("email")}
              className="mt-2 w-full border border-hairline bg-pure px-4 py-3 text-sm text-foreground placeholder:text-stone/70 focus:border-foreground focus:outline-none"
            />
            {errors.email && (
              <p className="mt-1.5 text-xs text-red-700">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-[11px] uppercase tracking-[0.18em] text-muted"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              {...register("password")}
              className="mt-2 w-full border border-hairline bg-pure px-4 py-3 text-sm text-foreground placeholder:text-stone/70 focus:border-foreground focus:outline-none"
            />
            {errors.password && (
              <p className="mt-1.5 text-xs text-red-700">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex w-full items-center justify-center gap-2 bg-foreground px-6 py-3.5 text-xs uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting && (
              <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
            )}
            {isSubmitting ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <div className="mt-8 border-t border-hairline pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Back to Public Site
          </Link>
        </div>
      </div>
    </div>
  );
}
