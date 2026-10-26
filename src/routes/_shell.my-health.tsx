import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Activity, FileText, FlaskConical, Plus, ScanLine, Stethoscope } from "lucide-react";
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
import { PageHeader, SectionCard, DemoTag, EmptyState, formatDate } from "@/components/th/bits";
import { DEMO_RECORDS } from "@/data/mockData";
import { computeBmi, latestMeasurements, store, useStore } from "@/lib/store";
import type { Measurement, MeasurementSource, MeasurementType } from "@/data/types";

export const Route = createFileRoute("/_shell/my-health")({
  component: MyHealth,
  head: () => ({
    meta: [
      { title: "My health — TakeHealth" },
      {
        name: "description",
        content:
          "Your TakeHealth health record: measurements and trends, BMI, medical profile, lab results and documents.",
      },
    ],
  }),
});

const TYPE_LABELS: Record<MeasurementType, string> = {
  blood_pressure: "Blood pressure",
  heart_rate: "Heart rate",
  temperature: "Temperature",
  weight: "Weight",
  height: "Height",
  spo2: "SpO₂",
  body_fat: "Body fat",
  muscle_mass: "Muscle mass",
};

const KIND_ICONS: Record<string, typeof FileText> = {
  lab_result: FlaskConical,
  imaging: ScanLine,
  prescription: Stethoscope,
  document: FileText,
};

