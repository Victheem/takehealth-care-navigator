import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/th/brand";
import { store } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/sign-up")({
  component: SignUp,
  head: () => ({
    meta: [
      { title: "Create your account — TakeHealth" },
      { name: "description", content: "Create a TakeHealth account. This prototype runs in demonstration mode." },
    ],
  }),
});

function SignUp() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="soft-gradient flex min-h-screen flex-col px-6 py-8">
      <Link to="/" className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Back
      </Link>

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
        <Logo className="mx-auto mb-6 h-10 w-auto" />

        <h1 className="font-display text-2xl font-bold text-foreground">Create your account</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your profile powers better facility matching. In this prototype, details stay on this device only.
        </p>

        <div className="mt-6 rounded-2xl border border-leaf/40 bg-leaf-soft/60 p-3 text-xs font-medium text-accent-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-4 w-4 shrink-0" />
            Demo mode: nothing is uploaded, and signing up takes one tap.
          </span>
        </div>

        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            store.signInDemo({ mode: "demo_account", displayName: name || "Demo user", email });
            toast.success("Account created (demo)");
            navigate({ to: "/dashboard" });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="name">Full name</Label>
            <Input
              id="name"
              required
              placeholder="e.g. Adaeze Okafor"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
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
              minLength={8}
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button type="submit" size="lg" className="w-full rounded-2xl">
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link to="/sign-in" className="font-semibold text-primary underline-offset-4 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
