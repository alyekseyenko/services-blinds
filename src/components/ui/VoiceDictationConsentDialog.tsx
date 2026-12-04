"use client";

import { Dialog } from "@/components/ui/Dialog";
import { PrivacyFooterLink } from "@/components/ui/PrivacyFooterLink";

type VoiceDictationConsentDialogProps = {
  open: boolean;
  providerDisplayName: string;
  onAccept: () => void;
  onDecline: () => void;
};

export function VoiceDictationConsentDialog({
  open,
  providerDisplayName,
  onAccept,
  onDecline,
}: VoiceDictationConsentDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onDecline}
      title="Ditada por voz"
      description="O áudio é enviado ao servidor para transcrição."
      footer={
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onDecline}
            className="min-h-12 rounded-xl border-2 border-border bg-card px-4 text-xs font-bold uppercase tracking-wide"
          >
            Não usar ditada
          </button>
          <button
            type="button"
            onClick={onAccept}
            className="min-h-12 rounded-xl bg-primary px-4 text-xs font-black uppercase tracking-wide text-primary-foreground"
          >
            Aceito e gravar
          </button>
        </div>
      }
    >
      <div className="space-y-3 text-xs leading-relaxed text-muted-foreground">
        <p>
          Ao gravar, o áudio do microfone é enviado de forma segura ao nosso servidor e depois a{" "}
          <strong className="text-foreground">{providerDisplayName}</strong> só para obter texto.
          Não usamos a gravação para marketing.
        </p>
        <p>
          Pode recusar e continuar a escrever à mão. A escolha fica guardada neste dispositivo
          (mesmo após fechar a app).
        </p>
        <p>
          <PrivacyFooterLink />
        </p>
      </div>
    </Dialog>
  );
}