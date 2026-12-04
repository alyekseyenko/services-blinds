import type { ChangelogEntry } from "./schema";

import { CHANGELOG_ENTRIES_ARCHIVE } from "./entriesArchive";

/** Mais recente primeiro. Validado em `changelog.test.ts`. */
const CHANGELOG_ENTRIES_RECENT: ChangelogEntry[] = [
  {
    id: "2026-12-04-medicoes-concorrencia-orcamentos",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["admin", "tecnicos"],
    title: "Medições: guardar mais seguro e apagar no orçamentar",
    summary:
      "Dois técnicos ou o escritório a guardar ao mesmo tempo deixa de misturar linhas: a app avisa para actualizar. Apagar ficha no admin volta a avisar a plataforma de orçamentos.",
    highlights: [
      "Mensagem clara se a ficha mudou noutro ecrã enquanto editavas.",
      "Soft-delete sincroniza como «ficha apagada» com orçamentos, sem erro silencioso.",
    ],
  },
  {
    id: "2026-12-04-ditada-consentimento-rgpd",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["tecnicos"],
    title: "Ditada: pedido de consentimento na primeira utilização",
    summary:
      "Antes de gravar notas ou medições por voz, a app explica que o áudio vai para o servidor e para o fornecedor de transcrição (Google ou OpenAI, conforme configurado).",
    highlights: [
      "Pode recusar e continuar a escrever à mão.",
      "A escolha fica guardada neste telemóvel.",
    ],
  },
  {
    id: "2026-12-04-mapa-gps-nao-reaparece",
    date: "2026-12-04",
    system: "app",
    category: "correcao",
    audience: ["admin"],
    title: "Mapa: GPS antigo deixa de voltar após reinício",
    summary:
      "Quando o mapa descarta um GPS antigo, a posição também sai do ficheiro no servidor — já não reaparece fantasma após reinício do contentor.",
    highlights: [
      "Comportamento alinhado com o que o painel já filtrava em memória.",
    ],
  },
  {
    id: "2026-12-04-seguranca-operacao-mes1",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["todos"],
    title: "Segurança e operação (armazém, anexos, login)",
    summary:
      "Reforços da auditoria interna: armazém só mexe em serviços em preparação, anexos perigosos abrem em download, técnicos deixam de ver preços nas leituras de medições, e o login limita tentativas por IP.",
    highlights: [
      "Armazém: notas e estados de artigo só em oportunidades em fase Preparação.",
      "Fotos e PDFs continuam a abrir no ecrã; outros ficheiros pedem guardar.",
      "Escritório pode configurar alerta automático quando a suite SRE fica crítica (webhook opcional).",
    ],
  },
  {
    id: "2026-12-04-medicoes-guardar-antes-fechar",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["tecnicos"],
    title: "Medições: obrigatório «Guardar» antes de concluir",
    summary:
      "Já não basta ter medidas escritas no ecrã: é preciso tocar em Guardar. O logout também avisa se ficou algum rascunho de medições só no telemóvel.",
    highlights: [
      "Concluir visita de tirar medidas só depois de Guardar ou com medições já no CRM.",
      "Terminar sessão com rascunho por guardar mostra aviso, tal como a fila de sync.",
    ],
  },
  {
    id: "2026-12-04-fila-sync-visita",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["tecnicos"],
    title: "Fila de sincronização mais segura ao fechar visitas",
    summary:
      "A app só deixa concluir ou cancelar quando medições, fotos e serviços no local já sincronizaram. Depois de guardar online, entradas antigas na fila deixam de voltar a gravar por cima.",
    highlights: [
      "Se a sessão expirar com alterações pendentes, a fila pausa até voltares a iniciar sessão.",
      "Tablets partilhados: a fila fica associada ao técnico que criou cada entrada.",
      "Serviço extra offline mantém a ordem certa (em curso antes do fecho).",
    ],
  },
  {
    id: "2026-12-04-imprimir-nota-crm-cliente",
    date: "2026-12-04",
    system: "app",
    category: "novidade",
    audience: ["admin"],
    title: "Imprimir nota do CRM com dados do cliente",
    summary:
      "Na ficha do serviço (mapa ou histórico), cada nota do Twenty tem um botão Imprimir que abre uma folha com N.º de serviço, cliente, morada, telefone, email, NIF e o texto da nota — útil para incompletos ou encomendas ao armazém.",
    highlights: [
      "Só no painel de escritório (Member, CEO e Admin); os técnicos na PWA não veem este botão.",
      "Podes guardar em PDF pelo diálogo de impressão do browser.",
      "A impressão abre o diálogo normal do browser (também «Guardar em PDF»), sem janela nova.",
    ],
  },
  {
    id: "2026-12-04-layout-responsivo-equipa",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["todos"],
    title: "Ecrãs mais confortáveis no telemóvel e no PC",
    summary:
      "Medições, painel admin, mapa e fichas de obra passam a usar melhor a largura do ecrã, com cartões empilhados no telemóvel e menos sobreposição de botões no mapa.",
    highlights: [
      "Medições: lista de divisões deixa de ficar cortada; campos focados sobem quando o teclado aparece.",
      "Admin: separadores principais visíveis mais cedo (tablet); início, histórico e lista de medições com largura máxima alinhada.",
      "Mapa: boneco de vista de rua e legenda afastados da borda para não tapar filtros.",
      "Editar medições no escritório volta a permitir alterar produtos e linhas — só a coluna de preço depende do modo admin.",
    ],
  },
  {
    id: "2026-12-04-ceo-painel-largura",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["ceo", "admin"],
    title: "CEO: painel executivo alinhado e mais legível",
    summary:
      "O painel CEO usa o mesmo contentor largo que o admin, números principais com tipografia tabular e tabela comercial com títulos legíveis em qualquer tema.",
    highlights: [
      "Conteúdo centrado até ecrãs muito largos — sem texto colado às bordas.",
      "Separadores do CEO sem duplicar margem de segurança no topo ao fazer scroll.",
      "Lista comercial: títulos e valores com contraste correto no modo claro.",
    ],
  },
  {
    id: "2026-12-04-mapa-ultimo-tecnico-local",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["todos"],
    title: "Mapa: último técnico que visitou o local",
    summary:
      "No cartão do alfinete, o nome do técnico deixa de aparecer sozinho. Quando a visita ainda não está agendada, lê-se «Último técnico que visitou o local» e o nome.",
    highlights: [
      "Assim percebes que aquele técnico já esteve na obra, não que está marcado para agora.",
      "Se já houver visita agendada, continua a aparecer «Técnico:» com quem vai.",
    ],
  },
  {
    id: "2026-12-04-historico-cartoes-por-linha",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["admin"],
    title: "Histórico: escolher 1, 2, 3 ou 4 cartões por linha",
    summary:
      "No histórico do escritório, no PC em ecrã largo, podes escolher quantos serviços aparecem lado a lado — um em largura total, ou 2, 3 ou 4 por linha. A escolha fica guardada.",
    highlights: [
      "Os botões 1, 2, 3 e 4 estão na barra dos filtros (junto a Hoje, 7 dias, Concluído…).",
      "No telemóvel continua um cartão por linha.",
    ],
  },
  {
    id: "2026-12-04-filtros-mais-compactos",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["todos"],
    title: "Filtros mais compactos no histórico, medições e atualizações",
    summary:
      "As barras de pesquisa e filtros ocupam menos ecrã: período e estado na mesma linha, medições sem três blocos altos, e Atualizações com chips mais baixos para ver a linha do tempo logo abaixo.",
    highlights: [
      "Histórico: pesquisa, técnico e chips de data/estado juntos, sem rótulos extra.",
      "Medições: Ativas, preço e impressão numa só faixa.",
      "Atualizações: sistema e tipo na mesma linha.",
    ],
  },
  {
    id: "2026-12-04-atualizacoes-timeline-organizada",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["todos"],
    title: "Atualizações: linha do tempo mais clara",
    summary:
      "O painel Atualizações passa a agrupar novidades por mês e por dia, por ordem de publicação — já não se misturam correções e melhorias do mesmo dia em blocos separados.",
    highlights: [
      "Cada dia aparece com título em português (ex.: «4 de dezembro 2026»).",
      "Dentro do dia, a ordem segue o registo oficial (mais recente no topo).",
      "O tipo (nova função, melhoria, correção) continua visível em cada cartão.",
    ],
  },
  {
    id: "2026-12-04-metricas-ceo-sem-fechar-tarde",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["ceo", "admin"],
    title: "CEO: médias sem visitas fechadas no dia seguinte",
    summary:
      "Visitas que ficaram abertas e só foram fechadas no dia seguinte deixam de entrar nos tempos médios do painel executivo, nas referências por tipo e nos benchmarks de agendamento.",
    highlights: [
      "Operações e homens-hora no CEO ignoram fechos em dia de calendário posterior ao agendamento.",
      "Tempos justos por técnico e por tipo recalculam com amostras limpas após atualizar.",
    ],
  },
  {
    id: "2026-12-04-aviso-visita-esquecida-fechar",
    date: "2026-12-04",
    system: "app",
    category: "melhoria",
    audience: ["todos"],
    title: "Histórico: aviso quando a visita foi fechada tarde",
    summary:
      "No histórico do admin e do técnico aparece um aviso quando a visita foi fechada num dia posterior — e esse tempo já não entra nas médias operacionais (histórico, home admin e calendário).",
    highlights: [
      "Cartão amarelo «Esquecida de fechar no dia anterior» no histórico admin e técnico.",
      "No detalhe da oportunidade no admin explica que o tempo não conta para a média da equipa.",
      "O chip «Média» no topo do histórico admin deixa de incluir essas visitas.",
    ],
  },
  {
    id: "2026-12-03-correcoes-metricas-ceo",
    date: "2026-12-03",
    system: "app",
    category: "correcao",
    audience: ["ceo", "admin"],
    title: "Painel CEO: métricas e cache mais fiáveis",
    summary:
      "Correções só visíveis no painel executivo: menos recargas ao mudar de ano, quilómetros de frota e apoios de equipa no ranking, e taxa de armazém alinhada ao período.",
    highlights: [
      "Mudar de ano usa cache; o botão Atualizar é que força dados novos do CRM.",
      "Km da frota deixa de contar visitas canceladas, futuras ou moradas sem GPS.",
      "Ranking regista visitas em que o técnico foi assistente (equipa auxiliar).",
      "Indicadores de preparação no armazém respeitam as oportunidades do ano selecionado.",
    ],
  },
  {
    id: "2026-12-03-correcoes-operacao-diaria",
    date: "2026-12-03",
    system: "app",
    category: "correcao",
    audience: ["todos"],
    title: "Correções no terreno, admin e armazém",
    summary:
      "Melhorias offline no telemóvel, fecho de visitas em equipa, calendário admin e preparação no armazém — sem alterar o painel CEO.",
    highlights: [
      "Assistência em visita de equipa: só o técnico master vê o ecrã de fecho da visita.",
      "PWA com melhor cache offline; ditado no iPhone com extensão de áudio correta.",
      "Medições bloqueadas pelo armazém deixam de repetir envio na fila offline.",
      "Calendário Admin inclui visitas em que o técnico é assistente; agendamento evita tarefa órfã no CRM.",
      "Armazém: contadores atualizam ao marcar peças; pesquisa e tecido/ref nos cartões.",
    ],
  },
  {
    id: "2026-12-03-cor-unica-tecnico-mapa",
    date: "2026-12-03",
    system: "app",
    category: "melhoria",
    audience: ["todos"],
    title: "Cada técnico com uma cor própria no mapa",
    summary:
      "As bolinhas dos técnicos no mapa e nos filtros deixam de ficar parecidas. Cada técnico da lista recebe uma cor diferente.",
    highlights: [
      "Dois técnicos já não partilham o mesmo azul ou o mesmo laranja.",
      "O verde continua só para visitas ainda sem técnico.",
    ],
  },
  {
    id: "2026-12-03-notas-rascunho-telemovel-visivel",
    date: "2026-12-03",
    system: "app",
    category: "melhoria",
    audience: ["tecnicos", "admin"],
    title: "Notas da obra: o técnico vê quando ficou no telemóvel",
    summary:
      "Ao escrever notas gerais, a app mostra que o texto ficou guardado no telemóvel. O escritório só recebe a ficha quando tocares Guardar medições.",
    highlights: [
      "Debaixo das notas aparece a hora em que ficou no telemóvel.",
      "Continua a ser preciso Guardar medições para o escritório ver na ficha.",
    ],
  },
  {
    id: "2026-12-03-notas-gerais-obra-gravar-tecnico",
    date: "2026-12-03",
    system: "app",
    category: "correcao",
    audience: ["tecnicos", "admin"],
    title: "Notas gerais da obra passam a gravar de verdade",
    summary:
      "Corrigido o envio das notas gerais: ao guardar medições no telemóvel a nota já fica na ficha do escritório (não se perdia mais no caminho).",
    highlights: [
      "Depois de Guardar medições, abre a ficha em Medições e vê o bloco Notas gerais da obra.",
      "Se já tinhas escrito uma nota e não aparecia, volta a guardar a ficha.",
    ],
  },
  {
    id: "2026-12-03-notas-gerais-obra-medicoes",
    date: "2026-12-03",
    system: "app",
    category: "novidade",
    audience: ["tecnicos", "admin", "armazem"],
    title: "Notas gerais da obra nas medições",
    summary:
      "No fim das medições, depois de adicionar produtos, o técnico pode escrever ou ditar apontamentos da obra inteira. Essas notas aparecem na ficha, no PDF e no Excel.",
    highlights: [
      "Campo extra no fim da visita de Tirar Medidas (texto ou microfone).",
      "O escritório vê as notas ao abrir a ficha e nas exportações.",
    ],
  },
  {
    id: "2026-12-03-atualizacoes-tipo-funcao-ou-bug",
    date: "2026-12-03",
    system: "app",
    category: "melhoria",
    audience: ["todos", "tecnicos", "admin", "armazem"],
    title: "Atualizações: nova função, melhoria ou correção (bug)",
    summary:
      "No painel Atualizações cada entrada mostra claramente se é função nova, melhoria ou correção de bug, agrupadas por tipo e com filtro.",
    highlights: [
      "Etiqueta a cores: Nova função, Melhoria ou Correção (bug).",
      "Filtro rápido para ver só bugs ou só funções novas.",
    ],
  },
  {
    id: "2026-12-03-nome-personalizado-nao-fecha-produto",
    date: "2026-12-03",
    system: "app",
    category: "correcao",
    audience: ["tecnicos", "admin"],
    title: "Medidas: ponto 1 (Produto) aberto por defeito",
    summary:
      "Ao abrir as medições ou adicionar um estore novo, o ponto 1 fica aberto (nome e tipo). Já não salta sozinho para o ponto 2 nem fecha ao escrever o nome.",
    highlights: [
      "Começas sempre pelo produto; material e janelas abres quando quiseres.",
      "Escrever o nome personalizado já não fecha o cartão.",
    ],
  },
  {
    id: "2026-11-27-email-semanal-n8n",
    date: "2026-11-27",
    system: "app",
    category: "novidade",
    audience: ["admin"],
    title: "E-mail semanal de Atualizações (n8n)",
    summary:
      "A app expõe um resumo HTML das novidades para o n8n enviar por e-mail à equipa, com base no mesmo registo do painel Atualizações.",
    highlights: [
      "API GET /api/changelog/digest com segredo partilhado (n8n).",
      "Workflow de teste para novembro em docs/n8n — produção: segunda-feira, toda a equipa do CRM.",
    ],
  },
  {
    id: "2026-11-27-atualizacoes-sininho",
    date: "2026-11-27",
    system: "app",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin", "armazem"],
    title: "Atualizações no sininho da app",
    summary:
      "Quando sai uma novidade no registo de Atualizações, recebes um aviso no sininho e um toast com atalho para ver o que mudou.",
    highlights: [
      "Cartão «Atualizações» no centro de avisos — tocar abre sempre o painel de novidades.",
      "Técnico e Admin operacional recebem o aviso; o conteúdo respeita o teu perfil.",
      "Cada deploy com entrada nova em Atualizações volta a avisar até leres.",
    ],
  },
  {
    id: "2026-11-27-atualizacoes-por-perfil",
    date: "2026-11-27",
    system: "app",
    category: "melhoria",
    audience: ["todos", "tecnicos", "admin", "armazem"],
    title: "Atualizações filtradas por perfil",
    summary:
      "Cada pessoa vê só as novidades relevantes para o seu papel. Avisos só para Admin ou para o painel executivo não aparecem nos outros perfis.",
    highlights: [
      "Técnico, armazém e Member: novidades da sua área e do «todos».",
      "Admin principal: inclui entradas marcadas só para Admin.",
    ],
  },
  {
    id: "2026-11-27-atualizacoes-painel-executivo",
    date: "2026-11-27",
    system: "app",
    category: "melhoria",
    audience: ["ceo", "admin"],
    title: "Atualizações: vista executiva completa",
    summary:
      "No painel CEO e no Admin principal, o histórico de Atualizações inclui entradas reservadas à gestão executiva que o terreno e a equipa operacional não veem.",
    highlights: [
      "Entradas marcadas só para o painel executivo ou para Admin ficam ocultas nos outros perfis.",
      "Texto e contador «Novo» calculados apenas sobre o que cada perfil pode ver.",
    ],
  },
  {
    id: "2026-11-27-menu-atualizacoes",
    date: "2026-11-27",
    system: "app",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin", "armazem"],
    title: "Menu Atualizações na app",
    summary:
      "Novo painel com o histórico completo de novidades e correções da App Técnicos e do Twenty CRM. Funciona offline e avisa quando há registos por ler.",
    highlights: [
      "Acesso no menu de todos os perfis com indicação «Novo».",
      "Filtros por App, Twenty ou tudo, com pesquisa por palavra.",
      "Lembra o que já leu mesmo depois de terminar sessão.",
    ],
  },
  {
    id: "2026-11-27-equipas-multi-tecnico",
    date: "2026-11-27",
    system: "both",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin"],
    title: "Equipas multi-técnico (Master + auxiliares)",
    summary:
      "Visitas podem ter um técnico principal e auxiliares atribuídos. Auxiliares veem a visita e os extras em modo só leitura com aviso claro.",
    highlights: [
      "Técnico principal (Master) e auxiliares refletidos no CRM e no mapa do escritório.",
      "Auxiliares têm aviso na ficha e não alteram serviços extra criados no local.",
    ],
  },
  {
    id: "2026-11-27-updates-v6-mapa-notificacoes-impresso",
    date: "2026-11-27",
    system: "both",
    category: "melhoria",
    audience: ["admin", "tecnicos", "armazem"],
    title: "V6: Reagendar no mapa, WhatsApp, sininho e Impresso",
    summary:
      "Atualização operacional (V6) com reagendamento direto no mapa, botão de WhatsApp nos contactos, sininho mais limpo e estado «Impresso» nas medições.",
    highlights: [
      "Reagendar visita no mapa sem precisar de cancelar; botão WhatsApp abre logo o chat.",
      "Pesquisa de cliente no Novo serviço mostra telefone, e-mail, NIF e morada.",
      "Sininho sem falsos avisos de dias passados; filtros «Só por ler» e «Limpar lidos».",
      "Medições com marcação «Impresso / Por imprimir» para orientar orçamentos.",
      "Legenda do mapa mais descritiva com cores de cada técnico.",
    ],
  },
  {
    id: "2026-11-27-correcoes-v6-cancelamento-david",
    date: "2026-11-27",
    system: "both",
    category: "correcao",
    audience: ["admin", "tecnicos"],
    title: "V6: Correção cancelamento de medições e nomes de técnicos",
    summary:
      "Corrigidos bugs no cancelamento de Tirar Medidas / Retificação e unificado o nome do técnico David com os serviços anteriores.",
    highlights: [
      "Pedidos de Tirar Medidas ou Retificação cancelados já voltam a aparecer no mapa.",
      "Corrigido o nome duplicado de técnico e associados os serviços antigos ao registo certo.",
    ],
  },
  {
    id: "2026-11-24-montante-reparacao-iva",
    date: "2026-11-24",
    system: "both",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin"],
    title: "V5: Montante da reparação com IVA 23%",
    summary:
      "Ao fechar uma visita ou registar uma reparação extra no local, o técnico pode indicar o valor cobrado (sem IVA). A app calcula o IVA e grava no Twenty CRM e numa nota de cópia de segurança.",
    highlights: [
      "Valor vai direto para o campo Montante no CRM (deixa de aparecer «Sob orçamento»).",
      "Confirmação e edição antes de gravar, incluindo em reparações extra no local.",
      "Valor visível no painel Comercial do escritório e na lista de extras da visita.",
    ],
  },
  {
    id: "2026-11-24-updates-v5-campo-admin-orcamentacao",
    date: "2026-11-24",
    system: "app",
    category: "melhoria",
    audience: ["todos", "tecnicos", "admin"],
    title: "V5: Melhorias no terreno, painel admin e orçamentação",
    summary:
      "Pacote grande de usabilidade para técnicos no telemóvel, operações no painel e orçamentação das fichas de medição.",
    highlights: [
      "Técnicos: ficha de medidas em instalação (só leitura), notas offline, botões Telefone/WhatsApp maiores, memória Waze/Google Maps e botão «Hoje».",
      "Admin: cartões da Home abrem filtros certos, pesquisa global (NSI/NIF/telefone), copiar contactos e sininho só marca lido ao abrir.",
      "Orçamentação: barra fixa com totais ao vivo, avisos de preços por guardar e filtros «Por orçamentar / Com preço».",
    ],
  },
  {
    id: "2026-11-24-correcoes-v5-medicoes-fila-fotos",
    date: "2026-11-24",
    system: "app",
    category: "correcao",
    audience: ["tecnicos"],
    title: "V5: Correções em medições, fila offline e fotos",
    summary:
      "Resolvidos bugs que bloqueavam o fecho de visitas no terreno quando havia medições especiais, vários serviços ou fotos sem rede.",
    highlights: [
      "Medições de vão e claraboia (skylight) já contam para permitir concluir a visita.",
      "Vários serviços de medição na mesma visita deixaram de se sobrepor na fila offline.",
      "Câmara e galeria separadas; fotos com erro ficam na fila para repetir ou descartar.",
    ],
  },
  {
    id: "2026-11-23-updates-v4-windows-pdf-avaliacoes",
    date: "2026-11-23",
    system: "both",
    category: "novidade",
    audience: ["todos", "tecnicos", "admin", "armazem"],
    title: "V4: Notificações Windows, PDF vertical e avaliações no histórico",
    summary:
      "Alertas de agenda diretamente no Windows, dados do cliente completos nas medições com PDF vertical e estrelas do cliente visíveis no histórico.",
    highlights: [
      "Notificações no Windows permitem receber avisos de visitas mesmo com a app minimizada.",
      "Dados do cliente (nome, morada, telefone) incluídos na ficha de medições, PDF e Excel.",
      "Nova exportação em PDF Vertical além do PDF Horizontal e Excel.",
      "Estrelas e comentário do cliente visíveis no histórico e nos detalhes do serviço (CRM só leitura fora de Admin).",
    ],
  },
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
      "Fotos e ficheiros anexados no CRM/App passam a ficar acessíveis ao técnico na ficha.",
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
];

export const CHANGELOG_ENTRIES: ChangelogEntry[] = [
  ...CHANGELOG_ENTRIES_RECENT,
  ...CHANGELOG_ENTRIES_ARCHIVE,
];

export const CHANGELOG_NEWEST_ID = CHANGELOG_ENTRIES[0]?.id ?? "";
