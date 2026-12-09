import { SidebarInset } from "@/components/shadcn/sidebar";

export default function Layout({ sidebar, children }: { sidebar: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      {sidebar}
      <SidebarInset className="h-full min-h-0 min-w-0 overflow-hidden">{children}</SidebarInset>
    </>
  );
}
