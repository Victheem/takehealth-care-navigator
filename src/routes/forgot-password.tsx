import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Info, MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/th/brand";
import { toast } from "sonner";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPassword,
  head: () => ({
    meta: [
      { title: "Reset password — TakeHealth" },
      { name: "description", content: "Reset your TakeHealth password. This prototype runs in demonstration mode." },
    ],
  }),
});

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="soft-gradient flex min-h-screen flex-col px-6 py-8">
      <Link to="/sign-in" className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to sign in
      </Link>

      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center">
        <Logo className="mx-auto mb-6 h-10 w-auto" />

        {sent ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-secondary text-primary">
              <MailCheck className="h-7 w-7" />
            </div>
            <h1 className="font-display text-2xl font-bold text-foreground">Check your inbox</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              In this demo no email is actually sent — but in production, a secure reset link would arrive at{" "}
              <span className="font-semibold text-foreground">{email}</span>.
            </p>
            <Button asChild className="mt-6 w-full rounded-2xl">
              <Link to="/sign-in">Back to sign in</Link>
            </Button>
          </div>
        ) : (
          <>
            <h1 className="font-display text-2xl font-bold text-foreground">Forgot password</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Enter your email and we'll send a reset link.
            </p>

            <div className="mt-6 rounded-2xl border border-leaf/40 bg-leaf-soft/60 p-3 text-xs font-medium text-accent-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Info className="h-4 w-4 shrink-0" />
                Demo mode: the reset email is simulated.
              </span>
            </div>

            <form
              className="mt-5 space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
                toast.success("Demo reset link simulated");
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
              <Button type="submit" size="lg" className="w-full rounded-2xl">
                Send reset link
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
