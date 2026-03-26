/**
 * Footer configuration
 * Centralized for easy maintenance and content updates
 */

export const FOOTER_CONFIG = {
  BRAND: {
    NAME: "Job Portal",
    DESCRIPTION: "Discover thousands of job opportunities from top companies worldwide.",
  },
  QUICK_LINKS: [
    { label: "Home", href: "/" },
    { label: "Browse Jobs", href: "/jobs" },
    { label: "For Companies", href: "#" },
    { label: "About Us", href: "#" },
  ],
  RESOURCES: [
    { label: "Blog", href: "#" },
    { label: "Career Tips", href: "#" },
    { label: "Resume Guide", href: "#" },
    { label: "Interview Prep", href: "#" },
  ],
  LEGAL: [
    { label: "Privacy Policy", href: "#" },
    { label: "Terms of Service", href: "#" },
    { label: "Cookie Policy", href: "#" },
    { label: "Contact", href: "#" },
  ],
  SOCIAL: [
    { icon: "Twitter", href: "#", label: "Twitter" },
    { icon: "LinkedIn", href: "#", label: "LinkedIn" },
    { icon: "GitHub", href: "#", label: "GitHub" },
    { icon: "Mail", href: "#", label: "Email" },
  ],
} as const
