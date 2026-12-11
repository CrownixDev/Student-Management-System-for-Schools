import Image from "next/image";
import Link from "next/link";
import type { Route } from "next";
import { safe } from "@orpc/client";
import { ArrowRightIcon, GraduationCapIcon, NotebookPenIcon, WrenchIcon } from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/shadcn/badge";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/shadcn/card";
import { APP_BRANDING } from "@/lib/branding";
import { rpcClient } from "@/lib/orpc/client";
import ErrorState from "@/components/ui/error-state";

export const dynamic = "force-dynamic";

interface LauncherCardItem {
  title: string;
  description: string;
  href: Route;
  icon: typeof GraduationCapIcon;
  iconContainerClassName: string;
  actionLabel: string;
  disabled?: boolean;
  disabledNote?: string;
}

export default async function HomePage() {
  const [profileRes, yearsRes] = await Promise.all([
    safe(rpcClient.user.getProfile()),
    safe(rpcClient.academicYear.getlist({ search: "" })),
  ]);

  if (yearsRes.error) {
    return (
      <ErrorState
        type="absolute"
        title={yearsRes.definedError ? yearsRes.error.message : "Error loading academic years"}
        description={`Failed to load academic years. Please try reloading the page.`}
      />
    );
  }

  const user = profileRes.data;
  const yearList = yearsRes.data;
  const activeYear = yearList.find((y) => y.isCurrent) ?? null;
  const targetYear = activeYear ?? yearList[0] ?? null;
  const yearId = targetYear?.id ?? "";
  const hasYears = yearList.length > 0;

  const canAccessSetup = user?.role === "admin" || user?.role === "mod";

  const cards: LauncherCardItem[] = [
    {
      title: "Students",
      description: "Browse grades and classes, inspect student profiles, and manage subject enrollments.",
      href: `/students?yearId=${yearId}` as Route,
      icon: GraduationCapIcon,
      iconContainerClassName: "bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/20 dark:text-emerald-400",
      actionLabel: "Open Students",
      disabled: !hasYears,
      disabledNote: "Requires an academic year",
    },
    {
      title: "Exams",
      description: "Enter term marks, review class and grade rankings, and export result sheets.",
      href: `/exams?yearId=${yearId}` as Route,
      icon: NotebookPenIcon,
      iconContainerClassName: "bg-muted",
      actionLabel: "Open Exams",
      disabled: !hasYears,
      disabledNote: "Requires an academic year",
    },
  ];

  if (canAccessSetup) {
    cards.push({
      title: "Setup",
      description: "Manage academic years, classes, subjects, teachers, user accounts, and system settings.",
      href: "/setup",
      icon: WrenchIcon,
      iconContainerClassName: "bg-muted",
      actionLabel: "Open Setup",
    });
  }

  return (
    <main className="relative h-full w-full overflow-y-auto bg-black">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 top-(--app-navbar-height,0px) overflow-hidden"
      >
        <Image
          src={APP_BRANDING.backgroundImagePath}
          alt=""
          fill
          priority
          className="scale-105 object-cover blur-xs brightness-50"
        />
        <div className="absolute inset-0 bg-linear-to-b from-black/55 via-black/45 to-black/75" />
      </div>

      <div className="relative z-10 mx-auto flex min-h-full w-full max-w-5xl flex-col justify-between gap-8 px-8 pt-10 pb-6">
        <div className="my-auto flex flex-col gap-8">
          <header className="flex flex-col items-center gap-4 text-center">
            <div className="flex size-20 items-center justify-center p-1">
              <Image
                src={APP_BRANDING.logoPath}
                alt={APP_BRANDING.schoolName}
                width={96}
                height={96}
                className="size-full object-contain"
                priority
              />
            </div>

            <div className="space-y-2">
              <h1 className="font-heading text-4xl font-semibold tracking-tight text-white drop-shadow-sm">
                {APP_BRANDING.schoolName}
              </h1>
              <p className="mx-auto max-w-2xl text-base text-white/80">{APP_BRANDING.welcomeSubtitle}</p>
            </div>
          </header>

          <section aria-label="Main workspaces">
            <div className={cn("grid gap-5", canAccessSetup ? "grid-cols-3" : "mx-auto max-w-3xl grid-cols-2")}>
              {cards.map((item) => {
                const Icon = item.icon;

                const cardInner = (
                  <Card
                    className={cn(
                      "h-full justify-between bg-card/90 shadow-xl ring-2 ring-white/15 backdrop-blur-md transition-all",
                      item.disabled ? "opacity-65" : "group-hover:-translate-y-1 group-hover:bg-card",
                    )}
                  >
                    <CardHeader className="gap-3 px-6 pt-2">
                      <div className="flex items-center justify-between gap-3">
                        <div
                          className={cn(
                            "flex size-12 items-center justify-center rounded-xl",
                            item.iconContainerClassName,
                          )}
                        >
                          <Icon className="size-6" aria-hidden="true" />
                        </div>
                        {item.disabled && item.disabledNote && <Badge variant="warning">{item.disabledNote}</Badge>}
                      </div>
                      <div className="space-y-1.5">
                        <CardTitle className="text-xl font-semibold">{item.title}</CardTitle>
                        <CardDescription className="text-sm leading-relaxed">{item.description}</CardDescription>
                      </div>
                    </CardHeader>

                    <CardFooter className="justify-between px-6 py-3.5 text-sm font-medium">
                      <span>{item.actionLabel}</span>
                      <ArrowRightIcon
                        className={cn(
                          "size-4 text-muted-foreground transition-transform",
                          !item.disabled && "group-hover:translate-x-0.5 group-hover:text-foreground",
                        )}
                        aria-hidden="true"
                      />
                    </CardFooter>
                  </Card>
                );

                if (item.disabled) {
                  return (
                    <div key={item.title} aria-disabled="true" className="cursor-not-allowed">
                      {cardInner}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                  >
                    {cardInner}
                  </Link>
                );
              })}
            </div>
          </section>
        </div>

        <footer className="flex items-center justify-between px-1 pt-2 text-xs text-white/75">
          <span>Need help? Contact support ({APP_BRANDING.supportNumber}).</span>
          <span className="font-medium tracking-wide">{APP_BRANDING.footerText}</span>
        </footer>
      </div>
    </main>
  );
}
