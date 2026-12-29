export function AuroraBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="aurora-blob -top-32 -left-24 h-[460px] w-[460px] bg-teal-300/40" />
      <div className="aurora-blob top-20 -right-24 h-[420px] w-[420px] bg-indigo-300/35" />
      <div className="aurora-blob -bottom-32 left-1/3 h-[420px] w-[420px] bg-amber-200/40" />
    </div>
  );
}
