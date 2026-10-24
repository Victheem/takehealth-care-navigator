import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/th/brand";
import { DEMO_PROFILE } from "@/data/mockData";
import { store } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/sign-in")({
  component: SignIn,
  head: () => ({
    meta: [
      { title: "Sign in — TakeHealth" },
      { name: "description", content: "Sign in to TakeHealth. This prototype runs in demonstration mode." },
    ],
  }),
});

function SignIn() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const enter = (mode: "demo_account" | "guest", displayName: string, mail: string) => {
    store.signInDemo({ mode, displayName, email: mail });
    toast.success(
      mode === "guest" ? "You're browsing as a guest (demo)" : `Welcome back, ${displayName} (demo)`,
    );
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="soft-gradient flex min-h-screen flex-col px-6 py-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
        <Logo className="mx-auto mb-6 h-10 w-auto" />

        <h1 className="font-display text-2xl font-bold text-foreground">Welcome back</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in to continue your health journey. This prototype is clearly labelled demonstration mode —
          no real credentials are sent anywhere.
        </p>

        <div className="mt-6 rounded-2xl border border-leaf/40 bg-leaf-soft/60 p-3 text-xs font-medium text-accent-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-4 w-4 shrink-0" />
            Demo mode: any email and password will sign you in locally.
          </span>
        </div>

        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            enter("demo_account", email.split("@")[0] || "Demo user", email || "demo@takehealth.ng");
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" size="lg" className="w-full rounded-2xl">
            Sign in
          </Button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
          <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
        </div>

        <div className="space-y-2.5">
          <Button
            variant="secondary"
            className="w-full rounded-2xl"
            onClick={() => enter("demo_account", DEMO_PROFILE.fullName, DEMO_PROFILE.email)}
          >
            Use the demo account (Adaeze O.)
          </Button>
          <Button
            variant="outline"
            className="w-full rounded-2xl"
            onClick={() => enter("guest", "Guest", "")}
          >
            Continue as guest
          </Button>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New here?{" "}
          <Link to="/sign-up" className="font-semibold text-primary underline-offset-4 hover:underline">
            Create an account
          </Link>
        </p>
        <p className="mt-1 text-center text-sm text-muted-foreground">
          <Link to="/forgot-password" className="underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </p>
      </div>
    </div>
  );
}
