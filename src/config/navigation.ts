import type { LucideIcon } from "lucide-react";
import {
  Award,
  Bookmark,
  BookOpen,
  Briefcase,
  BriefcaseBusiness,
  Building2,
  ChartColumn,
  ClipboardCheck,
  GraduationCap,
  HandCoins,
  LayoutDashboard,
  ScrollText,
  ShieldAlert,
  ShieldCheck,
  User,
  UserCog,
  Users,
} from "lucide-react";

import { ROUTES } from "@/constants";
import type { Role } from "@/types/auth";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** True for sections that are navigation placeholders, not yet built. */
  comingSoon?: boolean;
}

/**
 * Role-aware navigation is a UX convenience only — hiding a link here does
 * not stop a user from typing the URL, and the backend enforces the real
 * access decision on every request regardless of what this file says. There
 * is deliberately no "Admin sees everything" rule: Admin gets its own
 * explicit, short list, not a union of every other role's items.
 *
 * Remaining non-dashboard `comingSoon` entries are placeholders for product
 * modules not yet built — this only establishes where those will attach.
 */
export const ROLE_NAVIGATION: Record<Role, NavItem[]> = {
  ROLE_LEARNER: [
    { label: "Dashboard", href: ROUTES.dashboard, icon: LayoutDashboard },
    { label: "Browse Internships", href: "/internships", icon: Briefcase },
    { label: "My Applications", href: "/dashboard/internships/applications", icon: Briefcase },
    { label: "My Programmes", href: "/dashboard/internships/programmes", icon: Briefcase },
    { label: "My Certificates", href: "/dashboard/certificates", icon: Award },
    { label: "My Portfolio", href: "/dashboard/portfolio", icon: User },
    { label: "Career Listings", href: "/careers", icon: BriefcaseBusiness },
    { label: "Employer Opportunities", href: "/opportunities", icon: BriefcaseBusiness },
    { label: "Learning Resources", href: "/resources", icon: BookOpen },
    { label: "Saved Resources", href: "/dashboard/resources/bookmarks", icon: Bookmark },
    { label: "Course Deals", href: "/courses", icon: GraduationCap },
  ],
  ROLE_BUSINESS: [
    { label: "Dashboard", href: "/business/dashboard", icon: LayoutDashboard },
    { label: "Career Listings", href: "/business/career-listings", icon: Briefcase },
    { label: "Opportunities", href: "/business/opportunities", icon: BriefcaseBusiness },
    { label: "Talent Directory", href: "/business/talent", icon: Users },
    { label: "Consulting", href: "/business/consulting", icon: ShieldCheck },
    { label: "Security", href: "/business/security", icon: ShieldAlert },
  ],
  ROLE_MENTOR: [
    { label: "Dashboard", href: ROUTES.dashboard, icon: LayoutDashboard },
    { label: "Review Queue", href: "/mentor", icon: Users },
  ],
  ROLE_CONSULTANT: [
    { label: "Dashboard", href: "/consultant", icon: LayoutDashboard },
    { label: "Consulting Requests", href: "/consultant/requests", icon: ShieldCheck },
    { label: "Assessments", href: "/consultant/assessments", icon: ClipboardCheck },
  ],
  ROLE_ADMIN: [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Platform Analytics", href: "/admin/analytics", icon: ChartColumn },
    { label: "Internship Programmes", href: "/admin/internships", icon: UserCog },
    { label: "Internship Applications", href: "/admin/internship-applications", icon: UserCog },
    { label: "Submission Reviews", href: "/admin/reviews/submissions", icon: ClipboardCheck },
    { label: "Career Moderation", href: "/admin/career-listings", icon: UserCog },
    { label: "Opportunity Moderation", href: "/admin/opportunities", icon: UserCog },
    { label: "Learning Resources", href: "/admin/resources", icon: BookOpen },
    { label: "Course Deals", href: "/admin/courses", icon: GraduationCap },
    { label: "Consulting", href: "/admin/consulting", icon: ShieldCheck },
    { label: "Security Assessments", href: "/admin/assessments", icon: ClipboardCheck },
    { label: "Donations", href: "/admin/donations", icon: HandCoins },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Employers / Businesses", href: "/admin/employers", icon: Building2 },
    { label: "Audit Logs", href: "/admin/audit-logs", icon: ScrollText },
  ],
};

export const ROLE_LABELS: Record<Role, string> = {
  ROLE_LEARNER: "Learner",
  ROLE_BUSINESS: "Business",
  ROLE_MENTOR: "Mentor",
  ROLE_CONSULTANT: "Consultant",
  ROLE_ADMIN: "Admin",
};

/**
 * Single deterministic post-login destination per role. Learner and Mentor
 * land on the shared `/dashboard` shell; Business, Consultant and Admin land
 * on their own dashboards (`/business/dashboard` — UI-BIZ-001, Wave 8D;
 * `/consultant`; `/admin` — UI-ADM-001, Wave 7I). Kept as
 * an explicit typed map (not a hardcoded string in the login flow) so a
 * per-role landing route is a one-line change here, not a scattered one.
 */
export const ROLE_LANDING_ROUTE: Record<Role, string> = {
  ROLE_LEARNER: ROUTES.dashboard,
  ROLE_BUSINESS: "/business/dashboard",
  ROLE_MENTOR: ROUTES.dashboard,
  ROLE_CONSULTANT: "/consultant",
  ROLE_ADMIN: "/admin",
};
