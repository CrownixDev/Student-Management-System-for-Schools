import { filterCache } from "@/lib/nuqs/filter";
import { TypographyH1 } from "@/components/ui/typography";
import { Suspense } from "react";
import { PageLayout, PageLayoutContent, PageLayoutHeader } from "@/components/ui/page/page-layout";
import { pageGuard } from "@/lib/auth/page-guard";
import LoadingIndicator from "@/components/ui/loading-indicator";
import StreamNewBtn from "@/app/(protected)/setup/streams/_components/buttons/stream-new-btn";
import SearchInput from "@/components/ui/search-input";
import StreamTable from "@/app/(protected)/setup/streams/_components/stream-table";

export default async function Page({ searchParams }: PageProps<"/setup/streams">) {
  await pageGuard(["admin", "mod"]);
  await filterCache.parse(searchParams);
  return (
    <PageLayout className="p-5">
      <PageLayoutHeader className="space-y-6">
        <div className="flex w-full items-center justify-between gap-5">
          <TypographyH1>Streams</TypographyH1>
          <StreamNewBtn />
        </div>
        <SearchInput placeholder="Search streams..." />
      </PageLayoutHeader>
      <PageLayoutContent className="flex overflow-hidden py-5">
        <Suspense fallback={<LoadingIndicator />}>
          <StreamTable />
        </Suspense>
      </PageLayoutContent>
    </PageLayout>
  );
}
