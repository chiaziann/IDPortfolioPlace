"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowUpRight, CheckCircle2, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  BUDGET_RANGES,
  PROPERTY_TYPES,
  STUDIO_NAME,
  buildWhatsAppUrl,
} from "@/lib/site";

const inquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name."),
  phone: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone or WhatsApp number."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .or(z.literal("")),
  property_type: z.string().trim().min(1, "Please select a property type."),
  estimated_budget: z.string().trim().optional(),
  reference_project_id: z.string().trim().optional(),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few details about your space (at least 10 characters)."),
});

type InquiryFormValues = z.infer<typeof inquirySchema>;

interface ProjectOption {
  id: string;
  title: string;
  category: string;
}

interface ContactFormProps {
  projectOptions: ProjectOption[];
  defaultProjectId?: string;
}

export function ContactForm({
  projectOptions,
  defaultProjectId,
}: ContactFormProps) {
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validDefaultProjectId = projectOptions.some(
    (p) => p.id === defaultProjectId
  )
    ? defaultProjectId
    : "";

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      property_type: "",
      estimated_budget: "",
      reference_project_id: validDefaultProjectId,
      message: "",
    },
  });

  async function onSubmit(values: InquiryFormValues) {
    setSubmitError(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.from("inquiries").insert({
        name: values.name,
        phone: values.phone,
        email: values.email || null,
        property_type: values.property_type,
        estimated_budget: values.estimated_budget || null,
        reference_project_id: values.reference_project_id || null,
        message: values.message,
      });

      if (error) {
        setSubmitError(
          "We could not save your inquiry right now. Please try again or reach us directly on WhatsApp."
        );
        return;
      }

      setSubmittedName(values.name);
      reset();
    } catch {
      setSubmitError(
        "An unexpected error occurred. Please reach us directly on WhatsApp."
      );
    }
  }

  if (submittedName) {
    return (
      <div className="border border-hairline bg-pure p-8 md:p-12">
        <CheckCircle2
          className="h-9 w-9 text-whatsapp"
          strokeWidth={1.5}
        />
        <h2 className="mt-6 font-serif text-3xl font-normal text-foreground">
          Thank you, {submittedName}.
        </h2>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          Your inquiry has been received by {STUDIO_NAME}. Our team will review
          your brief and contact you within 1–2 working days.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a
            href={buildWhatsAppUrl(
              `Hi ${STUDIO_NAME}, I just submitted an inquiry on your website under the name ${submittedName}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-whatsapp px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-white transition-colors hover:bg-whatsapp-hover"
          >
            Follow Up on WhatsApp
            <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
          </a>
          <button
            type="button"
            onClick={() => setSubmittedName(null)}
            className="inline-flex items-center justify-center border border-hairline px-6 py-3.5 text-xs uppercase tracking-[0.18em] text-foreground transition-colors hover:border-foreground"
          >
            Send Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  const inputBase =
    "mt-2 w-full border border-hairline bg-pure px-4 py-3 text-sm text-foreground placeholder:text-stone/70 transition-colors focus:border-foreground focus:outline-none";
  const labelBase = "block text-[11px] uppercase tracking-[0.18em] text-muted";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 border border-hairline bg-pure p-6 sm:p-8 md:p-10"
    >
      {submitError && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelBase}>
            Full Name *
          </label>
          <input
            id="name"
            type="text"
            placeholder="e.g. Aina Tan"
            {...register("name")}
            className={inputBase}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-red-700">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className={labelBase}>
            Phone / WhatsApp *
          </label>
          <input
            id="phone"
            type="tel"
            placeholder="e.g. 012-345 6789"
            {...register("phone")}
            className={inputBase}
          />
          {errors.phone && (
            <p className="mt-1.5 text-xs text-red-700">
              {errors.phone.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="email" className={labelBase}>
            Email Address
          </label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            {...register("email")}
            className={inputBase}
          />
          {errors.email && (
            <p className="mt-1.5 text-xs text-red-700">
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="property_type" className={labelBase}>
            Property Type *
          </label>
          <select
            id="property_type"
            {...register("property_type")}
            className={inputBase}
          >
            <option value="">Select property type</option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {errors.property_type && (
            <p className="mt-1.5 text-xs text-red-700">
              {errors.property_type.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="estimated_budget" className={labelBase}>
            Estimated Budget
          </label>
          <select
            id="estimated_budget"
            {...register("estimated_budget")}
            className={inputBase}
          >
            <option value="">Select budget range</option>
            {BUDGET_RANGES.map((range) => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="reference_project_id" className={labelBase}>
            Reference Project (Optional)
          </label>
          <select
            id="reference_project_id"
            {...register("reference_project_id")}
            className={inputBase}
          >
            <option value="">No specific project</option>
            {projectOptions.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title} ({project.category})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="message" className={labelBase}>
          Tell Us About Your Project *
        </label>
        <textarea
          id="message"
          rows={5}
          placeholder="Share your location, approximate sq.ft, preferred style, and ideal move-in or renovation timeline."
          {...register("message")}
          className={inputBase}
        />
        {errors.message && (
          <p className="mt-1.5 text-xs text-red-700">
            {errors.message.message}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center gap-2 bg-foreground px-8 py-4 text-xs uppercase tracking-[0.2em] text-background transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting && (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
          )}
          {isSubmitting ? "Sending..." : "Submit Inquiry"}
        </button>
        <p className="text-xs text-muted">
          Or{" "}
          <a
            href={buildWhatsAppUrl(
              `Hi ${STUDIO_NAME}, I'd like to discuss a renovation/interior design project.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-foreground"
          >
            chat with us directly on WhatsApp
          </a>
          .
        </p>
      </div>
    </form>
  );
}
