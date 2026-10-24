import { Link, useLocation } from "@tanstack/react-router";
import { HeartPulse, Home, Search, Stethoscope, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/dashboard", label: "Home", icon: Home, exact: true },
  { to: "/find-care", label: "Find care", icon: Search },
  { to: "/assessment", label: "Assess", icon: Stethoscope },
  { to: "/my-health", label: "My health", icon: HeartPulse },
  { to: "/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  const pathname = useLocation({ select: (s) => s.pathname });
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto flex max-w-lg items-stretch justify-around px-2">
        {items.map((item) => {
          const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
          const Icon = item.icon;
          return (
            <li key={item.to} className="flex-1">
              <Link
                to={item.to}
                activeProps={{ className: "" }}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold transition-colors",
                  active ? "text-primary" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full transition-colors",
                    item.to === "/assessment"
                      ? active
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-primary"
                      : active
                        ? "bg-secondary"
                        : "",
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
