import type { ChangelogEntry } from "./schema";

/** Arquivo (out/2026 e anteriores). Continua a ordem de `entries.ts` — mais recente primeiro. */
export const CHANGELOG_ENTRIES_ARCHIVE: ChangelogEntry[] = [
  {
    id: "2026-11-20-updates-v3-horarios-tempo-medio-sos",
    date: "2026-11-20",
    system: "both",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin"],
    title: "V3: Hora de início/fim, tempo médio, som e medidas SOS",
    summary:
      "Agendamentos com hora de fim opcional e aviso de sobreposição, tempo médio realista por tipo de serviço, alertas com som/vibração e inserção manual de medidas pelo admin.",
    highlights: [
      "Primeiro feedback real de clientes via e-mail de avaliação após conclusão do serviço.",
      "Tempo médio por tipo de serviço visível no agendamento e em visitas concluídas.",
      "Hora de início e fim opcional (também no agendamento de rotas em massa) com aviso de conflitos.",
      "Preferências de Som e Vibração para notificações na app.",
      "Admin pode inserir medidas manualmente (modo SOS) e trocar o tipo de serviço já agendado em tempo real.",
    ],
  },
  {
    id: "2026-11-20-correcao-v3-versoes-medicoes",
    date: "2026-11-20",
    system: "app",
    category: "correcao",
    audience: ["tecnicos", "admin"],
    title: "V3: Correção de versões duplicadas ao guardar medidas",
    summary:
      "Corrigido o bug em que cada clique em Guardar nas medições criava uma nova versão (v1, v2, v3…).",
    highlights: [
      "Guardar medidas durante a mesma visita atualiza a mesma versão (uma versão por visita).",
    ],
  },
  {
    id: "2026-11-16-updates-v2-validacao-anexos-lembretes",
    date: "2026-11-16",
    system: "both",
    category: "melhoria",
    audience: ["todos", "tecnicos", "admin"],
    title: "V2: Validações, ficheiros na ficha e lembretes automáticos (n8n)",
    summary:
      "Melhorias na validação de formulários, acesso dos técnicos a anexos/fotos no serviço e automações n8n de follow-up, lembretes diários e pagamentos pendentes.",
    highlights: [
      "Automações n8n: lembretes diários de follow-up/proposta (48h) e resumo consolidado por responsável.",
      "Validação «Dados por corrigir» mais clara ao criar cliente ou serviço.",
      "Fotos e ficheiros anexos no CRM/App passam a ficar acessíveis ao técnico na ficha.",
      "E-mail automático (n8n) e vista de Pagamentos Pendentes com tabela de pedidos com vários serviços.",
      "Visualização de fotos nos detalhes do serviço melhorada.",
    ],
  },
  {
    id: "2026-11-12-updates-v1-streetview-medicoes-notas",
    date: "2026-11-12",
    system: "both",
    category: "novidade",
    audience: ["admin", "tecnicos", "armazem"],
    title: "V1: Street View, notas no mapa e medições com reciclagem 90 dias",
    summary:
      "Vista de rua (Pegman) no mapa, notas do CRM diretamente no serviço, edição/eliminação de medições com recuperação até 90 dias e método de pagamento visível.",
    highlights: [
      "Boneco Pegman no mapa para abrir Street View no local do serviço.",
      "Admin pode editar e apagar medições (com registo de quem alterou) e recuperar em Apagadas até 90 dias.",
      "Método de pagamento da reparação (TPA local/sede, transferência, numerário) visível após conclusão.",
      "Notas do CRM na ficha do mapa e correção do bug em que a nota não aparecia ao criar serviço.",
      "Técnicos passam a consultar o histórico de medições em modo só leitura.",
    ],
  },
  {
    id: "2026-11-11-rota-hoje-urgentes-versoes",
    date: "2026-11-11",
    system: "app",
    category: "melhoria",
    audience: ["tecnicos", "admin"],
    title: "Rota do dia (Maps/Waze), visitas urgentes e hora por versão",
    summary:
      "Atalho direto para abrir a rota do dia no Google Maps ou Waze, destaque a vermelho para visitas urgentes e data/hora própria em cada versão de medição.",
    highlights: [
      "«Ver rota de hoje» no mapa do técnico com botões Sair da rota, Google Maps e Waze.",
      "Visitas marcadas como urgentes destacam-se a vermelho no aviso do técnico.",
      "Cada versão da ficha de medições (v1, v2, v3…) guarda a sua própria data e hora.",
    ],
  },
  {
    id: "2026-10-23-medicoes-rapido-rts-imersivo",
    date: "2026-10-23",
    system: "app",
    category: "novidade",
    audience: ["tecnicos", "admin", "armazem"],
    title: "Medições digitais: modo rápido, RTS, vão e skylight",
    summary:
      "Fluxo de medições no terreno redesenhado em ecrã cheio com altura primeiro, vão, claraboia (skylight), canais RTS e exportação.",
    highlights: [
      "Registo rápido no telemóvel com sincronização offline.",
      "Suporte a vão, skylight e canais de comando RTS.",
      "Formulário de empresa no Novo cliente do painel admin.",
    ],
  },
  {
    id: "2026-10-12-fila-atencao-legenda-portais",
    date: "2026-10-12",
    system: "app",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin"],
    title: "Fila de atenção, serviços extra, estilo do mapa e portais",
    summary:
      "Painel admin com fila de visitas por fechar, serviços extra em ecrã cheio no terreno, mapa visualmente mais limpo e portais públicos de avaliação e cancelamento.",
    highlights: [
      "Fila de atenção para acompanhar visitas pendentes de fecho.",
      "Base de dados dedicada para fichas de medição e novo estilo limpo do mapa.",
      "Serviços extra (reparação, manutenção, medição) criados no local em ecrã cheio.",
      "Portais públicos de avaliação e cancelamento com ligação segura.",
    ],
  },
  {
    id: "2026-10-08-admin-home-ditado-voz",
    date: "2026-10-08",
    system: "app",
    category: "novidade",
    audience: ["admin", "tecnicos"],
    title: "Painel Home no Admin e ditado por voz no terreno",
    summary:
      "Novo ecrã inicial no painel operacional com cartões de resumo e atalhos diretos, além de ditado por voz para notas técnicas na visita.",
    highlights: [
      "Home do Admin com indicadores rápidos (atrasadas, sem GPS, por fechar) que abrem logo o filtro certo.",
      "Ditado por voz nas notas da visita para o técnico registar observações sem escrever tudo à mão.",
    ],
  },
  {
    id: "2026-10-02-redesign-brutalista-sininho",
    date: "2026-10-02",
    system: "app",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin", "armazem"],
    title: "Novo visual de campo (brutalista) e sininho da agenda",
    summary:
      "Interface redesenhada para legibilidade ao sol no terreno e novo sininho de notificações sincronizado entre escritório e técnicos.",
    highlights: [
      "Botões maiores, alto contraste e modo sol para uso ao ar livre.",
      "Sininho de notificações em tempo real para agendamentos, chegadas e conclusões.",
      "Fundo animado técnico no ecrã de entrada (login).",
    ],
  },
  {
    id: "2026-09-29-ptpt-outbox-autoria-notas",
    date: "2026-09-29",
    system: "both",
    category: "melhoria",
    audience: ["todos", "tecnicos", "admin"],
    title: "App 100% em pt-PT, fecho resiliente e autoria nas notas",
    summary:
      "Toda a interface traduzida para português de Portugal, fecho de visitas desacoplado das automações externas e notas do CRM com o nome real de quem escreveu.",
    highlights: [
      "Tradução completa da interface para português de Portugal.",
      "Concluir, cancelar ou marcar incompleta já não bloqueia se as automações externas estiverem lentas.",
      "Notas no Twenty CRM passam a identificar o autor real; o feedback de avaliação fica disponível para a equipa do escritório.",
    ],
  },
  {
    id: "2026-09-25-pins-mapa-filtros-unificados",
    date: "2026-09-25",
    system: "app",
    category: "melhoria",
    audience: ["admin", "tecnicos"],
    title: "Pins por tipo de serviço e filtros unificados no mapa",
    summary:
      "Marcadores do mapa redesenhados com ícones distintos por tipo de serviço e filtros unificados com a otimização de rotas.",
    highlights: [
      "Ícones claros para instalação, reparação, medição e manutenção em vez de círculos simples.",
      "Filtros do mapa integrados com o painel de otimização logística.",
    ],
  },
  {
    id: "2026-09-24-agendamento-urgente",
    date: "2026-09-24",
    system: "both",
    category: "novidade",
    audience: ["admin", "tecnicos"],
    title: "Agendamento urgente (sem espera de confirmação)",
    summary:
      "Possibilidade de marcar visitas urgentes diretamente na agenda do técnico sem ficar à espera da confirmação por e-mail do cliente.",
    highlights: [
      "Marcação imediata como Agendado para casos prioritários.",
      "Permite avançar mais depressa em emergências de campo.",
    ],
  },
  {
    id: "2026-09-16-login-twenty-crm",
    date: "2026-09-16",
    system: "both",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin", "armazem"],
    title: "Entrada unificada com contas do Twenty CRM",
    summary:
      "Toda a equipa passou a entrar na app com o mesmo utilizador e permissões configuradas no Twenty CRM.",
    highlights: [
      "Perfis automáticos por função no CRM (técnico, armazém, operações e gestão).",
      "Sem contas duplicadas entre a app e o CRM.",
    ],
  },
  {
    id: "2026-09-03-remedicao-followup-regras-mapa",
    date: "2026-09-03",
    system: "both",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin"],
    title: "Fluxo de Remedição, Follow-up comercial e regras do mapa",
    summary:
      "Remedições pré-carregam medidas anteriores, o mapa filtra apenas serviços por agendar e o funil comercial ganha alertas automáticos de Follow-up.",
    highlights: [
      "Remedição carrega automaticamente as medidas da visita 1 e corrige troca altura/largura.",
      "Mapa mostra apenas serviços que precisam de agendamento; visitas atrasadas voltam a Pendentes.",
      "Proposta aceite avança para Pagamento 30%; recusada pede motivo; Follow-up envia alertas à equipa.",
      "Reparações e manutenções entram diretamente em Marcar Instalação sem passar por orçamento.",
    ],
  },
  {
    id: "2026-08-31-gps-calendario-resiliencia-base",
    date: "2026-08-31",
    system: "both",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin"],
    title: "Calendário operacional, GPS, backups Twenty e resiliência",
    summary:
      "Entrada do calendário de visitas no painel admin, rastreio GPS no terreno, proteção automática contra falhas de ligação ao CRM e backups da base de dados Twenty.",
    highlights: [
      "Calendário de agendamentos e pesquisa de medições no painel operacional.",
      "Rastreio GPS de campo e validação rigorosa de dados com proteção de falhas (Circuit Breaker).",
      "Primeiros backups automáticos da base de dados do Twenty CRM (14 ago).",
    ],
  },
  {
    id: "2026-07-06-armazem-medidas-fluxo-completo",
    date: "2026-07-06",
    system: "both",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin", "armazem"],
    title: "Armazém, itens de serviço e fluxo completo de visitas",
    summary:
      "Criação do perfil de Armazém para preparação de materiais, ligação a itens/medidas por serviço e fluxo completo entre escritório, armazém e técnicos.",
    highlights: [
      "Novo perfil Armazém (`/armazem`) para preparação antes da instalação.",
      "Gestão de tarefas por técnico, etapas do funil e itens de serviço no Twenty CRM.",
    ],
  },
  {
    id: "2026-06-19-inicio-projeto-app-twenty-n8n",
    date: "2026-06-19",
    system: "both",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin", "armazem"],
    title: "Arranque da App Técnicos, Twenty CRM e automações n8n",
    summary:
      "Início oficial do projeto (19 de junho de 2026): base da PWA de técnicos ligada ao Twenty CRM (oportunidades, tarefas, moradas e contactos) e automações n8n.",
    highlights: [
      "Base Next.js PWA para agenda do dia, mapa, chegada, fecho de visita, fotos e fila offline.",
      "Integração direta com o Twenty CRM (estágios do funil, moradas e notas partilhadas).",
      "Automações n8n para confirmação/cancelamento de visitas por e-mail, avaliação pós-serviço e ligação PHC ↔ Twenty.",
    ],
  },
];