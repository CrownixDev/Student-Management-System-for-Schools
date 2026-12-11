"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shadcn/select";
import { useQueryStates } from "nuqs";
import { Loader2Icon, XIcon } from "lucide-react";
import { rpcTanStack } from "@/lib/orpc/client";
import { idParsers } from "@/lib/nuqs/id";
import { useQuery } from "@tanstack/react-query";
import ErrorState from "@/components/ui/error-state";

export default function StreamSelector({ resetHierarchy = false }: { resetHierarchy?: boolean } = {}) {
  const [{ streamId }, setParsers] = useQueryStates(idParsers);
  const { data: streamOptions, isPending, isError } = useQuery(rpcTanStack.stream.getAsOptions.queryOptions());

  if (isPending) {
    return (
      <Select value="">
        <SelectTrigger className="cursor-not-allowed w-full" icon={{ icon: Loader2Icon, className: "animate-spin" }}>
          <SelectValue className="shimmer" placeholder="Loading streams..." />
        </SelectTrigger>
      </Select>
    );
  }

  if (isError) {
    return (
      <div className="absolute top-0 left-0 w-screen h-screen z-100">
        <ErrorState
          type="absolute"
          title="Error Occured"
          description="An error occured while fetching the streams. Please try reloading the page."
        />
      </div>
    );
  }

  if (streamOptions.length === 0) {
    return (
      <Select value="">
        <SelectTrigger className="cursor-not-allowed w-full" icon={{ icon: XIcon }}>
          <SelectValue placeholder="No Streams added yet..." />
        </SelectTrigger>
      </Select>
    );
  }

  return (
    <Select
      items={streamOptions}
      value={streamId}
      onValueChange={(val) =>
        setParsers(resetHierarchy ? { streamId: val, classId: null, studentId: null } : { streamId: val })
      }
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select a Stream" />
      </SelectTrigger>
      <SelectContent>
        {streamOptions.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
