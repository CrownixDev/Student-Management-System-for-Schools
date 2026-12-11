import { TypographyH1 } from "@/components/ui/typography";
import { Suspense } from "react";
import { userFilterCache } from "@/features/user/user.cache";
import { filterCache } from "@/lib/nuqs/filter";
import { PageLayout, PageLayoutHeader } from "@/components/ui/page/page-layout";
import LoadingIndicator from "@/components/ui/loading-indicator";
import { pageGuard } from "@/lib/auth/page-guard";
import SearchInput from "@/components/ui/search-input";
import UserFilterBtn from "./_components/buttons/user-filter-btn";
import UserContent from "./_components/user-content";

export default async function UsersPage({ searchParams }: PageProps<"/setup/users">) {
  await pageGuard(["admin"]);
  await userFilterCache.parse(searchParams);
  await filterCache.parse(searchParams);

  return (
    <PageLayout className="p-5">
      <PageLayoutHeader className="space-y-6">
        <div className="flex w-full items-center justify-between gap-3">
          <TypographyH1>Users</TypographyH1>
        </div>
        <div className="flex w-full items-center gap-3">
          <SearchInput placeholder="Search users or teachers..." />
          <UserFilterBtn />
        </div>
      </PageLayoutHeader>
      <Suspense fallback={<LoadingIndicator />}>
        <UserContent />
      </Suspense>
    </PageLayout>
  );
}
