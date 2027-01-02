export interface Company {
  name: string;
  tagline: string;
  description: string;
  mission: string;
  meaning: string;
  email: string;
  location: string;
}

export interface Service {
  slug: string;
  title: string;
  summary: string;
  capabilities: string[];
  note: string;
  project_count: number;
}

export type ProjectStatus = "completed" | "in_progress" | "concept";

export interface Project {
  slug: string;
  title: string;
  summary: string;
  description: string;
  service: string;
  service_title: string;
  client_name: string | null;
  tech_stack: string[];
  status: ProjectStatus;
  status_label: string;
  year: number | null;
  link: string;
  is_featured: boolean;
}

export interface Client {
  id: number;
  name: string;
  service: string | null;
  website: string;
  logo_url: string;
  testimonial: string;
  testimonial_author: string;
}

export interface InquiryInput {
  name: string;
  email: string;
  company: string;
  service: string;
  message: string;
  website: string; // honeypot, must stay empty
}
