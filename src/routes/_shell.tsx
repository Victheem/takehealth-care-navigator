import { useState, type ReactNode } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Bell, Globe, LogIn, WifiOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { BottomNav } from "@/components/th/nav";
import { Logo } from "@/components/th/brand";
import { useOnline } from "@/lib/hooks";
import { store, useStore } from "@/lib/store";

export const Route = createFileRoute("/_shell")({
  component: ShellLayout,
});

function NotificationsSheet() {
  const { notifications } = useStore();
  const [open, setOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          aria-label={`Notifications${unread ? ` (${unread} unread)` : ""}`}
          className="relative flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary"
        >
          <Bell className="h-5 w-5" />
          {unread ? (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
              {unread}
            </span>
          ) : null}
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[340px]">
        <SheetHeader>
          <SheetTitle>Notifications</SheetTitle>
        </SheetHeader>
        <ul className="space-y-3">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={
                n.read
                  ? "rounded-xl border bg-card p-3"
                  : "rounded-xl border border-leaf/50 bg-leaf-soft/50 p-3"
              }
            >
              <p className="text-sm font-semibold text-foreground">{n.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{n.time}</p>
            </li>
          ))}
        </ul>
        <Button
          variant="outline"
          className="mt-4 w-full"
          onClick={() => {
            store.markNotificationsRead();
            setOpen(false);
          }}
        >
          Mark all as read
        </Button>
      </SheetContent>
    </Sheet>
  );
}

function ShellLayout({ children }: { children: ReactNode }) {
  const { session } = useStore();
  const online = useOnline();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <Link to="/dashboard" aria-label="TakeHealth home">
            <Logo className="h-8 w-auto" />
          </Link>
          <div className="flex items-center gap-2">
            {!online ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground">
                <WifiOff className="h-3.5 w-3.5" /> Offline — changes will sync
              </span>
            ) : null}
            {session ? null : (
              <Button
                size="sm"
                variant="secondary"
                className="h-8 rounded-full"
                onClick={() => navigate({ to: "/sign-in" })}
              >
                <LogIn className="h-3.5 w-3.5" /> Sign in
              </Button>
            )}
            <NotificationsSheet />
          </div>
        </div>
      </header>

      {session ? null : (
        <div className="mx-auto max-w-lg px-4 pt-3">
          <div className="flex items-center gap-2 rounded-xl border border-leaf/40 bg-leaf-soft/60 px-3 py-2 text-xs font-medium text-accent-foreground">
            <Globe className="h-4 w-4 shrink-0" />
            You're browsing as a guest. Your data is demo data, stored only on this device.
            <button
              className="ml-auto font-semibold underline underline-offset-2"
              onClick={() => navigate({ to: "/sign-up" })}
            >
              Create account
            </button>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-lg px-4 pt-4 pb-28">{children}</main>
      <BottomNav />
    </div>
  );
}
