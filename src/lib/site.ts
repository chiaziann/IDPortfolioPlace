import type { ProjectCategory } from "@/types/database";

export const STUDIO_NAME = "Atelier Ruang";
export const STUDIO_TAGLINE = "Quiet Architecture & Timeless Interiors";
export const STUDIO_LOCATION = "Kuala Lumpur, Malaysia";
export const STUDIO_EMAIL = "hello@atelierruang.com";

export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") || "60179631558";

export const PROJECT_CATEGORIES: readonly ("All" | ProjectCategory)[] = [
  "All",
  "Residential",
  "Commercial",
  "Kitchen",
  "Bedroom",
] as const;

export const PROPERTY_TYPES = [
  "Condominium / Apartment",
  "Landed House (Terrace / Semi-D / Bungalow)",
  "Commercial / Retail / Office",
  "Single Space Renovation (Kitchen / Bedroom)",
  "Other",
] as const;

export const BUDGET_RANGES = [
  "Below RM 50,000",
  "RM 50,000 – RM 100,000",
  "RM 100,000 – RM 250,000",
  "RM 250,000 – RM 500,000",
  "Above RM 500,000",
  "Not sure yet",
] as const;

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function buildProjectWhatsAppUrl(projectTitle: string): string {
  return buildWhatsAppUrl(
    `Hi ${STUDIO_NAME}, I loved your project "${projectTitle}" and would like to request a similar style and consultation.`
  );
}

export function formatAreaSqft(areaSqft: number | null): string | null {
  if (!areaSqft || areaSqft <= 0) return null;
  return `${new Intl.NumberFormat("en-MY").format(areaSqft)} sq.ft`;
}

export function formatWhatsAppDisplay(number: string = WHATSAPP_NUMBER): string {
  if (number.startsWith("60") && number.length >= 10) {
    const rest = number.slice(2);
    return `+60 ${rest.slice(0, 2)}-${rest.slice(2, 5)} ${rest.slice(5)}`;
  }
  return `+${number}`;
}
