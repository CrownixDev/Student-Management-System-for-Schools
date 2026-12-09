import { SidebarFooter } from "@/components/shadcn/sidebar";
import { Separator } from "@/components/shadcn/separator";
import { APP_BRANDING } from "@/lib/branding";

export default function AppSidebarFooter() {
  return (
    <SidebarFooter className="pt-0">
      <Separator />
      <p className="py-1 text-center text-xs text-sidebar-foreground/60">{APP_BRANDING.footerText}</p>
    </SidebarFooter>
  );
}
