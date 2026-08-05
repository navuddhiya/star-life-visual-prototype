/**
 * Placeholder shell.
 *
 * The previous prototype scene renderer and its hard-coded HUD were removed
 * deliberately — see `docs/LLM_HANDOFF.md`, "Why the existing prototype must not
 * be treated as a production base". The real game shell arrives at milestone M3
 * and reads from the domain engine rather than from local component state.
 *
 * Phase 1 work currently lives in the pure domain and content modules, which
 * carry their own tests and need no UI to be exercised.
 */
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 p-8 text-center">
      <h1 className="text-2xl font-medium tracking-tight">Star Life</h1>
      <p className="text-muted-foreground max-w-prose text-sm">
        Engine and content layers are under construction. The game shell lands at M3.
      </p>
    </main>
  );
}