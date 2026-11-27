import { pageGuard } from "@/lib/auth/page-guard";

export default async function page() {
  await pageGuard(["admin"]);

  return (
    <div className="flex flex-col w-full h-full justify-center items-center gap-2">
      <p className="text-5xl">🫠</p>
      <p>Very Complecated Settings page here!</p>
    </div>
  );
}
