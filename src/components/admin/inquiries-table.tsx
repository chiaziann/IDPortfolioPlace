"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowUpRight, MessageCircle } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Inquiry, InquiryStatus } from "@/types/database";

const STATUS_OPTIONS: readonly InquiryStatus[] = [
  "new",
  "contacted",
  "closed",
] as const;

const STATUS_STYLES: Record<InquiryStatus, string> = {
  new: "border-whatsapp/40 bg-whatsapp/10 text-whatsapp",
  contacted: "border-amber-300 bg-amber-50 text-amber-800",
  closed: "border-hairline bg-surface text-muted",
};

function toWhatsAppLink(rawPhone: string, clientName: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  const normalized = digits.startsWith("0")
    ? `60${digits.slice(1)}`
    : digits.startsWith("60")
      ? digits
      : digits;
  const text = encodeURIComponent(
    `Hi ${clientName}, thank you for contacting us regarding your interior design inquiry.`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-MY", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

interface InquiriesTableProps {
  initialInquiries: Inquiry[];
  projectMap: Record<string, { title: string; slug: string }>;
}

export function InquiriesTable({
  initialInquiries,
  projectMap,
}: InquiriesTableProps) {
  const [inquiries, setInquiries] = useState<Inquiry[]>(initialInquiries);
  const [filter, setFilter] = useState<"all" | InquiryStatus>("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const visibleInquiries =
    filter === "all"
      ? inquiries
      : inquiries.filter((inq) => inq.status === filter);

  const counts = {
    all: inquiries.length,
    new: inquiries.filter((i) => i.status === "new").length,
    contacted: inquiries.filter((i) => i.status === "contacted").length,
    closed: inquiries.filter((i) => i.status === "closed").length,
  };

  async function updateStatus(inquiry: Inquiry, nextStatus: InquiryStatus) {
    if (inquiry.status === nextStatus) return;

    setErrorMessage(null);
    setBusyId(inquiry.id);
    const previousStatus = inquiry.status;

    setInquiries((prev) =>
      prev.map((item) =>
        item.id === inquiry.id ? { ...item, status: nextStatus } : item
      )
    );

    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("inquiries")
        .update({ status: nextStatus })
        .eq("id", inquiry.id);

      if (error) {
        setInquiries((prev) =>
          prev.map((item) =>
            item.id === inquiry.id ? { ...item, status: previousStatus } : item
          )
        );
        setErrorMessage(`Could not update inquiry status: ${error.message}`);
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col items-start justify-between gap-5 border-b border-hairline pb-8 sm:flex-row sm:items-end">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
            Back to Projects
          </Link>
          <h1 className="mt-3 font-serif text-4xl font-normal text-foreground md:text-5xl">
            Client Inquiries
          </h1>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(["all", ...STATUS_OPTIONS] as const).map((statusKey) => {
          const isActive = filter === statusKey;
          return (
            <button
              key={statusKey}
              type="button"
              onClick={() => setFilter(statusKey)}
              className={`inline-flex items-center gap-2 border px-4 py-2 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                isActive
                  ? "border-foreground bg-foreground text-background"
                  : "border-hairline bg-pure text-muted hover:border-foreground hover:text-foreground"
              }`}
            >
              {statusKey}
              <span className="opacity-70">{counts[statusKey]}</span>
            </button>
          );
        })}
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </div>
      )}

      {visibleInquiries.length === 0 ? (
        <div className="border border-hairline bg-pure px-6 py-20 text-center">
          <p className="font-serif text-3xl text-foreground">
            {filter === "all"
              ? "No inquiries received yet."
              : `No ${filter} inquiries.`}
          </p>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted">
            Submissions from the public Contact page will appear here
            automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border border-hairline bg-pure">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-hairline bg-surface/60 text-[10px] uppercase tracking-[0.2em] text-muted">
                <th className="px-5 py-4 font-medium">Client</th>
                <th className="px-5 py-4 font-medium">Property &amp; Budget</th>
                <th className="px-5 py-4 font-medium">Message</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 text-right font-medium">Reply</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline align-top">
              {visibleInquiries.map((inquiry) => {
                const refProject = inquiry.reference_project_id
                  ? projectMap[inquiry.reference_project_id]
                  : undefined;

                return (
                  <tr
                    key={inquiry.id}
                    className={`transition-colors hover:bg-surface/30 ${
                      busyId === inquiry.id ? "opacity-70" : ""
                    }`}
                  >
                    <td className="px-5 py-5">
                      <p className="font-medium text-foreground">
                        {inquiry.name}
                      </p>
                      <p className="mt-1 text-xs text-muted">{inquiry.phone}</p>
                      {inquiry.email && (
                        <a
                          href={`mailto:${inquiry.email}`}
                          className="mt-0.5 block text-xs text-stone hover:text-foreground hover:underline"
                        >
                          {inquiry.email}
                        </a>
                      )}
                    </td>

                    <td className="px-5 py-5">
                      <p className="text-sm text-foreground">
                        {inquiry.property_type || "—"}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        {inquiry.estimated_budget || "Budget not specified"}
                      </p>
                      {refProject && (
                        <Link
                          href={`/projects/${refProject.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 text-[11px] text-whatsapp hover:underline"
                        >
                          Ref: {refProject.title}
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      )}
                    </td>

                    <td className="max-w-sm px-5 py-5">
                      <p className="whitespace-pre-line text-xs leading-relaxed text-foreground/85">
                        {inquiry.message || "—"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-5 text-xs text-muted">
                      {formatDate(inquiry.created_at)}
                    </td>

                    <td className="px-5 py-5">
                      <label className="sr-only" htmlFor={`status-${inquiry.id}`}>
                        Status for {inquiry.name}
                      </label>
                      <select
                        id={`status-${inquiry.id}`}
                        value={inquiry.status}
                        disabled={busyId === inquiry.id}
                        onChange={(e) =>
                          updateStatus(inquiry, e.target.value as InquiryStatus)
                        }
                        className={`border px-3 py-1.5 text-[11px] uppercase tracking-[0.14em] focus:outline-none ${
                          STATUS_STYLES[inquiry.status]
                        }`}
                      >
                        {STATUS_OPTIONS.map((option) => (
                          <option
                            key={option}
                            value={option}
                            className="bg-pure text-foreground"
                          >
                            {option}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-5 py-5 text-right">
                      <a
                        href={toWhatsAppLink(inquiry.phone, inquiry.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-whatsapp px-3.5 py-2 text-[11px] uppercase tracking-[0.14em] text-white transition-colors hover:bg-whatsapp-hover"
                      >
                        <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.5} />
                        WhatsApp
                      </a>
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
