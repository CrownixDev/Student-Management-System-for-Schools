import SidebarContentPage from "../../_component/sidebar";

export default function page({ params, searchParams }: PageProps<"/grades/[gradeId]">) {
  return <SidebarContentPage params={params} searchParams={searchParams} />;
}
