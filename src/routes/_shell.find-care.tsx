import { useState } from "react";
import { Link, useNavigate, createFileRoute } from "@tanstack/react-router";
import { Bookmark, Filter, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { PageHeader, SectionCard, MatchPill, Chip, EmptyState, formatNgn, DemoTag } from "@/components/th/bits";
import { SYMPTOM_CATEGORIES } from "@/data/mockData";
import {
  matchFacilities,
  needFromCategory,
  needFromFreeText,
  EMPTY_FILTERS,
  FACILITY_TYPE_LABELS,
  type MatchFilters,
} from "@/lib/matching";
import { useStore } from "@/lib/store";
import type { MatchResult, SymptomCategory } from "@/data/types";
import type { SymptomCategory as SymptomCategoryData } from "@/data/mockData";

export const Route = createFileRoute("/_shell/find-care")({
  component: FindCare,
  head: () => ({
    meta: [
      { title: "Find care — TakeHealth" },
      {
        name: "description",
        content: "Search TakeHealth's matched facilities by concern, specialty, diagnostics, cost and availability.",
      },
    ],
  }),
});

function FindCare() {
  const { savedFacilities } = useStore();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<SymptomCategoryData | null>(null);
  const [concern, setConcern] = useState("");
  const [filters, setFilters] = useState<MatchFilters>(EMPTY_FILTERS);
  const [results, setResults] = useState<MatchResult[] | null>(null);

  const runSearch = (need: ReturnType<typeof needFromFreeText>) => {
    setResults(matchFacilities(need, filters));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveCategory(null);
    setConcern(query);
    runSearch(needFromFreeText(query));
  };

  const pickCategory = (cat: SymptomCategoryData) => {
    setActiveCategory(cat);
    setConcern(cat.label);
    runSearch(needFromCategory(cat, cat.label));
  };

  const applyFilters = (next: MatchFilters) => {
    setFilters(next);
    if (concern) {
      runSearch(activeCategory ? needFromCategory(activeCategory, concern) : needFromFreeText(concern));
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Find care"
        subtitle="Search by concern, service, test or equipment — matching favours clinical fit first."
        action={<DemoTag />}
      />

      {/* Search */}
      <form onSubmit={submit} className="flex gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. chest pain, ECG, malaria test, antenatal…"
          aria-label="Search facilities"
        />
        <Button type="submit" className="rounded-xl px-5">
          Search
        </Button>
      </form>

      {/* Symptom categories */}
      <div>
        <p className="mb-2 text-xs font-bold tracking-wide text-muted-foreground uppercase">
          Or start from a concern
        </p>
        <div className="flex flex-wrap gap-2">
          {SYMPTOM_CATEGORIES.map((cat) => (
            <Chip key={cat.id} active={activeCategory?.id === cat.id} onClick={() => pickCategory(cat)}>
              {cat.emoji} {cat.label}
            </Chip>
          ))}
        </div>
      </div>

      {/* Filters */}
      <FilterSheet filters={filters} onChange={applyFilters} />

      {/* Results */}
      {results == null ? (
        <EmptyState
          icon={<SlidersHorizontal className="h-6 w-6" />}
          title="No search yet"
          body="Describe your concern or pick a category above. You'll see facilities ranked by clinical fit, then distance and cost."
        />
      ) : results.length === 0 ? (
        <EmptyState
          icon={<SlidersHorizontal className="h-6 w-6" />}
          title="No facilities match those filters"
          body="Try loosening the distance or cost filters, or search a broader term."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setFilters(EMPTY_FILTERS);
                if (concern)
                  runSearch(activeCategory ? needFromCategory(activeCategory, concern) : needFromFreeText(concern));
              }}
            >
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-foreground">
            {results.length} facilit{results.length === 1 ? "y" : "ies"} matched
            {concern ? <span className="font-normal text-muted-foreground"> for “{concern}”</span> : null}
          </p>
          {results.map((r) => (
            <ResultCard
              key={r.facility.id}
              result={r}
              saved={savedFacilities.includes(r.facility.id)}
              showReasons={!!concern}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ResultCard({
  result,
  saved,
  showReasons,
}: {
  result: MatchResult;
  saved: boolean;
  showReasons: boolean;
}) {
  const { facility, score, matchLabel, reasons } = result;
  return (
    <SectionCard className="p-3">
      <div className="flex gap-3">
        <img src={facility.image} alt="" className="h-20 w-20 shrink-0 rounded-xl object-cover" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="font-display font-bold leading-snug text-foreground">{facility.name}</p>
            <span className="shrink-0 text-xs font-bold text-primary">{score}% fit</span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {facility.area} · {facility.distanceKm != null ? `${facility.distanceKm} km` : "distance unknown"} ·{" "}
            {facility.openNow ? "Open now" : "Closed now"}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            <MatchPill label={matchLabel} className="text-[11px]" />
            <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
              ≈ {formatNgn(facility.estimatedConsultationCostNgn)}
            </span>
            {facility.verification === "pending_verification" ? (
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                Verification pending
              </span>
            ) : null}
          </div>
        </div>
      </div>
      {showReasons ? (
        <ul className="mt-2.5 space-y-1 border-t pt-2.5">
          {reasons.slice(0, 3).map((reason, i) => (
            <li key={i} className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-leaf" />
              {reason}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-3 flex gap-2">
        <Button asChild size="sm" className="flex-1 rounded-xl">
          <Link to="/facilities/$id" params={{ id: facility.id }}>
            View details
          </Link>
        </Button>
        <Button asChild size="sm" variant="outline" className="rounded-xl">
          <Link to="/facilities/$id" params={{ id: facility.id }} search={{ book: 1 }}>
            <Bookmark className={saved ? "h-4 w-4 fill-current" : "h-4 w-4"} />
            {saved ? "Saved" : "Save"}
          </Link>
        </Button>
      </div>
    </SectionCard>
  );
}

function FilterSheet({ filters, onChange }: { filters: MatchFilters; onChange: (f: MatchFilters) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<MatchFilters>(filters);

  return (
    <Sheet
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (o) setDraft(filters);
      }}
    >
      <SheetTrigger asChild>
        <Button variant="outline" className="w-full rounded-xl">
          <Filter className="h-4 w-4" /> Filters
          {filters.facilityTypes.length ||
          filters.maxDistanceKm != null ||
          filters.maxCostNgn != null ||
          filters.openNowOnly ||
          filters.verifiedOnly ||
          filters.accessibleOnly ? (
            <span className="ml-1 rounded-full bg-primary px-1.5 text-[10px] font-bold text-primary-foreground">on</span>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[340px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Filter facilities</SheetTitle>
        </SheetHeader>
        <div className="space-y-5">
          <div>
            <Label className="text-sm font-semibold">Facility type</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {Object.entries(FACILITY_TYPE_LABELS).map(([value, label]) => (
                <Chip
                  key={value}
                  active={draft.facilityTypes.includes(value)}
                  onClick={() =>
                    setDraft({
                      ...draft,
                      facilityTypes: draft.facilityTypes.includes(value)
                        ? draft.facilityTypes.filter((t) => t !== value)
                        : [...draft.facilityTypes, value],
                    })
                  }
                >
                  {label}
                </Chip>
              ))}
            </div>
          </div>

          <div>
            <Label className="text-sm font-semibold">Max distance: {draft.maxDistanceKm ?? "any"} km</Label>
            <input
              type="range"
              min={2}
              max={15}
              step={1}
              value={draft.maxDistanceKm ?? 15}
              onChange={(e) =>
                setDraft({ ...draft, maxDistanceKm: Number(e.target.value) >= 15 ? null : Number(e.target.value) })
              }
              className="mt-2 w-full accent-[var(--color-primary)]"
            />
          </div>

          <div>
            <Label className="text-sm font-semibold">
              Max consultation cost: {draft.maxCostNgn ? formatNgn(draft.maxCostNgn) : "any"}
            </Label>
            <input
              type="range"
              min={5000}
              max={60000}
              step={5000}
              value={draft.maxCostNgn ?? 60000}
              onChange={(e) =>
                setDraft({ ...draft, maxCostNgn: Number(e.target.value) >= 60000 ? null : Number(e.target.value) })
              }
              className="mt-2 w-full accent-[var(--color-primary)]"
            />
          </div>

          {[
            ["Open now only", draft.openNowOnly, "openNowOnly"],
            ["Verified facilities only", draft.verifiedOnly, "verifiedOnly"],
            ["Wheelchair accessible", draft.accessibleOnly, "accessibleOnly"],
          ].map(([label, checked, key]) => (
            <div key={key as string} className="flex items-center justify-between">
              <Label className="text-sm font-semibold">{label}</Label>
              <Switch
                checked={checked as boolean}
                onCheckedChange={(v) => setDraft({ ...draft, [key as string]: v })}
              />
            </div>
          ))}

          <div className="flex gap-2 pb-6">
            <Button variant="outline" className="flex-1" onClick={() => setDraft(EMPTY_FILTERS)}>
              Reset
            </Button>
            <Button
              className="flex-1"
              onClick={() => {
                onChange(draft);
                setOpen(false);
              }}
            >
              Apply filters
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
