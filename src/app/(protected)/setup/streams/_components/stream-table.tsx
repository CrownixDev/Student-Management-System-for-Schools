import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/shadcn/table";
import { filterCache } from "@/lib/nuqs/filter";
import { LightbulbIcon, WaypointsIcon } from "lucide-react";
import { Alert, AlertTitle } from "@/components/shadcn/alert";
import { rpcClient } from "@/lib/orpc/client";
import { safe } from "@orpc/client";
import ErrorState from "@/components/ui/error-state";
import EmptyState from "@/components/ui/empty-state";
import StreamEditBtn from "./buttons/stream-edit-btn";

export default async function StreamTable() {
  const search = filterCache.get("search");
  const { data: streams, error, definedError } = await safe(rpcClient.stream.getList({ search }));

  if (error) {
    return (
      <ErrorState
        type="absolute"
        title={definedError ? error.message : "Error loading streams list"}
        description="Failed to load stream list. Please try reloading the page."
      />
    );
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      {streams.length === 0 && !search && (
        <Alert className="w-full mx-auto border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-50">
          <LightbulbIcon />
          <AlertTitle>You don&apos;t need to add a stream if you&apos;re only using one stream.</AlertTitle>
        </Alert>
      )}
      <div className="flex-1 border rounded-lg overflow-auto">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow>
              <TableHead className="font-semibold text-foreground">Stream Name</TableHead>
              <TableHead className="text-right font-semibold text-foreground">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {streams.map((stream) => (
              <TableRow key={stream.id}>
                <TableCell className="font-medium">{stream.name}</TableCell>
                <TableCell className="text-right">
                  <StreamEditBtn stream={stream} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {streams.length === 0 && (
          <div className="py-12">
            <EmptyState
              icon={WaypointsIcon}
              title={search ? "No matching stream" : "No streams found"}
              description={
                search
                  ? `No streams match "${search}". Try a different name.`
                  : "Get started by adding the first stream (e.g. Technology, Maths)."
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
