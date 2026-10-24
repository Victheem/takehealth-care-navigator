import { cn } from "@/lib/utils";

/** Uploaded TakeHealth wordmark (managed asset). */
export const TAKEHEALTH_LOGO_URL =
  "/__l5e/assets-v1/e65a9bf6-fde3-4b38-90a1-b95ba21fbc98/takehealth-logo.png";

export function Logo({
  className,
  alt = "TakeHealth",
}: {
  className?: string;
  alt?: string;
}) {
  return <img src={TAKEHEALTH_LOGO_URL} alt={alt} className={cn("h-9 w-auto", className)} />;
}

/** Logo tile with the brand pulse ring — used on onboarding and auth. */
export function LogoReveal({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      <span
        aria-hidden
        className="pulse-ring absolute inset-0 rounded-full bg-leaf/30"
      />
      <span
        aria-hidden
        className="absolute inset-0 rounded-full bg-leaf/25"
      />
      <div className="relative rounded-3xl bg-card p-5 card-shadow animate-pop">
        <Logo className="h-12 w-auto" />
      </div>
    </div>
  );
}
