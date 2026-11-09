import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Ban, CalendarClock, CalendarCheck, FileText, Repeat2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { PageHeader, SectionCard, StatusPill, DemoTag, EmptyState, formatDate } from "@/components/th/bits";
import { store, useStore } from "@/lib/store";
import type { Appointment } from "@/data/types";

export const Route = createFileRoute("/_shell/appointments")({
  component: Appointments,
  head: () => ({
    meta: [
      { title: "Appointments — TakeHealth" },
      {
        name: "description",
        content:
          "Track your TakeHealth appointment requests and confirmed visits: statuses, rescheduling and pre-consultation summaries.",
      },
    ],
  }),
});

function Appointments() {
  const { appointments } = useStore();
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);

  const upcoming = appointments
    .filter((a) => !["completed", "cancelled"].includes(a.status))
    .sort((a, b) => a.preferredDate.localeCompare(b.preferredDate));
  const past = appointments
    .filter((a) => ["completed", "cancelled"].includes(a.status))
    .sort((a, b) => b.preferredDate.localeCompare(a.preferredDate));

  const reschedule = appointments.find((a) => a.id === rescheduleId) ?? null;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Appointments"
        subtitle="Requests go to the facility first — a visit is only final once it's confirmed."
        action={<DemoTag />}
      />

      {upcoming.length === 0 && past.length === 0 ? (
        <EmptyState
          icon={<CalendarCheck className="h-6 w-6" />}
          title="No appointments yet"
          body="Find a matched facility and request a visit — it will show up here with its live status."
          action={
            <Button variant="secondary" asChild>
              <Link to="/find-care">Find care</Link>
            </Button>
          }
        />
      ) : null}

      {upcoming.length ? (
        <SectionCard title="Upcoming">
          <ul className="space-y-3">
            {upcoming.map((a) => (
              <AppointmentCard key={a.id} appointment={a} onReschedule={() => setRescheduleId(a.id)} />
            ))}
          </ul>
        </SectionCard>
      ) : null}

      {past.length ? (
        <SectionCard title="Past">
          <ul className="space-y-3">
            {past.map((a) => (
              <AppointmentCard key={a.id} appointment={a} onReschedule={() => setRescheduleId(a.id)} />
            ))}
          </ul>
        </SectionCard>
      ) : null}

      {reschedule ? <RescheduleSheet appointment={reschedule} onClose={() => setRescheduleId(null)} /> : null}
    </div>
  );
}

function AppointmentCard({ appointment, onReschedule }: { appointment: Appointment; onReschedule: () => void }) {
  const cancellable = ["draft", "requested", "awaiting_confirmation", "confirmed", "rescheduled"].includes(
    appointment.status,
  );
  const summaryEligible = ["confirmed", "rescheduled", "requested", "awaiting_confirmation"].includes(
    appointment.status,
  );

  return (
    <li className="rounded-2xl border bg-card p-3">
      <div className="flex gap-3">
        <img src={appointment.facilityImage} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold leading-snug text-foreground">{appointment.reason}</p>
            <StatusPill status={appointment.status} />
          </div>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">{appointment.facilityName}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <CalendarClock className="h-3.5 w-3.5" />
            {formatDate(appointment.preferredDate)} · {appointment.preferredTime}
          </p>
          {appointment.note ? <p className="mt-1 text-xs italic text-muted-foreground">“{appointment.note}”</p> : null}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2 border-t pt-3">
        {summaryEligible ? (
          <Button asChild size="sm" variant="secondary" className="rounded-lg">
            <Link to="/facilities/$id" params={{ id: appointment.facilityId }}>
              <FileText className="h-3.5 w-3.5" /> Pre-consultation summary
            </Link>
          </Button>
        ) : null}
        {cancellable ? (
          <>
            <Button size="sm" variant="outline" className="rounded-lg" onClick={onReschedule}>
              <Repeat2 className="h-3.5 w-3.5" /> Reschedule
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => {
                store.updateAppointmentStatus(appointment.id, "cancelled");
                toast("Appointment cancelled");
              }}
            >
              <Ban className="h-3.5 w-3.5" /> Cancel
            </Button>
          </>
        ) : null}
      </div>
    </li>
  );
}

function RescheduleSheet({ appointment, onClose }: { appointment: Appointment; onClose: () => void }) {
  const [date, setDate] = useState(appointment.preferredDate);
  const [time, setTime] = useState(appointment.preferredTime);

  return (
    <Sheet open={true} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-[340px]">
        <SheetHeader>
          <SheetTitle>Reschedule at {appointment.facilityName}</SheetTitle>
        </SheetHeader>
        <div className="space-y-4 pb-8">
          <div className="space-y-1.5">
            <Label htmlFor="rs-date">New date</Label>
            <Input id="rs-date" type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="rs-time">New time</Label>
            <Input id="rs-time" value={time} onChange={(e) => setTime(e.target.value)} placeholder="e.g. 10:30 AM" />
          </div>
          <Button
            className="w-full"
            onClick={() => {
              if (!date || !time.trim()) {
                toast.error("Pick a date and time first");
                return;
              }
              store.rescheduleAppointment(appointment.id, date, time.trim());
              toast.success("Reschedule requested — the facility will re-confirm");
              onClose();
            }}
          >
            Send new time
          </Button>
          <p className="text-center text-[11px] text-muted-foreground">
            The facility confirms the new slot before it's final.
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
