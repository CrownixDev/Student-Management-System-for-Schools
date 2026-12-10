"use client";

import { ReactNode, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  GraduationCapIcon,
  HeartIcon,
  HomeIcon,
  LogOutIcon,
  MinusIcon,
  MonitorIcon,
  MoonIcon,
  NotebookPenIcon,
  RotateCwIcon,
  SquareIcon,
  SunIcon,
  UserIcon,
  UsersIcon,
  WrenchIcon,
  XIcon,
} from "lucide-react";
import type { Route } from "next";
import { cn } from "cn";
import { Button, buttonVariants } from "@/components/shadcn/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { Separator } from "@/components/shadcn/separator";
import { APP_BRANDING } from "@/lib/branding";
import { rpcTanStack } from "@/lib/orpc/client";
import type { IUserProfile } from "@/features/user/user.types";
import type { IAcademicYear } from "@/features/academic-years";
import { useTheme } from "next-themes";
import { Avatar, AvatarFallback } from "../shadcn/avatar";
import TooltipButton from "./tooltip-button";

interface AppNavbarProps {
  user: IUserProfile;
  defaultYearId: string;
  activeYear: IAcademicYear | null;
}

const isElectron = false;

function ElectronWindowControls() {
  return (
    <div
      className="ml-1 flex h-full items-center border-l border-border pl-1 [-webkit-app-region:no-drag]"
      aria-label="Window controls"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Minimize window"
        className="h-14 w-11 rounded-none text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <MinusIcon className="size-4" aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Maximize window"
        className="h-14 w-11 rounded-none text-muted-foreground hover:bg-muted hover:text-foreground"
      >
        <SquareIcon className="size-3.5" aria-hidden="true" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Close window"
        className="h-14 w-11 rounded-none text-muted-foreground hover:bg-red-500! hover:text-white"
      >
        <XIcon className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}

function NavbarTabs({ user, defaultYearId }: { user: IUserProfile; defaultYearId: string }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const effectiveYearId = searchParams.get("yearId") || defaultYearId;
  const hasYear = Boolean(effectiveYearId);
  const canAccessSetup = user.role === "admin" || user.role === "mod";

  const navItems: {
    label: string;
    href: Route;
    icon: typeof HomeIcon;
    isActive: boolean;
    disabled?: boolean;
  }[] = [
    {
      label: "Students",
      href: (hasYear ? `/grades?yearId=${effectiveYearId}` : "/grades") as Route,
      icon: GraduationCapIcon,
      isActive: pathname.startsWith("/grades"),
      disabled: !hasYear,
    },
    {
      label: "Exams",
      href: (hasYear ? `/exams?yearId=${effectiveYearId}` : "/exams") as Route,
      icon: NotebookPenIcon,
      isActive: pathname.startsWith("/exams"),
      disabled: !hasYear,
    },
  ];

  if (user.assignedClasses.length === 1) {
    const classItem = user.assignedClasses[0];
    const gradeId = classItem.grade.id;
    const classId = classItem.id;
    const streamId = classItem.streamId;

    navItems.push({
      label: "My Class",
      icon: pathname === `/grades/${gradeId}/classes/${classId}` ? HeartIcon : UsersIcon,
      href: `/grades/${gradeId}/classes/${classId}?yearId=${effectiveYearId}${streamId ? "&streamId=" + streamId : ""}` as Route,
      isActive: false,
    });
  }

  if (canAccessSetup) {
    navItems.push({
      label: "Setup",
      href: "/setup",
      icon: WrenchIcon,
      isActive: pathname.startsWith("/setup"),
    });
  }

  if (isElectron && user.role === "admin") {
    navItems.splice(0, 0, {
      label: "Home",
      href: "/",
      icon: HomeIcon,
      isActive: pathname === "/",
    });
  }

  return (
    <nav aria-label="Primary navigation" className="flex items-center gap-1.5">
      {navItems.map((item) => {
        const Icon = item.icon;

        if (item.disabled) {
          return (
            <Button
              key={item.label}
              variant="ghost"
              size="lg"
              disabled
              className="h-9 gap-2 px-3.5 text-sm font-medium"
              title="Create an academic year in Setup first"
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{item.label}</span>
            </Button>
          );
        }

        return (
          <Link
            key={item.label}
            href={item.href}
            aria-current={item.isActive ? "page" : undefined}
            className={cn(
              buttonVariants({
                variant: item.isActive ? "secondary" : "ghost",
                size: "lg",
              }),
              "h-9 gap-2 px-3.5 text-sm",
              item.isActive
                ? "font-semibold ring-1 ring-border shadow-2xs"
                : "font-medium text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function AppNavbar({ user, defaultYearId }: AppNavbarProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();

  const logoutMutation = useMutation(
    rpcTanStack.auth.logout.mutationOptions({
      onSuccess: () => {
        toast.success("Signed out successfully");
        router.push("/login");
        router.refresh();
      },
      onError: () => {
        toast.error("Failed to sign out. Please try again.");
      },
    }),
  );

  const siteLogo: ReactNode = (
    <button className="cursor-pointer flex items-center gap-2.5 rounded-lg px-1.5 py-1 transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg p-1">
        <Image
          src={APP_BRANDING.logoPath}
          alt={APP_BRANDING.schoolName}
          width={32}
          height={32}
          className="size-full object-contain"
          priority
        />
      </div>
      <span className="truncate font-heading text-sm font-semibold tracking-tight text-foreground">
        {APP_BRANDING.shortName}
      </span>
    </button>
  );

  return (
    <header
      className={cn(
        "z-30 flex h-14 w-full shrink-0 select-none items-center justify-between gap-4 border-b border-border bg-background/95 pl-5 backdrop-blur-xs [-webkit-app-region:drag]",
        isElectron ? "pr-0" : "pr-5",
      )}
    >
      <div className="flex min-w-0 items-center gap-3 [-webkit-app-region:no-drag]">
        {isElectron && user.role === "admin" ? (
          <DropdownMenu>
            <DropdownMenuTrigger render={siteLogo} />
            <DropdownMenuContent className="w-fit">
              <DropdownMenuItem>Open server manager</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">Exit</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link href="/">{siteLogo}</Link>
        )}

        <Separator orientation="vertical" className="mx-1" />

        {isElectron && (
          <div className="flex">
            <TooltipButton tooltip="Reload current page" size="icon-lg" variant="ghost">
              <RotateCwIcon />
            </TooltipButton>
            <TooltipButton tooltip="Go back" size="icon-lg" variant="ghost">
              <ArrowLeftIcon />
            </TooltipButton>
            <TooltipButton tooltip="Go forward" size="icon-lg" variant="ghost">
              <ArrowRightIcon />
            </TooltipButton>
            <Separator orientation="vertical" className="mx-1" />
          </div>
        )}

        <Suspense fallback={<div className="h-9 w-72" />}>
          <NavbarTabs user={user} defaultYearId={defaultYearId} />
        </Suspense>
      </div>

      <div className="flex h-full shrink-0 items-center gap-2.5 [-webkit-app-region:no-drag]">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button size="icon-lg" variant="ghost" aria-label="Open user account menu" />}>
            <Avatar>
              <AvatarFallback>
                <UserIcon />
              </AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" sideOffset={6}>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="flex flex-col gap-1 px-2 py-2 font-normal">
                <span className="truncate text-sm font-semibold text-foreground">
                  {user.teacher?.fullName?.trim() || user.username}
                </span>
                <span className="truncate text-xs text-muted-foreground">@{user.username}</span>
                {user.teacher?.phone && (
                  <span className="truncate text-xs text-muted-foreground">{user.teacher.phone}</span>
                )}
              </DropdownMenuLabel>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuGroup>
              <DropdownMenuItem disabled>
                <UserIcon /> Profile
              </DropdownMenuItem>

              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  {theme === "light" ? <SunIcon /> : theme === "dark" ? <MoonIcon /> : <MonitorIcon />}
                  Theme
                </DropdownMenuSubTrigger>
                <DropdownMenuPortal>
                  <DropdownMenuSubContent>
                    <DropdownMenuItem onClick={() => setTheme("light")}>
                      <span className="w-full">Light</span>
                      {theme === "light" && <CheckIcon />}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("dark")}>
                      <span className="w-full">Dark</span>
                      {theme === "dark" && <CheckIcon />}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setTheme("system")}>
                      <span className="w-full">System</span>
                      {theme === "system" && <CheckIcon />}
                    </DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuPortal>
              </DropdownMenuSub>
            </DropdownMenuGroup>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              variant="destructive"
              disabled={logoutMutation.isPending}
              onClick={() => logoutMutation.mutate(undefined)}
            >
              <LogOutIcon />
              <span>{logoutMutation.isPending ? "Signing out..." : "Sign out"}</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {isElectron && <ElectronWindowControls />}
      </div>
    </header>
  );
}
