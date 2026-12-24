import { useState } from "react";
import { Menu, Moon, Sun } from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useTheme } from "./theme-provider";
import { Button } from "./ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./ui/sheet";
import { cn } from "@/lib/utils";
import { BrandMark } from "./brand-mark";

const NAV = [
  { label: "시장 흐름", to: "/" },
  { label: "종목 스캐너", to: "/scanner" },
  { label: "내부자 거래", to: "/insider" },
  { label: "IPO 락업", to: "/ipo-lockup" },
  { label: "매매 복기", to: "/replay" },
] as const;

export function SiteHeader() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const isActive = (to: string) =>
    to === "/"
      ? pathname === "/" || pathname.startsWith("/today")
      : pathname.startsWith(to);

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center gap-2 px-3 sm:gap-3 sm:px-4 lg:px-6">
        <Link
          to="/"
          aria-label="BVT Money Flow 홈"
          className="flex shrink-0 items-center"
        >
          <BrandMark className="h-10 w-32 sm:h-12 sm:w-44 dark:brightness-0 dark:invert" />
        </Link>

        <nav
          aria-label="주요 메뉴"
          className="ml-3 hidden min-w-0 items-center gap-0.5 lg:flex"
        >
          {NAV.map((n) => {
            const active = isActive(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                )}
              >
                {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggle}
            aria-label={
              theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환"
            }
            aria-pressed={theme === "dark"}
            className="hidden h-10 w-10 p-0 lg:inline-flex xl:w-auto xl:px-3"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
            <span className="hidden text-xs xl:inline">
              {theme === "dark" ? "라이트" : "다크"}
            </span>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 gap-1 px-2 lg:hidden"
                aria-label="메뉴 열기"
              >
                <Menu className="h-5 w-5" />
                <span className="text-xs font-semibold">메뉴</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm">
              <SheetHeader>
                <SheetTitle>메뉴</SheetTitle>
              </SheetHeader>
              <nav
                aria-label="모바일 메뉴"
                className="mt-5 flex flex-col gap-1"
              >
                {NAV.map((n) => {
                  const active = isActive(n.to);
                  return (
                    <Link
                      key={n.to}
                      to={n.to}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "min-h-11 rounded-md border-l-2 border-transparent px-3 py-3 text-sm font-medium",
                        active
                          ? "border-brand bg-secondary text-foreground"
                          : "text-muted-foreground hover:bg-secondary/60",
                      )}
                    >
                      {n.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="mt-6 border-t border-border pt-4">
                <Button
                  variant="outline"
                  onClick={toggle}
                  className="w-full justify-start gap-2"
                >
                  {theme === "dark" ? (
                    <Sun className="h-4 w-4" />
                  ) : (
                    <Moon className="h-4 w-4" />
                  )}
                  {theme === "dark" ? "라이트 모드" : "다크 모드"}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
