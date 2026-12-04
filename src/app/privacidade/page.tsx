import type { Metadata } from "next";
import Link from "next/link";
import { buildPrivacySections } from "@/lib/privacy/copy";
import { getPrivacyController } from "@/lib/privacy/config";
import { APP_NAME, COMPANY_LABEL } from "@/lib/branding";

export const metadata: Metadata = {
  title: `Privacidade — ${APP_NAME}`,
  description: `Informação sobre proteção de dados e RGPD — ${COMPANY_LABEL}.`,
};

export default function PrivacidadePage() {
  const controller = getPrivacyController();
  const sections = buildPrivacySections(controller);

  return (
    <div className="min-h-screen brutal-grid-bg bg-background px-4 py-10">
      <article className="mx-auto max-w-2xl brutal-panel rounded-2xl border-2 border-border-strong p-8 md:p-10">
        <header className="mb-8 border-b-2 border-border-strong pb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Proteção de dados
          </p>
          <h1 className="ds-title mt-2 text-2xl text-foreground">Política de privacidade</h1>
          <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
            Última actualização documentada no repositório da app. Texto orientado à equipa e aos
            clientes que usam os portais públicos.
          </p>
        </header>

        <div className="space-y-8">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={`privacy-${section.id}`}>
              <h2
                id={`privacy-${section.id}`}
                className="text-sm font-black uppercase tracking-wide text-foreground"
              >
                {section.title}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {section.paragraphs.map((p) => (
                  <p key={p.slice(0, 40)}>{p}</p>
                ))}
                {section.bullets && (
                  <ul className="list-disc space-y-2 pl-5">
                    {section.bullets.map((b) => (
                      <li key={b.slice(0, 48)}>{b}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>

        <footer className="mt-10 border-t-2 border-border-strong pt-6">
          <Link
            href="/"
            className="min-h-12 inline-flex items-center text-sm font-bold text-primary hover:underline"
          >
            Voltar ao início
          </Link>
        </footer>
      </article>
    </div>
  );
}