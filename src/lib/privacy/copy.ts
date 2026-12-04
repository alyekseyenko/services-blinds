import type { PrivacyController } from "./config";

export type PrivacySection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
};

export function buildPrivacySections(controller: PrivacyController): PrivacySection[] {
  const contact =
    controller.contactEmail ??
    "o canal de contacto indicado no website da empresa (variável PRIVACY_CONTACT_EMAIL em falta no servidor).";

  return [
    {
      id: "responsavel",
      title: "Responsável pelo tratamento",
      paragraphs: [
        `${controller.name} é responsável pelo tratamento dos dados pessoais tratados através desta aplicação e dos portais públicos associados (avaliação e cancelamento de visita).`,
        controller.nif ? `NIF: ${controller.nif}.` : "NIF: consulte o contrato ou fatura da sua empresa (PRIVACY_CONTROLLER_NIF opcional no servidor).",
        controller.address
          ? `Morada: ${controller.address}.`
          : "Morada da sede: consulte o website ou documentação contratual (PRIVACY_CONTROLLER_ADDRESS opcional).",
        `Contacto para privacidade: ${contact}`,
      ],
    },
    {
      id: "dados",
      title: "Que dados tratamos",
      paragraphs: [
        "Depende do perfil e do canal. Não vendemos dados nem os usamos para publicidade comportamental.",
      ],
      bullets: [
        "Clientes (portais): identificação da oportunidade/visita via token seguro, classificação e comentário de avaliação, ou motivo de cancelamento.",
        "Técnicos e operadores: conta de acesso (e-mail), nome, agenda, notas de serviço, medições, fotos e anexos ligados à visita.",
        "Localização (técnicos): apenas com consentimento explícito no dispositivo, para rotas e assistência em campo; pode desactivar a qualquer momento.",
        "Ditada por voz (técnicos): áudio enviado ao nosso servidor e ao fornecedor de transcrição configurado (Google ou OpenAI), só após aceitação no ecrã.",
        "Dados técnicos: logs de operação sem conteúdo de mensagens a clientes, estado de sincronização e relatórios de segurança do browser (CSP).",
      ],
    },
    {
      id: "finalidades",
      title: "Finalidades e bases legais",
      paragraphs: [
        "Execução de contrato de instalação/manutenção de estores e gestão da relação comercial (art. 6.º, n.º 1, al. b) RGPD).",
        "Cumprimento de obrigações legais e fiscais quando aplicável (al. c).",
        "Interesse legítimo em planear rotas, melhorar qualidade de serviço e segurança da plataforma (al. f), com salvaguardas proporcionais.",
        "Consentimento para GPS e ditada por voz (al. a), retirável no dispositivo sem afectar o resto da app.",
      ],
    },
    {
      id: "subcontratantes",
      title: "Subcontratantes e alojamento",
      paragraphs: [
        "Utilizamos fornecedores que tratam dados apenas por nossa conta e com medidas contratuais adequadas (art. 28.º RGPD).",
      ],
      bullets: [
        "Hetzner (alojamento VPS e armazenamento de objectos S3 para anexos e cópias de segurança).",
        "Google (Maps no browser; opcionalmente Speech-to-Text para ditada) e/ou OpenAI (ditada Whisper), conforme configuração no servidor.",
        "Fornecedor de mensagens (ex.: WhatsApp via automação n8n) para confirmações e relatórios acordados com o cliente.",
        "Twenty CRM e automações n8n podem correr na mesma infraestrutura da empresa — dados de cliente permanecem sob o nosso controlo operacional.",
      ],
    },
    {
      id: "retencao",
      title: "Prazos de conservação",
      paragraphs: [
        "Conservamos os dados apenas pelo tempo necessário às finalidades acima ou exigido por lei.",
      ],
      bullets: [
        "Dados de cliente e visita no CRM: durante a relação contratual e prazos legais aplicáveis (definidos pela empresa).",
        "Medições técnicas: enquanto necessário para instalação, garantia e histórico de obra.",
        "Cópias de segurança da app: até 14 dias no servidor e 5 snapshots recentes em armazenamento remoto.",
        "Localização em cache no servidor: expira automaticamente (ver modal de consentimento no telemóvel).",
        "Relatórios CSP: agregados técnicos, até 500 entradas rotativas sem conteúdo de formulários.",
      ],
    },
    {
      id: "direitos",
      title: "Os seus direitos",
      paragraphs: [
        `Pode solicitar acesso, rectificação, apagamento, limitação, oposição ou portabilidade contactando ${contact}. Respondemos no prazo máximo de 30 dias.`,
        "Tem direito a apresentar reclamação à Comissão Nacional de Proteção de Dados (CNPD), em www.cnpd.pt.",
      ],
    },
    {
      id: "seguranca",
      title: "Segurança",
      paragraphs: [
        "Acesso por perfis (técnico, armazém, operador, CEO), ligações HTTPS, tokens de uso único nos portais públicos, e cópias de segurança encriptadas em trânsito para o armazenamento remoto.",
      ],
    },
  ];
}