export interface AppBrandingConfig {
  schoolName: string;
  shortName: string;
  welcomeSubtitle: string;
  logoPath: string;
  backgroundImagePath: string;
  footerText: string;
  supportNumber: string;
}

export const APP_BRANDING: AppBrandingConfig = {
  schoolName: "Crownix Student Management System",
  shortName: "Crownix SMS",
  welcomeSubtitle: "Manage student records, class enrollments, and examination results in one place.",
  logoPath: "/crownix_logo.png",
  backgroundImagePath: "/school.webp",
  footerText: "A Project by CROWNIX",
  supportNumber: "+94 77 65 65 800",
};
