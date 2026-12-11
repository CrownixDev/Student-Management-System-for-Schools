import { SidebarInset } from "@/components/shadcn/sidebar";

export default function layout({ sidebar, children }: LayoutProps<"/exams">) {
  return (
    <>
      {sidebar}
      <SidebarInset className="h-full min-h-0 w-0 min-w-0 overflow-hidden">{children}</SidebarInset>
    </>
  );
}
