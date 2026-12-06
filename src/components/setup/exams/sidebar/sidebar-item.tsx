"use client";

import {
  SidebarListItem,
  SidebarListItemContent,
  SidebarListItemTitle,
} from "@/components/ui/sidebar/sidebar-list-item";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/shadcn/collapsible";
import { IGradeListItem } from "@/features/grades";
import { idParsers } from "@/lib/nuqs/id";
import { rpcTanStack } from "@/lib/orpc/client";
import { useQuery } from "@tanstack/react-query";
import { ChevronDownIcon, ChevronLeftIcon, WaypointsIcon } from "lucide-react";
import { useQueryStates } from "nuqs";
import { useState } from "react";
import EmptyState from "@/components/ui/empty-state";
import ErrorState from "@/components/ui/error-state";

export default function GradeSidebarItem({ grade }: { grade: IGradeListItem }) {
  const [{ gradeId: selectedGradeId, streamId: selectedStreamId }, setParsers] = useQueryStates(idParsers);
  const isSelected = selectedGradeId === grade.id;
  const [isOpen, setIsOpen] = useState(false);

  const streamsQuery = useQuery(
    rpcTanStack.stream.getList.queryOptions({
      input: { search: null },
      enabled: isOpen,
    }),
  );

  const dataLoading = streamsQuery.isPending;
  const dataError = !dataLoading && streamsQuery.isError;
  const dataEmpty = !dataLoading && !dataError && streamsQuery.data && streamsQuery.data.length === 0;

  if (!grade.useStreams) {
    return (
      <SidebarListItem isActive={isSelected} onClick={() => setParsers({ gradeId: grade.id, streamId: null })}>
        <SidebarListItemContent>
          <SidebarListItemTitle>
            <div className="flex w-full justify-between">{grade.name}</div>
          </SidebarListItemTitle>
        </SidebarListItemContent>
      </SidebarListItem>
    );
  }

  return (
    <Collapsible>
      <CollapsibleTrigger
        render={
          <SidebarListItem onClick={() => setIsOpen((prev) => !prev)}>
            <SidebarListItemContent>
              <SidebarListItemTitle>
                <div className="flex w-full justify-between">
                  {grade.name}
                  {grade.useStreams ? isOpen ? <ChevronDownIcon size={18} /> : <ChevronLeftIcon size={18} /> : null}
                </div>
              </SidebarListItemTitle>
            </SidebarListItemContent>
          </SidebarListItem>
        }
      />
      <CollapsibleContent className="mt-1 ml-2">
        <div className="border-l pl-1 space-y-0.5">
          {dataLoading && <p>Loading...</p>}

          {dataEmpty && (
            <EmptyState
              noBorder
              icon={WaypointsIcon}
              title="No streams found"
              description="Please add streams first to view them here."
            />
          )}

          {dataError && (
            <ErrorState
              noBorder
              type="normal"
              title="Error occured"
              description="An error occured while loading streams. Please try again later."
            />
          )}

          {(streamsQuery.data ?? []).map((stream) => (
            <SidebarListItem
              key={stream.id}
              isActive={isSelected && selectedStreamId === stream.id}
              onClick={() => {
                setParsers({ gradeId: grade.id, streamId: stream.id });
              }}
              className="border-none py-2 px-2"
            >
              <SidebarListItemContent>
                <SidebarListItemTitle>{stream.name}</SidebarListItemTitle>
              </SidebarListItemContent>
            </SidebarListItem>
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
