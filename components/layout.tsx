"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Compass,
  FileText,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Mic,
  Search,
  User as UserIcon,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Toaster } from "react-hot-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { SiteFooter } from "@/components/site-footer";
import { Skeleton } from "@/components/ui/skeleton";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAppUser } from "@/lib/user-context";

type NavItem = {
  title: string;
  href?: string;
  icon: LucideIcon;
  items?: { title: string; href: string; icon: LucideIcon }[];
};

const navigation: NavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  {
    title: "Résumé",
    icon: FileText,
    items: [
      { title: "Résumé Builder", href: "/resume-builder", icon: FileText },
      { title: "Résumé Analyzer", href: "/resume-analyzer", icon: Search },
      { title: "Preview", href: "/resume-preview", icon: FileText },
    ],
  },
  {
    title: "Interview",
    icon: Mic,
    items: [
      { title: "Practice", href: "/interview-prep", icon: Mic },
      { title: "History", href: "/interview-history", icon: Map },
    ],
  },
  {
    title: "Explore",
    icon: Compass,
    items: [
      { title: "Jobs", href: "/job-explorer", icon: Search },
      { title: "Career Roadmap", href: "/career-explorer", icon: Map },
      { title: "LinkedIn", href: "/linkedin-optimizer", icon: Compass },
    ],
  },
];

function NavDropdown({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          className={`inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
            active
              ? "bg-secondary text-foreground"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
          }`}
        >
          {item.title}
          <ChevronDown className="size-3.5" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        {item.items?.map((sub) => (
          <DropdownMenuItem key={sub.href} asChild>
            <Link href={sub.href} className="cursor-pointer">
              <sub.icon className="mr-2 size-4 text-muted-foreground" />
              {sub.title}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, logout } = useAppUser();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const groupActive = (item: NavItem) =>
    item.href ? isActive(item.href) : (item.items ?? []).some((sub) => isActive(sub.href));

  const handleLogout = () => {
    logout();
    router.push("/dashboard");
  };

  const displayName = profile?.full_name || user?.firstName || "Your account";
  const avatarUrl = profile?.profile_picture_url;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="border-b border-border">
          <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6">
            <Skeleton className="size-8 rounded-md" />
            <Skeleton className="hidden h-4 w-28 sm:block" />
            <div className="ml-auto flex items-center gap-2">
              <Skeleton className="size-10 rounded-md" />
              <Skeleton className="h-8 w-20 rounded-md" />
            </div>
          </div>
        </div>
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
          <Skeleton className="h-9 w-72 max-w-full" />
          <Skeleton className="mt-3 h-4 w-96 max-w-full" />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-28 rounded-lg" />
            <Skeleton className="h-28 rounded-lg" />
            <Skeleton className="h-28 rounded-lg" />
          </div>
          <Skeleton className="mt-6 h-64 rounded-lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-4 px-4 pb-0 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] sm:px-6">
          <Link
            href="/dashboard"
            className="flex min-h-11 shrink-0 items-center gap-2 text-[17px] font-semibold tracking-[-0.01em]"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-primary">
              <Compass className="size-4 text-primary-foreground" />
            </span>
            <span className="text-foreground">
              Career<span className="text-primary">Saarthi</span>
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="ml-2 hidden items-center gap-1 min-[980px]:flex"
          >
            {navigation.map((item) =>
              item.items ? (
                <NavDropdown key={item.title} item={item} active={groupActive(item)} />
              ) : (
                <Link
                  key={item.title}
                  href={item.href ?? "/"}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    groupActive(item)
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  {item.title}
                </Link>
              ),
            )}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle className="size-11 sm:size-9" />

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    aria-label="Account menu"
                    className="ml-1 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    <Avatar className="size-8">
                      {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
                      <AvatarFallback className="bg-secondary text-xs font-semibold text-foreground">
                        {displayName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="font-normal">
                    <span className="block truncate text-sm font-medium text-foreground">
                      {displayName}
                    </span>
                    {user.email ? (
                      <span className="block truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    ) : null}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="cursor-pointer">
                      <UserIcon className="mr-2 size-4" /> Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/interview-history" className="cursor-pointer">
                      <Mic className="mr-2 size-4" /> Interview history
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={handleLogout} className="cursor-pointer">
                    <LogOut className="mr-2 size-4" /> Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button asChild variant="outline" size="sm" className="ml-1 hidden sm:inline-flex">
                <Link href="/signin">Sign in</Link>
              </Button>
            )}

            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="ml-1 size-11 min-[980px]:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="size-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full max-w-sm overflow-y-auto p-0">
                <SheetHeader className="border-b border-border px-5 py-4 text-left">
                  <SheetTitle className="text-base">Menu</SheetTitle>
                  <SheetDescription className="text-sm text-muted-foreground">
                    Where do you want to go?
                  </SheetDescription>
                </SheetHeader>

                <nav className="px-3 py-4" aria-label="Mobile">
                  {navigation.map((item) => (
                    <div key={item.title} className="py-1">
                      {item.items ? (
                        <>
                          <p className="rule-label px-3 py-2">{item.title}</p>
                          {item.items.map((sub) => (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              onClick={() => setIsMenuOpen(false)}
                              className={`flex min-h-11 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium ${
                                isActive(sub.href)
                                  ? "bg-secondary text-foreground"
                                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                              }`}
                            >
                              <sub.icon className="size-4" />
                              {sub.title}
                            </Link>
                          ))}
                        </>
                      ) : (
                        <Link
                          href={item.href ?? "/"}
                          onClick={() => setIsMenuOpen(false)}
                          className={`flex min-h-11 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium ${
                            groupActive(item)
                              ? "bg-secondary text-foreground"
                              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                          }`}
                        >
                          <item.icon className="size-4" />
                          {item.title}
                        </Link>
                      )}
                    </div>
                  ))}
                </nav>

                <div className="border-t border-border px-5 py-4">
                  {user ? (
                    <div className="space-y-3">
                      <p className="text-sm font-medium text-foreground">{displayName}</p>
                      <div className="flex flex-col gap-2">
                        <Button asChild variant="outline" onClick={() => setIsMenuOpen(false)}>
                          <Link href="/profile">Profile</Link>
                        </Button>
                        <Button variant="ghost" onClick={handleLogout}>
                          Sign out
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button asChild className="w-full" onClick={() => setIsMenuOpen(false)}>
                      <Link href="/signin">Sign in</Link>
                    </Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>
      <SiteFooter />

      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "var(--card)",
            color: "var(--card-foreground)",
            border: "1px solid var(--border)",
          },
        }}
      />
    </div>
  );
}
