import { Badge } from "@/components/shadcn/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/shadcn/collapsible";
import { IGradeWithClassesItem } from "@/features/grades";
import { ChevronRightIcon, WaypointsIcon } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/shadcn/tooltip";
import { IClassListItem } from "@/features/class";
import { IStreamListItem } from "@/features/streams";
import ClassSidebarBtn from "../buttons/class-sidebar-btn";
import ClassGradeEditBtn from "../buttons/class-grade-edit-btn";
import ClassAssignBatchBtn from "../buttons/class-assign-batch-btn";
import ClassNewBtn from "../buttons/class-new-btn";
import EmptyState from "@/components/ui/empty-state";

export default function ClassSidebarItem({
  open = false,
  grade,
  streams,
}: {
  open?: boolean;
  grade: IGradeWithClassesItem;
  streams: IStreamListItem[];
}) {
  const currentBatch = grade.batch;

  const classesWithStreams = new Map<string, Array<IClassListItem>>(streams.map((stream) => [stream.name, []]));

  grade.classes.forEach((classItem) => {
    if (classItem.stream) {
      const item = classesWithStreams.get(classItem.stream.name) ?? [];
      if (!item.some((cls) => cls.id === classItem.id)) {
        const newItem = [...item, classItem];
        classesWithStreams.set(classItem.stream.name, newItem);
      }
    } else {
      // This case cannot happen because all classes under a grade that uses useStreams = true has a stream
    }
  });

  const renderClassList: React.ReactNode[] = [];

  classesWithStreams.forEach((classList, streamName) => {
    renderClassList.push(
      <Collapsible key={streamName} defaultOpen={open}>
        <div className="flex items-center gap-1">
          <CollapsibleTrigger className="group flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm font-medium hover:bg-muted">
            <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground group-data-panel-open:rotate-90" />
            <div className="flex gap-1 truncate">
              <span className="truncate" title={streamName}>
                {streamName}
              </span>
            </div>
          </CollapsibleTrigger>
          <Tooltip>
            <TooltipTrigger delay={300}>
              <Badge variant="outline" className="ml-auto shrink-0 cursor-help">
                {classList.length}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>Class count in this stream</TooltipContent>
          </Tooltip>
        </div>

        <CollapsibleContent className="ml-2 py-1">
          <div className="space-y-0.5 border-l pl-0.5">
            {classList.map((item) => (
              <ClassSidebarBtn key={item.id} classItem={item} />
            ))}
          </div>
          <ClassNewBtn grade={grade} stream={streams.find((s) => s.name === streamName)} />
        </CollapsibleContent>
      </Collapsible>,
    );
  });

  return (
    <Collapsible defaultOpen={open} className="border-b">
      <div className="flex items-center gap-1 px-2 py-2">
        <CollapsibleTrigger className="group flex min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 py-1 text-left text-sm font-medium hover:bg-muted">
          <ChevronRightIcon className="size-4 shrink-0 text-muted-foreground group-data-panel-open:rotate-90" />
          <div className="flex gap-1 truncate">
            <span className="truncate" title={grade.name}>
              {grade.name}
            </span>
            {currentBatch && <Badge variant="outline">{currentBatch.name}</Badge>}
          </div>
        </CollapsibleTrigger>
        <div className="flex items-center">
          <Tooltip>
            <TooltipTrigger delay={300}>
              <Badge variant="outline" className="ml-auto shrink-0">
                {grade.classes.length}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>Class count</TooltipContent>
          </Tooltip>
          <ClassAssignBatchBtn grade={grade} />
          <ClassGradeEditBtn grade={grade} />
        </div>
      </div>
      <CollapsibleContent className="ml-2">
        <div className="space-y-0.5 px-2 pb-2">
          {grade.useStreams && streams.length > 0 && renderClassList}

          {grade.useStreams && streams.length === 0 && (
            <EmptyState
              noBorder
              icon={WaypointsIcon}
              title="No streams found"
              description="Please add streams first to view them here."
            />
          )}

          {!grade.useStreams && (
            <>
              {grade.classes.map((item) => (
                <ClassSidebarBtn key={item.id} classItem={item} />
              ))}
              <ClassNewBtn grade={grade} />
            </>
          )}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}
