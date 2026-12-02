import { Stream } from "@/generated/prisma/client";
import { StreamGetPayload, StreamSelect } from "@/generated/prisma/models";

export const streamSelect = {
  id: true,
  name: true,
} satisfies StreamSelect;

export type IStreamListItem = StreamGetPayload<{
  select: typeof streamSelect;
}>;

export type IStreamOption = { value: Stream["id"]; label: Stream["name"] };
