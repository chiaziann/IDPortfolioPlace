export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ProjectCategory =
  | "Residential"
  | "Commercial"
  | "Kitchen"
  | "Bedroom";

export type InquiryStatus = "new" | "contacted" | "closed";

export type Project = {
  id: string;
  title: string;
  slug: string;
  category: string;
  style: string | null;
  location: string | null;
  area_sqft: number | null;
  budget_range: string | null;
  completion_year: number | null;
  description: string | null;
  cover_image_url: string | null;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type ProjectInsert = Omit<Project, "id" | "created_at" | "updated_at"> & {
  id?: string;
  created_at?: string;
  updated_at?: string;
};

export type ProjectUpdate = Partial<ProjectInsert>;

export type ProjectImage = {
  id: string;
  project_id: string;
  image_url: string;
  caption: string | null;
  is_before_after: boolean;
  sort_order: number;
  created_at: string;
};

export type ProjectImageInsert = Omit<ProjectImage, "id" | "created_at"> & {
  id?: string;
  created_at?: string;
};

export type ProjectImageUpdate = Partial<ProjectImageInsert>;

export type Inquiry = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  property_type: string | null;
  estimated_budget: string | null;
  message: string | null;
  reference_project_id: string | null;
  status: InquiryStatus;
  created_at: string;
};

export type InquiryInsert = Omit<Inquiry, "id" | "status" | "created_at"> & {
  id?: string;
  status?: InquiryStatus;
  created_at?: string;
};

export type InquiryUpdate = Partial<InquiryInsert>;

export type ProjectWithImages = Project & {
  project_images: ProjectImage[];
};

export type Database = {
  public: {
    Tables: {
      projects: {
        Row: Project;
        Insert: ProjectInsert;
        Update: ProjectUpdate;
        Relationships: [];
      };
      project_images: {
        Row: ProjectImage;
        Insert: ProjectImageInsert;
        Update: ProjectImageUpdate;
        Relationships: [
          {
            foreignKeyName: "project_images_project_id_fkey";
            columns: ["project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
      inquiries: {
        Row: Inquiry;
        Insert: InquiryInsert;
        Update: InquiryUpdate;
        Relationships: [
          {
            foreignKeyName: "inquiries_reference_project_id_fkey";
            columns: ["reference_project_id"];
            isOneToOne: false;
            referencedRelation: "projects";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
