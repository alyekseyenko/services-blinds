export function ChangelogUnreadDot({ className = "" }: { className?: string }) {
  return (
    <span
      className={`pointer-events-none absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-card bg-primary ${className}`}
      aria-hidden
    />
  );
}