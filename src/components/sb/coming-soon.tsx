import Link from "next/link";
import { Hammer } from "lucide-react";

/** Placeholder for a screen that has no design yet (A-11, A-15 to A-19). */
export function ComingSoon({ message }: { message: string }) {
  return (
    <section
      aria-labelledby="coming-soon-title"
      className="flex flex-col items-center gap-2 rounded-card border border-line bg-surface px-6 py-16 text-center shadow-card"
    >
      <Hammer aria-hidden className="size-8 text-subtle" />
      <h2 id="coming-soon-title" className="text-lg font-semibold text-text">
        Coming soon
      </h2>
      <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      <Link href="/" className="mt-2 text-sm font-semibold text-amber underline-offset-4 hover:underline">
        Back to dashboard
      </Link>
    </section>
  );
}
