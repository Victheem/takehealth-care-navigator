import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  Bookmark,
  CheckCircle2,
  Clock,
  DollarSign,
  Mail,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Stethoscope,
  Syringe,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { MatchPill, SectionCard, DemoTag, formatNgn, formatDate } from "@/components/th/bits";
import { FACILITIES, getFacility } from "@/data/facilities";
import { FACILITY_TYPE_LABELS } from "@/lib/matching";
import { store, useStore } from "@/lib/store";

export const Route = createFileRoute("/_shell/facilities/$id")({
  component: FacilityDetail,
  head: () => ({
    meta: [
      { title: "Facility details — TakeHealth" },
      {
        name: "description",
        content:
          "Facility profile on TakeHealth: specialties, on-site diagnostics, equipment, cost estimate, availability and booking.",
      },
    ],
  }),
});

const TIME_SLOTS = ["9:00 AM", "10:30 AM", "12:00 PM", "2:00 PM", "3:30 PM", "5:00 PM"];

function FacilityDetail() {
  const { id } = Route.useParams();
  const { savedFacilities } = useStore();
  const navigate = useNavigate();
  const [bookOpen, setBookOpen] = useState(false);

  const facility = getFacility(id);

  if (!facility) {
    return (
      <SectionCard title="Facility not found">
        <p className="text-sm text-muted-foreground">
          This facility isn't in the demo directory. It may have been removed.
        </p>
        <Button className="mt-4" onClick={() => navigate({ to: "/find-care" })}>
          Back to Find care
        </Button>
      </SectionCard>
    );
  }

  const saved = savedFacilities.includes(facility.id);
  const related = FACILITIES.filter(
    (f) => f.id !== facility.id && f.specialties.some((s) => facility.specialties.includes(s)),
  ).slice(0, 3);

  const toggleSave = () => {
    store.toggleSavedFacility(facility.id);
    toast(saved ? "Removed from saved facilities" : "Facility saved");
  };

  return (
    <div className="space-y-5">
      <div>
        <Link to="/find-care" className="text-xs font-semibold text-primary underline-offset-4 hover:underline">
          ← Back to results
        </Link>
        <div className="mt-3 overflow-hidden rounded-2xl border card-shadow">
          <img src={facility.image} alt={facility.name} className="h-44 w-full object-cover" />
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">{facility.name}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {FACILITY_TYPE_LABELS[facility.type]} · {facility.area}, {facility.city} ·{" "}
              {facility.distanceKm != null ? `${facility.distanceKm} km away` : "distance unknown"}
            </p>
          </div>
          <DemoTag className="mt-1 shrink-0" />
        </div>
      </div>

      {/* Status & key facts */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl border bg-card p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Clock className="h-3.5 w-3.5" /> Availability
          </p>
          <p className="mt-1 text-sm font-bold text-foreground">
            {facility.openNow ? "Open now" : "Closed at the moment"}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{facility.hours}</p>
          {facility.availability === "unconfirmed" ? (
            <p className="mt-1 text-[11px] font-semibold text-amber-700">Live availability unconfirmed — call first</p>
          ) : (
            <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-primary">
              <CheckCircle2 className="h-3 w-3" /> Confirmed open (demo snapshot)
            </p>
          )}
        </div>
        <div className="rounded-2xl border bg-card p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <DollarSign className="h-3.5 w-3.5" /> Consultation
          </p>
          <p className="mt-1 text-sm font-bold text-foreground">{formatNgn(facility.estimatedConsultationCostNgn)}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Estimated, may vary by service</p>
          {facility.referralRequired ? (
            <p className="mt-1 text-[11px] font-semibold text-amber-700">Referral letter required</p>
          ) : (
            <p className="mt-1 text-[11px] text-muted-foreground">No referral needed</p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <MatchPill
          label={facility.availability === "confirmed_open" ? "strong" : "availability_unconfirmed"}
          className="text-[11px]"
        />
        {facility.verification === "verified" ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-leaf/40 bg-leaf-soft px-2 py-0.5 text-[11px] font-semibold text-accent-foreground">
            <ShieldCheck className="h-3 w-3" /> Verified directory listing
          </span>
        ) : (
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
            Verification pending
          </span>
        )}
        {facility.wheelchairAccessible ? (
          <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
            Wheelchair accessible
          </span>
        ) : null}
      </div>

      {/* Services */}
      <SectionCard title="Specialties">
        <div className="flex flex-wrap gap-2">
          {facility.specialties.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
              <Stethoscope className="h-3 w-3" /> {s}
            </span>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Services offered">
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {facility.services.map((s) => (
            <li key={s} className="flex items-center gap-1.5 text-sm text-foreground">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" /> {s}
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="On-site diagnostics">
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {facility.diagnostics.map((d) => (
            <li key={d} className="flex items-center gap-1.5 text-sm text-foreground">
              <Syringe className="h-3.5 w-3.5 shrink-0 text-primary" /> {d}
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard title="Equipment">
        <div className="flex flex-wrap gap-2">
          {facility.equipment.map((e) => (
            <span key={e} className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-muted-foreground">
              {e}
            </span>
          ))}
        </div>
      </SectionCard>

      {/* Contact */}
      <SectionCard title="Contact & location">
        <ul className="space-y-2 text-sm">
          <li className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <span>
              {facility.address}, {facility.area}, {facility.city}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-primary" />
            <span>{facility.phone}</span>
          </li>
          <li className="flex items-center gap-2">
            <Mail className="h-4 w-4 shrink-0 text-primary" />
            <span>{facility.email}</span>
          </li>
        </ul>
        <a
          href={`https://www.google.com/maps?q=${facility.lat},${facility.lng}`}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
        >
          <Navigation className="h-4 w-4" /> Get directions
        </a>
      </SectionCard>

      {/* Actions */}
      <div className="sticky bottom-24 z-30 flex gap-2">
        <Sheet open={bookOpen} onOpenChange={setBookOpen}>
          <SheetTrigger asChild>
            <Button className="flex-1 rounded-xl">Request appointment</Button>
          </SheetTrigger>
          <BookingSheet
            facilityId={facility.id}
            facilityName={facility.name}
            facilityImage={facility.image}
            onDone={() => setBookOpen(false)}
          />
        </Sheet>
        <Button variant="outline" className="rounded-xl" onClick={toggleSave}>
          <Bookmark className={saved ? "h-4 w-4 fill-current" : "h-4 w-4"} />
          {saved ? "Saved" : "Save"}
        </Button>
      </div>

      {/* Related */}
      {related.length ? (
        <SectionCard title="Similar facilities">
          <ul className="space-y-2">
            {related.map((f) => (
              <li key={f.id}>
                <Link
                  to="/facilities/$id"
                  params={{ id: f.id }}
                  className="flex items-center gap-3 rounded-xl border p-2.5 transition-colors hover:bg-secondary"
                >
                  <img src={f.image} alt="" className="h-11 w-11 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">{f.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {f.area} · {f.distanceKm != null ? `${f.distanceKm} km` : "distance unknown"}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-primary">{f.estimatedConsultationCostNgn != null ? formatNgn(f.estimatedConsultationCostNgn) : ""}</span>
                </Link>
              </li>
            ))}
          </ul>
        </SectionCard>
      ) : null}

      <p className="pb-2 text-center text-xs text-muted-foreground">
        Demo directory entry · availability is a snapshot, not a live feed
      </p>
    </div>
  );
}

function BookingSheet({
  facilityId,
  facilityName,
  facilityImage,
  onDone,
}: {
  facilityId: string;
  facilityName: string;
  facilityImage: string;
  onDone: () => void;
}) {
  const { assessment } = useStore();
  const navigate = useNavigate();
  const [reason, setReason] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState<string>(TIME_SLOTS[0] ?? "9:00 AM");
  const [note, setNote] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim() || !date) {
      toast.error("Add a reason and a preferred date first");
      return;
    }
    const created = store.requestAppointment({
      facilityId,
      facilityName,
      facilityImage,
      reason: reason.trim(),
      preferredDate: date,
      preferredTime: time,
      note: note.trim() || undefined,
    });
    onDone();
    if (!created) {
      toast.info("You already have this exact appointment request saved");
      navigate({ to: "/appointments" });
      return;
    }
    toast.success("Appointment requested — the facility will confirm");
    navigate({ to: "/appointments" });
  };

  return (
    <SheetContent side="right" className="w-[360px] overflow-y-auto">
      <SheetHeader>
        <SheetTitle>Request appointment</SheetTitle>
      </SheetHeader>
      <form onSubmit={submit} className="space-y-4 pb-8">
        <div className="rounded-xl bg-leaf-soft/60 px-3 py-2 text-xs font-medium text-accent-foreground">
          Requesting at {facilityName}. The facility confirms before the visit is final.
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="book-reason">Reason for visit</Label>
          <Input
            id="book-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={
              assessment?.need.concern ? `e.g. ${assessment.need.concern}` : "e.g. blood pressure review"
            }
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="book-date">Preferred date</Label>
          <Input id="book-date" type="date" value={date} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} />
          {date ? <p className="text-[11px] text-muted-foreground">{formatDate(date)}</p> : null}
        </div>
        <div className="space-y-1.5">
          <Label>Preferred time</Label>
          <div className="flex flex-wrap gap-2">
            {TIME_SLOTS.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setTime(slot)}
                className={
                  time === slot
                    ? "rounded-full border border-primary bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                    : "rounded-full border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary"
                }
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="book-note">Note for the facility (optional)</Label>
          <Input id="book-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. bringing previous lab results" />
        </div>
        <Button type="submit" className="w-full">
          Send request
        </Button>
        <p className="text-center text-[11px] text-muted-foreground">
          Demo mode — requests are stored on this device only.
        </p>
      </form>
    </SheetContent>
  );
}
