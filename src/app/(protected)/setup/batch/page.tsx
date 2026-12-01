import { Suspense } from "react";
import { TypographyH1 } from "@/components/ui/typography";
import { Tabs, TabsContent, TabsList } from "@/components/shadcn/tabs";
import { batchTypeOptions } from "@/features/batch/batch.enums";
import { batchTabCache } from "@/features/batch/batch.cache";
import { filterCache } from "@/lib/nuqs/filter";
import { PageLayout, PageLayoutContent, PageLayoutHeader } from "@/components/ui/page/page-layout";
import { pageGuard } from "@/lib/auth/page-guard";
import LoadingIndicator from "@/components/ui/loading-indicator";
import SearchInput from "@/components/ui/search-input";
import BatchAddNewBtn from "@/components/setup/batch/batch-new-btn";
import BatchTableTabBtn from "@/components/setup/batch/batch-table-tab-btn";
import BatchTable from "@/components/setup/batch/batch-table";

export default async function page({ searchParams }: PageProps<"/setup/batch">) {
  await pageGuard(["admin", "mod"]);
  await filterCache.parse(searchParams);
  const { tab } = await batchTabCache.parse(searchParams);

  return (
    <PageLayout className="p-5">
      <PageLayoutHeader className="space-y-5">
        <div className="flex w-full items-center justify-between gap-5">
          <TypographyH1>Batches</TypographyH1>
          <BatchAddNewBtn />
        </div>
        <SearchInput placeholder="Search batches..." />
      </PageLayoutHeader>
      <PageLayoutContent className="py-5">
        <Tabs value={tab}>
          <TabsList>
            {batchTypeOptions.map((opt) => (
              <BatchTableTabBtn key={opt.value} value={opt.value}>
                {opt.label}
              </BatchTableTabBtn>
            ))}
          </TabsList>
          {batchTypeOptions.map((opt) => (
            <TabsContent key={opt.value} value={opt.value}>
              {tab === opt.value && (
                <Suspense fallback={<LoadingIndicator />}>
                  <BatchTable type={opt.value} />
                </Suspense>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </PageLayoutContent>
    </PageLayout>
  );
}
