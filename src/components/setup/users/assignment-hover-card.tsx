"use client";

import { Button } from "@/components/shadcn/button";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/shadcn/hover-card";
import { IUser } from "@/features/user";

export default function AssignmentHoverCard({ user }: { user: IUser }) {
  const classCount = user.classes.length;
  const countLabel = `${classCount} ${classCount === 1 ? "class" : "classes"}`;

  if (classCount === 0) {
    return <span className="text-sm text-muted-foreground">No assignments</span>;
  }

  return (
    <HoverCard>
      <HoverCardTrigger
        delay={100}
        closeDelay={200}
        render={
          <Button variant="link" size="sm" className="h-auto max-w-full px-1 py-0.5 text-left">
            {countLabel}
          </Button>
        }
      />
      <HoverCardContent align="start" className="max-h-72 overflow-y-auto">
        {user.classes && (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Classes</p>
            <ul className="list-inside list-disc space-y-1">
              {user.classes.map((item) => (
                <li key={item.year + item.grade + item.name}>
                  {item.year} -&gt; {item.grade} -&gt; {item.name}
                </li>
              ))}
            </ul>
          </div>
        )}
      </HoverCardContent>
    </HoverCard>
  );
}
