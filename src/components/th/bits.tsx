import { type ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { AppointmentStatus, MatchLabel } from "@/data/types";

/** Small caption shown on every screen so demo data is never mistaken for real. */
export function DemoTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-leaf/40 bg-leaf-soft px-2 py-0.5 text-[10px] font-semibold tracking-wide text-accent-foreground uppercase",
        className,
      )}
    >
      Demo data
    </span>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function SectionCard({
  title,
  action,
  className,
  children,
}: {
  title?: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("rounded-2xl border bg-card p-4 card-shadow", className)}>
      {title ? (
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold tracking-wide text-foreground uppercase">{title}</h2>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

const matchStyles: Record<MatchLabel, { label: string; className: string }> = {
  strong: {
    label: "Strong match",
    className: "bg-primary text-primary-foreground",
  },
  alternative: {
    label: "Alternative",
    className: "bg-secondary text-secondary-foreground",
  },
  availability_unconfirmed: {
    label: "Availability unconfirmed",
    className: "bg-amber-100 text-amber-900 border border-amber-300",
  },
};

export function MatchPill({ label, className }: { label: MatchLabel; className?: string }) {
  const s = matchStyles[label];
  return (
    <Badge className={cn("rounded-full border-transparent font-semibold", s.className, className)}>
      {s.label}
    </Badge>
  );
}

const statusStyles: Record<AppointmentStatus, string> = {
  draft: "bg-muted text-muted-foreground",
  requested: "bg-secondary text-secondary-foreground",
  awaiting_confirmation: "bg-amber-100 text-amber-900",
  confirmed: "bg-primary text-primary-foreground",
  rescheduled: "bg-secondary text-secondary-foreground",
  cancelled: "bg-muted text-muted-foreground line-through",
  completed: "bg-leaf-soft text-accent-foreground",
};

const statusLabels: Record<AppointmentStatus, string> = {
  draft: "Draft",
  requested: "Requested",
  awaiting_confirmation: "Awaiting confirmation",
  confirmed: "Confirmed",
  rescheduled: "Rescheduled",
  cancelled: "Cancelled",
  completed: "Completed",
};

export function StatusPill({ status }: { status: AppointmentStatus }) {
  return (
    <Badge className={cn("rounded-full border-transparent text-xs font-semibold", statusStyles[status])}>
      {statusLabels[status]}
    </Badge>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed bg-card/60 px-6 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-primary">
        {icon}
      </div>
      <p className="font-display font-bold text-foreground">{title}</p>
      <p className="mt-1 max-w-xs text-sm text-muted-foreground">{body}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Chip({
  active,
  children,
  ...rest
}: { active?: boolean; children: ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-foreground hover:bg-secondary",
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function formatNgn(n: number | null) {
  return n == null ? "Not supplied" : `₦${n.toLocaleString("en-NG")}`;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}
