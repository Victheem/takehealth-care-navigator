import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo, LogoReveal } from "@/components/th/brand";
import { Chip } from "@/components/th/bits";
import { store } from "@/lib/store";

export const Route = createFileRoute("/")({
  component: Onboarding,
});

const slides = [
  {
    icon: MapPin,
    title: "Find the right care, not just the nearest hospital",
    body: "Tell us your concern once. TakeHealth matches it against facilities by specialty, diagnostics, equipment, cost and availability.",
  },
  {
    icon: ClipboardList,
    title: "Assess first, then match",
    body: "A guided assessment turns your symptoms into a structured care need — and flags emergencies before anything else.",
  },
  {
    icon: ShieldCheck,
    title: "Your health, ready for every visit",
    body: "Keep measurements, records and a pre-consultation summary in one place, and share only what you choose to share.",
  },
];

function Onboarding() {
  const navigate = useNavigate();
  const [revealed, setRevealed] = useState(false);
  const [slide, setSlide] = useState(0);
  const [alreadyOnboarded, setAlreadyOnboarded] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setRevealed(true), 900);
    if (store.isOnboarded()) setAlreadyOnboarded(true);
    return () => window.clearTimeout(t);
  }, []);

  const s = slides[slide]!;
  const Icon = s.icon;

  return (
    <div className="soft-gradient flex min-h-screen flex-col px-6 py-10">
      {/* Logo reveal */}
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <LogoReveal className={revealed ? "opacity-100 transition-opacity" : "opacity-0"} />
        <p className="mt-6 max-w-xs text-sm font-medium text-muted-foreground">
          Hello, TakeHealth — let's find you the right care.
        </p>
      </div>

      {/* Slides */}
      <div className="mx-auto w-full max-w-sm">
        {alreadyOnboarded ? (
          <Button
            size="lg"
            className="w-full rounded-2xl"
            onClick={() => {
              store.completeOnboarding();
              navigate({ to: "/dashboard" });
            }}
          >
            Continue to the app <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <>
            <div key={slide} className="animate-fade-up rounded-2xl border bg-card p-5 card-shadow">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-secondary text-primary">
                <Icon className="h-6 w-6" />
              </div>
              <h2 className="font-display text-lg font-bold text-foreground">{s.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </div>

            <div className="mt-5 flex items-center justify-center gap-2">
              {slides.map((_, i) => (
                <span
                  key={i}
                  className={
                    i === slide ? "h-2 w-6 rounded-full bg-primary" : "h-2 w-2 rounded-full bg-border"
                  }
                />
              ))}
            </div>

            <div className="mt-5 flex gap-3">
              {slide < slides.length - 1 ? (
                <>
                  <Chip
                    className="px-5"
                    onClick={() => {
                      store.completeOnboarding();
                      navigate({ to: "/sign-up" });
                    }}
                  >
                    Skip
                  </Chip>
                  <Button
                    className="flex-1 rounded-2xl"
                    onClick={() => setSlide((n) => n + 1)}
                  >
                    Next <ArrowRight className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <Button
                  size="lg"
                  className="w-full rounded-2xl"
                  onClick={() => {
                    store.completeOnboarding();
                    navigate({ to: "/sign-up" });
                  }}
                >
                  Get started <ArrowRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </>
        )}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Prototype · all facilities and people are fictional
        </p>
      </div>
    </div>
  );
}
