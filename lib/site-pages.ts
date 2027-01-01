export type NavPage = { href: string; label: string; icon: string; /** The part of the homepage that summarises this page. The menu goes there. */ section?: string; /** Gets a place in the mobile tab bar. */ tab?: boolean };

/** The pages that always exist. Drives the navigation, the sitemap and the footer. */
export const PAGES: NavPage[] = [
  { href: "/", label: "Home", icon: "home", section: "home", tab: true },
  { href: "/about", label: "About", icon: "user", tab: true },
  { href: "/skills", label: "Skills", icon: "code", section: "skills" },
  { href: "/experience", label: "Experience", icon: "briefcase", section: "experience" },
  { href: "/work", label: "Projects", icon: "monitor", section: "projects", tab: true },
  { href: "/services", label: "Services", icon: "boxes", section: "services", tab: true },
  { href: "/contact", label: "Contact", icon: "mail", section: "contact" },
];

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const servicePath = (service: { title: string }) => `/services/${slugify(service.title)}`;
