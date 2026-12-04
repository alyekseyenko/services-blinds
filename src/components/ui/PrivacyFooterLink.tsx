import Link from "next/link";

export function PrivacyFooterLink({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/privacidade"
      className={`text-xs font-bold uppercase tracking-widest text-muted-foreground underline-offset-4 hover:text-foreground hover:underline ${className}`}
    >
      Privacidade
    </Link>
  );
}