import SidebarContentPage from "../../_component/sidebar";

export default function page({ params, searchParams }: PageProps<"/grades/[gradeId]/classes/[classId]">) {
  return <SidebarContentPage params={params} searchParams={searchParams} />;
}