function MyHealth() {
  const { measurements, medical, sync } = useStore();
  const [addOpen, setAddOpen] = useState(false);
  const bmi = computeBmi(measurements);
  const latest = latestMeasurements(measurements);
  const showTypes: MeasurementType[] = ["blood_pressure", "weight", "heart_rate", "spo2", "temperature"];

  return (
    <div className="space-y-5">
      <PageHeader
        title="My health"
        subtitle={
          sync.pendingSync
            ? "Syncing your latest changes…"
            : "Measurements, trends and records — stored on this device in demo mode"
        }
        action={<DemoTag />}
      />

      {/* Vitals overview */}
      <SectionCard
        title="Trends"
        action={
          <Sheet open={addOpen} onOpenChange={setAddOpen}>
            <SheetTrigger asChild>
              <Button size="sm" className="rounded-full">
                <Plus className="h-3.5 w-3.5" /> Add reading
              </Button>
            </SheetTrigger>
            <AddReadingSheet onDone={() => setAddOpen(false)} />
          </Sheet>
        }
      >
        {measurements.length === 0 ? (
          <EmptyState
            icon={<Activity className="h-6 w-6" />}
            title="No readings yet"
            body="Add your first measurement to start a trend."
          />
        ) : (
          <div className="space-y-4">
            {showTypes.map((type) => {
              const series = measurements.filter((m) => m.type === type).slice(0, 6).reverse();
              if (!series.length) return null;
              const current = latest[type]!;
              return (
                <div key={type}>
                  <div className="mb-1 flex items-baseline justify-between">
                    <p className="text-sm font-semibold text-foreground">{TYPE_LABELS[type]}</p>
                    <p className="text-sm font-bold text-primary">
                      {type === "blood_pressure"
                        ? `${current.value}/${current.value2} mmHg`
                        : `${current.value} ${current.unit}`}
                    </p>
                  </div>
                  <TrendBars
                    values={series.map((m) =>
                      type === "blood_pressure" ? Math.round((m.value + (m.value2 ?? 0)) / 2) : m.value,
                    )}
                  />
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    Last 6 readings · newest recorded {formatDate(current.recordedAt)} ·{" "}
                    {current.source === "device" ? "from a device" : current.source === "manual" ? "entered manually" : current.source}
                  </p>
                </div>
              );
            })}
            {bmi ? (
              <div className="rounded-xl bg-muted/60 p-3">
                <p className="text-xs font-semibold text-muted-foreground">Body mass index</p>
                <p className="mt-1 font-display text-xl font-bold text-foreground">
                  {bmi.value} <span className="text-xs font-medium text-muted-foreground">from {bmi.heightCm} cm / {bmi.weightKg} kg</span>
                </p>
              </div>
            ) : null}
          </div>
        )}
      </SectionCard>

      {/* Medical profile */}
      <SectionCard title="Medical profile">
        <div className="space-y-4">
          {(
            [
              ["Allergies", medical.allergies],
              ["Medications", medical.medications],
              ["Conditions", medical.conditions],
              ["History", medical.history],
              ["Procedures", medical.procedures],
              ["Family history", medical.familyHistory],
            ] as const
          ).map(([label, items]) =>
            items.length ? (
              <div key={label}>
                <p className="mb-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">{label}</p>
                <ul className="space-y-1.5">
                  {items.map((item) => (
                    <li
                      key={item.id}
                      className={
                        item.status === "known"
                          ? "flex items-start justify-between gap-2 rounded-xl border bg-card px-3 py-2 text-sm"
                          : "flex items-start justify-between gap-2 rounded-xl border border-dashed bg-card px-3 py-2 text-sm"
                      }
                    >
                      <span className="text-foreground">{item.label}</span>
                      {item.status === "unknown" ? (
                        <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                          unknown — to confirm
                        </span>
                      ) : item.detail ? (
                        <span className="shrink-0 text-right text-[11px] text-muted-foreground">{item.detail}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null,
          )}
        </div>
      </SectionCard>

      {/* Records */}
      <SectionCard title="Records & documents">
        {DEMO_RECORDS.length ? (
          <ul className="space-y-2">
            {DEMO_RECORDS.map((rec) => {
              const Icon = KIND_ICONS[rec.kind] ?? FileText;
              return (
                <li key={rec.id} className="flex items-start gap-3 rounded-xl border bg-card p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground">{rec.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {rec.facilityName} · {formatDate(rec.date)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{rec.summary}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No records yet.</p>
        )}
        <p className="mt-3 text-[11px] text-muted-foreground">
          In production, records arrive from connected facilities with your consent.
        </p>
      </SectionCard>

      <div className="pb-2">
        <Button variant="secondary" asChild className="w-full">
          <Link to="/summary">Prepare pre-consultation summary</Link>
        </Button>
      </div>
    </div>
  );
}

function TrendBars({ values }: { values: number[] }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  return (
    <div className="flex h-14 items-end gap-1.5" aria-hidden>
      {values.map((v, i) => {
        const pct = 20 + ((v - min) / range) * 80;
        const isLast = i === values.length - 1;
        return (
          <div key={i} className="flex-1 rounded-t-md bg-leaf/40" style={{ height: `${pct}%` }}>
            {isLast ? <div className="h-full w-full rounded-t-md bg-primary" /> : null}
          </div>
        );
      })}
    </div>
  );
}

function AddReadingSheet({ onDone }: { onDone: () => void }) {
  const [type, setType] = useState<MeasurementType>("blood_pressure");
  const [value, setValue] = useState("");
  const [value2, setValue2] = useState("");
  const [source, setSource] = useState<MeasurementSource>("manual");

  const isBp = type === "blood_pressure";
  const unit: Record<MeasurementType, string> = {
    blood_pressure: "mmHg",
    heart_rate: "bpm",
    temperature: "°C",
    weight: "kg",
    height: "cm",
    spo2: "%",
    body_fat: "%",
    muscle_mass: "kg",
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = Number(value);
    if (!value || Number.isNaN(v)) {
      toast.error("Enter a valid number");
      return;
    }
    if (isBp) {
      const v2 = Number(value2);
      if (!value2 || Number.isNaN(v2)) {
        toast.error("Enter both systolic and diastolic values");
        return;
      }
      store.addMeasurement({ type, value: v, value2: v2, unit: "mmHg", source });
    } else {
      store.addMeasurement({ type, value: v, unit: unit[type], source });
    }
    toast.success("Reading saved");
    setValue("");
    setValue2("");
    onDone();
  };

  return (
    <SheetContent side="right" className="w-[340px] overflow-y-auto">
      <SheetHeader>
        <SheetTitle>Add reading</SheetTitle>
      </SheetHeader>
      <form onSubmit={submit} className="space-y-4 pb-8">
        <div className="space-y-1.5">
          <Label>Type</Label>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(TYPE_LABELS) as MeasurementType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={
                  type === t
                    ? "rounded-full border border-primary bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                    : "rounded-full border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary"
                }
              >
                {TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </div>
        <div className={isBp ? "grid grid-cols-2 gap-3" : ""}>
          <div className="space-y-1.5">
            <Label htmlFor="m-value">{isBp ? "Systolic (mmHg)" : `Value (${unit[type]})`}</Label>
            <Input id="m-value" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} placeholder={isBp ? "128" : "78.4"} />
          </div>
          {isBp ? (
            <div className="space-y-1.5">
              <Label htmlFor="m-value2">Diastolic (mmHg)</Label>
              <Input id="m-value2" inputMode="decimal" value={value2} onChange={(e) => setValue2(e.target.value)} placeholder="84" />
            </div>
          ) : null}
        </div>
        <div className="space-y-1.5">
          <Label>Source</Label>
          <div className="flex flex-wrap gap-2">
            {(["manual", "device"] as MeasurementSource[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSource(s)}
                className={
                  source === s
                    ? "rounded-full border border-primary bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
                    : "rounded-full border px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-secondary"
                }
              >
                {s === "manual" ? "Entered manually" : "From a device"}
              </button>
            ))}
          </div>
        </div>
        <Button type="submit" className="w-full">
          Save reading
        </Button>
      </form>
    </SheetContent>
  );
}
