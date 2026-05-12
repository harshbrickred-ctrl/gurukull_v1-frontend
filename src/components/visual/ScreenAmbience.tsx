/**
 * Non-interactive decorative layer: faint grid + soft drifting brand orbs.
 * Place once near the root (fixed) or inside a relative scroll container.
 */
export function ScreenAmbience({ fixed = true }: { fixed?: boolean }) {
  const pos = fixed ? "fixed" : "absolute";
  return (
    <div
      aria-hidden
      className={`${pos} inset-0 z-0 overflow-hidden pointer-events-none`}
    >
      <div className="absolute inset-0 bg-grid-faint opacity-[0.35]" />
      <div className="absolute inset-0 bg-dots-faint opacity-[0.5]" />
      <div className="ambient-orb ambient-orb-cyan ambient-drift-1" />
      <div className="ambient-orb ambient-orb-violet ambient-drift-2" />
      <div className="ambient-orb ambient-orb-cyan-sm ambient-drift-3" />
      <div className="ambient-ring" />
    </div>
  );
}
