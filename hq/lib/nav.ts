import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  Bookmark,
  Compass,
  GraduationCap,
  Home,
  Radar,
  Settings,
  Sparkles,
  StickyNote,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  children?: { href: string; label: string; badge?: string }[];
  comingSoon?: boolean;
}

export interface NavSection {
  label: string | null;
  items: NavItem[];
}

export function buildNav(certifications: { slug: string; shortName: string; status: string }[]): NavSection[] {
  const active = certifications.filter((c) => c.status === "active");
  return [
    {
      label: null,
      items: [{ href: "/", label: "Home", icon: Home, exact: true }],
    },
    {
      label: "Learn",
      items: [
        {
          href: "/certifications",
          label: "Certification HQ",
          icon: GraduationCap,
          children: active.map((c) => ({ href: `/certifications/${c.slug}`, label: c.shortName })),
        },
        { href: "/knowledge", label: "Knowledge Hub", icon: BookOpen },
        { href: "/ask", label: "Ask HQ", icon: Sparkles },
      ],
    },
    {
      label: "Intelligence",
      items: [
        { href: "/radar", label: "Salesforce Radar", icon: Radar, comingSoon: true },
        { href: "/consultant", label: "Consultant Mode", icon: Compass, comingSoon: true },
      ],
    },
    {
      label: "Personal",
      items: [
        { href: "/notes", label: "Notes", icon: StickyNote },
        { href: "/saved", label: "Saved", icon: Bookmark },
      ],
    },
    {
      label: "System",
      items: [{ href: "/settings", label: "Settings", icon: Settings }],
    },
  ];
}

export const CERT_TABS = (slug: string) => [
  { href: `/certifications/${slug}`, label: "Overview", exact: true },
  { href: `/certifications/${slug}/blueprint`, label: "Blueprint" },
  { href: `/certifications/${slug}/study`, label: "Study Plan" },
  { href: `/certifications/${slug}/practice`, label: "Practice" },
  { href: `/certifications/${slug}/mock-exams`, label: "Mock Exams" },
  { href: `/certifications/${slug}/flashcards`, label: "Flashcards" },
  { href: `/certifications/${slug}/weak-areas`, label: "Weak Areas" },
  { href: `/certifications/${slug}/resources`, label: "Resources" },
];
