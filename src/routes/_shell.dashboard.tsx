import { Link, useNavigate, createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  HeartPulse,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, SectionCard, StatusPill, DemoTag, EmptyState } from "@/components/th/bits";
import { useStore, latestMeasurements, computeBmi } from "@/lib/store";
import { getFacility } from "@/data/facilities";

export const Route = createFileRoute("/_shell/dashboard")({
  component: Dashboard,
  head: () => ({
    meta: [
      { title: "Home — TakeHealth" },
      { name: "description", content: "Your TakeHealth dashboard: next appointments, vitals and quick actions." },
    ],
  }),
});

function Dashboard() {
  const { session, profile, appointments, measurements, savedFacilities, sync } = useStore();
  const navigate = useNavigate();

  const name = session?.displayName || profile.fullName.split(" ")[0];
  const upcoming = appointments
    .filter((a) => !["completed", "cancelled"].includes(a.status))
    .sort((a, b) => a.preferredDate.localeCompare(b.preferredDate));
  const next = upcoming[0];
  const latest = latestMeasurements(measurements);
  const bmi = computeBmi(measurements);

  return (
    <div className="space-y-5">
      <PageHeader
        title={`Hello, ${name}`}
        subtitle={
          sync.pendingSync
            ? "Syncing your latest changes…"
            : sync.lastSyncedAt
              ? `All data saved · last synced ${new Date(sync.lastSyncedAt).toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" })}`
              : "Data saved on this device"
        }
        action={<DemoTag />}
      />

      {/* Next appointment */}
      <SectionCard title="Upcoming care">
        {next ? (
          <Link to="/appointments" className="block">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
                <CalendarCheck className="h-6 w-6" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-foreground">{next.reason}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {next.facilityName} · {new Date(next.preferredDate).toLocaleDateString("en-NG", { weekday: "short", day: "numeric", month: "short" })} · {next.preferredTime}
                </p>
              </div>
              <StatusPill status={next.status} />
            </div>
          </Link>
        ) : (
          <EmptyState
            icon={<CalendarCheck className="h-6 w-6" />}
            title="No upcoming visits"
            body="When you request an appointment, it appears here with its live status."
            action={
              <Button variant="secondary" onClick={() => navigate({ to: "/find-care" })}>
                Find a facility
              </Button>
            }
          />
        )}
      </SectionCard>

      {/* Quick actions */}
      <div className="grid grid-cols-3 gap-3">
        <Button
          variant="secondary"
          className="flex h-24 flex-col gap-2 rounded-2xl text-primary"
          onClick={() => navigate({ to: "/assessment" })}
        >
          <Sparkles className="h-5 w-5" />
          <span className="text-xs font-semibold leading-tight">Start assessment</span>
        </Button>
        <Button
          variant="secondary"
          className="flex h-24 flex-col gap-2 rounded-2xl text-primary"
          onClick={() => navigate({ to: "/find-care" })}
        >
          <Search className="h-5 w-5" />
          <span className="text-xs font-semibold leading-tight">Find care</span>
        </Button>
        <Button
          variant="secondary"
          className="flex h-24 flex-col gap-2 rounded-2xl text-primary"
          onClick={() => navigate({ to: "/my-health" })}
        >
          <Plus className="h-5 w-5" />
          <span className="text-xs font-semibold leading-tight">Add reading</span>
        </Button>
      </div>

      {/* Vitals snapshot */}
      <SectionCard
        title="Latest readings"
        action={
          <Link to="/my-health" className="text-xs font-semibold text-primary underline-offset-4 hover:underline">
            View all
          </Link>
        }
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-muted/60 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Activity className="h-3.5 w-3.5" /> Blood pressure
            </p>
            <p className="mt-1 font-display text-xl font-bold text-foreground">
              {latest.blood_pressure ? `${latest.blood_pressure.value}/${latest.blood_pressure.value2}` : "—"}
              {latest.blood_pressure ? <span className="ml-1 text-xs font-medium text-muted-foreground">mmHg</span> : null}
            </p>
          </div>
          <div className="rounded-xl bg-muted/60 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <HeartPulse className="h-3.5 w-3.5" /> Weight
            </p>
            <p className="mt-1 font-display text-xl font-bold text-foreground">
              {latest.weight ? latest.weight.value : "—"}
              {latest.weight ? <span className="ml-1 text-xs font-medium text-muted-foreground">kg</span> : null}
            </p>
          </div>
          <div className="rounded-xl bg-muted/60 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Activity className="h-3.5 w-3.5" /> SpO₂
            </p>
            <p className="mt-1 font-display text-xl font-bold text-foreground">
              {latest.spo2 ? `${latest.spo2.value}%` : "—"}
            </p>
          </div>
          <div className="rounded-xl bg-muted/60 p-3">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <ClipboardList className="h-3.5 w-3.5" /> BMI
            </p>
            <p className="mt-1 font-display text-xl font-bold text-foreground">
              {bmi ? bmi.value : "—"}
              {bmi ? <span className="ml-1 text-xs font-medium text-muted-foreground">from {bmi.heightCm} cm</span> : null}
            </p>
          </div>
        </div>
      </SectionCard>

      {/* Saved facilities */}
      <SectionCard
        title="Saved facilities"
        action={
          <Link to="/find-care" className="text-xs font-semibold text-primary underline-offset-4 hover:underline">
            Browse
          </Link>
        }
      >
        {savedFacilities.length ? (
          <ul className="space-y-2">
            {savedFacilities
              .map((id) => getFacility(id))
              .filter((f) => f != null)
              .map((f) => (
                <li key={f!.id}>
                  <Link
                    to="/facilities/$id"
                    params={{ id: f!.id }}
                    className="flex items-center gap-3 rounded-xl border p-2.5 transition-colors hover:bg-secondary"
                  >
                    <img src={f!.image} alt="" className="h-11 w-11 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{f!.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {f!.area} · {f!.distanceKm != null ? `${f!.distanceKm} km` : "distance unknown"}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                </li>
              ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            Tap the bookmark on any facility to keep it here.
          </p>
        )}
      </SectionCard>

      <p className="pb-2 text-center text-xs text-muted-foreground">
        TakeHealth prototype · facilities, people and prices are fictional
      </p>
    </div>
  );
}
