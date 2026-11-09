import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, ArrowRight, CheckCircle2, PhoneCall, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader, SectionCard, DemoTag, EmptyState, MatchPill, formatNgn } from "@/components/th/bits";
import { SYMPTOM_CATEGORIES, type SymptomCategory } from "@/data/mockData";
import { matchFacilities, needFromCategory } from "@/lib/matching";
import { latestMeasurements, store, useStore } from "@/lib/store";
import type { AssessmentAnswers, AssessmentResult, CareNeed } from "@/data/types";

export const Route = createFileRoute("/_shell/assessment")({
  component: Assessment,
  head: () => ({
    meta: [
      { title: "Symptom assessment — TakeHealth" },
      {
        name: "description",
        content:
          "Guided symptom assessment on TakeHealth: describe your concern, answer a few questions and get matched to facilities equipped for it.",
      },
    ],
  }),
});

type Step = "category" | "when" | "severity" | "followups" | "redflags" | "history" | "emergency" | "results";

const WHEN_OPTIONS = ["Today", "Within this week", "A few weeks ago", "Months ago or longer"];

function Assessment() {
  const navigate = useNavigateSafe();
  const [step, setStep] = useState<Step>("category");
  const [category, setCategory] = useState<SymptomCategory | null>(null);
  const [startedWhen, setStartedWhen] = useState("");
  const [severity, setSeverity] = useState(5);
  const [followUpAnswers, setFollowUpAnswers] = useState<Record<string, string>>({});
  const [redFlagPick, setRedFlagPick] = useState("");
  const [history, setHistory] = useState("");
  const [measurementsUsed, setMeasurementsUsed] = useState<string[]>([]);
  const [result, setResult] = useState<AssessmentResult | null>(null);

  const measurements = useStore().measurements;
  const latest = latestMeasurements(measurements);
  const availableTypes = Object.keys(latest) as (keyof typeof latest)[];

  const restart = () => {
    setStep("category");
    setCategory(null);
    setStartedWhen("");
    setSeverity(5);
    setFollowUpAnswers({});
    setRedFlagPick("");
    setHistory("");
    setMeasurementsUsed([]);
    setResult(null);
  };

  const finish = () => {
    if (!category) return;
    const answers: AssessmentAnswers = {
      concern: category.label,
      category: category.id,
      startedWhen,
      severity,
      followUps: followUpAnswers,
      relevantHistory: history.trim(),
      measurementsUsed,
    };
    const need: CareNeed = {
      concern: category.label,
      specialty: category.specialty,
      requiredServices: category.requiredServices,
      requiredDiagnostics: category.requiredDiagnostics,
      requiredEquipment: category.requiredEquipment,
      urgency: severity >= 8 ? "urgent" : "routine",
    };
    const triageNote =
      severity >= 8
        ? "Your answers suggest this should be seen soon. Facilities below are matched for urgent review — call ahead to confirm same-day capacity."
        : "Based on your answers, these facilities are matched to your concern. Routine review is appropriate; book with the strongest match.";
    const saved: AssessmentResult = {
      id: `asmt-${Date.now()}`,
      answers,
      need,
      triageNote,
      createdAt: new Date().toISOString(),
    };
    store.saveAssessment(saved);
    setResult(saved);
    setStep("results");
  };

  if (step === "category") {
    return (
      <div className="space-y-5">
        <PageHeader
          title="What's troubling you?"
          subtitle="Pick the closest area. A few quick questions turn your answers into a facility match."
          action={<DemoTag />}
        />
        <div className="grid grid-cols-2 gap-3">
          {SYMPTOM_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setCategory(cat);
                setStep("when");
              }}
              className="flex flex-col items-start gap-2 rounded-2xl border bg-card p-4 text-left card-shadow transition-colors hover:bg-secondary"
            >
              <span className="text-2xl">{cat.emoji}</span>
              <span className="font-display text-sm font-bold text-foreground">{cat.label}</span>
              <span className="text-[11px] text-muted-foreground">{cat.specialty}</span>
            </button>
          ))}
        </div>
        <EmptyState
          icon={<Sparkles className="h-6 w-6" />}
          title="Not sure where it fits?"
          body="Use Find care to search by a service, test or equipment name instead."
          action={<Button variant="secondary" onClick={() => navigate({ to: "/find-care" })}>Open Find care</Button>}
        />
      </div>
    );
  }

  if (step === "when") {
    return (
      <QuestionFrame
        question="When did it start?"
        onBack={() => (setStep("category"), undefined)}
        stepLabel="1 of 4"
      >
        {WHEN_OPTIONS.map((opt) => (
          <ChipOption key={opt} onClick={() => (setStartedWhen(opt), setStep("severity"))}>
            {opt}
          </ChipOption>
        ))}
      </QuestionFrame>
    );
  }

  if (step === "severity") {
    return (
      <QuestionFrame
        question="How severe is it right now?"
        onBack={() => (setStep("when"), undefined)}
        stepLabel="2 of 4"
      >
        <div className="flex items-center justify-between text-sm font-semibold text-muted-foreground">
          <span>Mild</span>
          <span>Severe</span>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          value={severity}
          onChange={(e) => setSeverity(Number(e.target.value))}
          className="w-full accent-[var(--color-primary)]"
          aria-label="Severity, 1 mild to 10 severe"
        />
        <p className="text-center font-display text-3xl font-bold text-primary">{severity}/10</p>
        {severity >= 8 ? (
          <p className="rounded-xl bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900">
            We'll prioritise facilities that can see you urgently.
          </p>
        ) : null}
        <Button className="mt-2" onClick={() => (setStep("followups"), undefined)}>
          Continue
        </Button>
      </QuestionFrame>
    );
  }

  if (step === "followups" && category) {
    const allAnswered = category.followUps.every((q) => followUpAnswers[q.id]);
    return (
      <QuestionFrame
        question={category.followUps.map((q) => q.question).join(" ")}
        onBack={() => (setStep("severity"), undefined)}
        stepLabel="3 of 4"
      >
        {category.followUps.map((q) => (
          <div key={q.id} className="space-y-2">
            <p className="text-sm font-semibold text-foreground">{q.question}</p>
            <div className="flex flex-wrap gap-2">
              {q.chips.map((chip) => (
                <ChipOption
                  key={chip}
                  active={followUpAnswers[q.id] === chip}
                  onClick={() => setFollowUpAnswers({ ...followUpAnswers, [q.id]: chip })}
                >
                  {chip}
                </ChipOption>
              ))}
            </div>
          </div>
        ))}
        <Button disabled={!allAnswered} className="mt-2" onClick={() => (setStep("redflags"), undefined)}>
          Continue
        </Button>
      </QuestionFrame>
    );
  }

  if (step === "redflags" && category) {
    return (
      <QuestionFrame
        question="Safety check — do any of these apply right now?"
        onBack={() => (setStep("followups"), undefined)}
        stepLabel="4 of 4"
      >
        <div className="space-y-2">
          {category.redFlags.map((flag) => (
            <button
              key={flag}
              onClick={() => (setRedFlagPick(flag), setStep("emergency"))}
              className="flex w-full items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-left text-sm font-semibold text-foreground transition-colors hover:bg-destructive/10"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
              {flag}
            </button>
          ))}
          <ChipOption active={true} onClick={() => (setRedFlagPick(""), setStep("history"))}>
            None of these
          </ChipOption>
        </div>
        <p className="text-[11px] text-muted-foreground">
          This safety check is a demo of a clinically-governed triage rule, not a diagnosis.
        </p>
      </QuestionFrame>
    );
  }

  if (step === "emergency") {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-destructive/40 bg-destructive/10 p-5">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-destructive" />
            <h1 className="font-display text-lg font-bold text-foreground">Seek urgent care now</h1>
          </div>
          <p className="mt-2 text-sm text-foreground">
            You selected “{redFlagPick}”. This needs in-person care promptly — don't wait for a routine booking.
          </p>
          <ul className="mt-3 space-y-1.5 text-sm text-foreground">
            <li className="flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-destructive" /> Call emergency services (123 in Nigeria) or go to the nearest 24-hour hospital.
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-destructive" /> Take someone with you if possible.
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-destructive" /> Bring your medication list and any prior results.
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="destructive" asChild>
              <a href="tel:123">Call 123 now</a>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/facilities/$id" params={{ id: "fac-001" }}>Nearest 24-hour hospital (demo)</Link>
            </Button>
            <Button variant="ghost" onClick={restart}>
              Back to assessment
            </Button>
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          Demo triage scenario. In production this routing follows clinically approved emergency protocols.
        </p>
      </div>
    );
  }

  if (step === "history" && category) {
    return (
      <QuestionFrame
        question="Anything the clinician should know up front?"
        onBack={() => (setStep("redflags"), undefined)}
        stepLabel="Last details"
      >
        <div className="space-y-1.5">
          <Label htmlFor="history">Relevant history or notes (optional)</Label>
          <Input
            id="history"
            value={history}
            onChange={(e) => setHistory(e.target.value)}
            placeholder="e.g. similar pain last year, treated at Greenleaf"
          />
        </div>
        {availableTypes.length ? (
          <div className="space-y-2">
            <p className="text-sm font-semibold text-foreground">Attach your latest readings?</p>
            <div className="flex flex-wrap gap-2">
              {availableTypes.map((t) => (
                <ChipOption
                  key={t}
                  active={measurementsUsed.includes(t)}
                  onClick={() =>
                    setMeasurementsUsed(
                      measurementsUsed.includes(t)
                        ? measurementsUsed.filter((x) => x !== t)
                        : [...measurementsUsed, t],
                    )
                  }
                >
                  {t.replace(/_/g, " ")}
                </ChipOption>
              ))}
            </div>
          </div>
        ) : null}
        <Button className="mt-2" onClick={finish}>
          See my matches
        </Button>
      </QuestionFrame>
    );
  }

  // results
  const need = result?.need;
  const matches = need ? matchFacilities(need).slice(0, 4) : [];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Your matches"
        subtitle={result?.triageNote ?? ""}
        action={<DemoTag />}
      />
      <SectionCard title="Assessment summary">
        <dl className="space-y-1.5 text-sm">
          {[
            ["Concern", result?.answers.concern],
            ["Started", result?.answers.startedWhen],
            ["Severity", `${result?.answers.severity}/10`],
            ...Object.entries(result?.answers.followUps ?? {}),
            ["History", result?.answers.relevantHistory || "—"],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4">
              <dt className="shrink-0 font-semibold text-muted-foreground capitalize">{k}</dt>
              <dd className="text-right text-foreground">{v}</dd>
            </div>
          ))}
        </dl>
      </SectionCard>

      <div className="space-y-3">
        {matches.map((m) => (
          <SectionCard key={m.facility.id} className="p-3">
            <div className="flex gap-3">
              <img src={m.facility.image} alt="" className="h-16 w-16 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-display font-bold leading-snug text-foreground">{m.facility.name}</p>
                  <span className="shrink-0 text-xs font-bold text-primary">{m.score}% fit</span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {m.facility.area} · {m.facility.distanceKm != null ? `${m.facility.distanceKm} km` : "unknown"} ·{" "}
                  {formatNgn(m.facility.estimatedConsultationCostNgn)}
                </p>
                <div className="mt-1.5">
                  <MatchPill label={m.matchLabel} className="text-[11px]" />
                </div>
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button asChild size="sm" className="flex-1 rounded-xl">
                <Link to="/facilities/$id" params={{ id: m.facility.id }}>
                  View & book <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </SectionCard>
        ))}
      </div>

      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={restart}>
          Start over
        </Button>
        <Button variant="secondary" className="flex-1" asChild>
          <Link to="/appointments">My appointments</Link>
        </Button>
      </div>
      <p className="pb-2 text-center text-xs text-muted-foreground">
        Matching is a demo rule set — it doesn't replace professional medical advice.
      </p>
    </div>
  );
}

/** useNavigate is safe here because Assessment only renders client-side after route match. */
function useNavigateSafe() {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return useNavigateLocal();
}

import { useNavigate } from "@tanstack/react-router";
function useNavigateLocal() {
  return useNavigate();
}

function QuestionFrame({
  question,
  onBack,
  stepLabel,
  children,
}: {
  question: string;
  onBack: () => void;
  stepLabel: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <button onClick={onBack} className="text-xs font-semibold text-primary underline-offset-4 hover:underline">
          ← Back
        </button>
        <span className="text-[11px] font-semibold text-muted-foreground">{stepLabel}</span>
      </div>
      <h1 className="font-display text-xl font-bold tracking-tight text-foreground">{question}</h1>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function ChipOption({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-full border border-primary bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          : "rounded-full border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
      }
    >
      {children}
    </button>
  );
}
