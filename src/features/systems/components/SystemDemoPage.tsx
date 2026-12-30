import {
  Activity,
  BadgeCheck,
  CalendarClock,
  CreditCard,
  Headset,
  LayoutDashboard,
  Package,
  Receipt,
  Store,
  Users,
  type LucideIcon,
} from "lucide-react";
import { LinkButton, PageIntro } from "../../../components/shared/Icons";
import { CTA } from "../../../components/shared/SharedSections";

type SystemDemo = {
  title: string;
  description: string;
  icon: LucideIcon;
  subtitle: string;
  stats: { label: string; value: string; note: string; icon: LucideIcon }[];
  rowsTitle: string;
  rowsDescription: string;
  rows: {
    primary: string;
    secondary: string;
    context: string;
    status: string;
    tone: "blue" | "green" | "amber";
    updated: string;
  }[];
  insightTitle: string;
  insightDescription: string;
  insights: { label: string; value: string; progress: number }[];
  navigation: { label: string; icon: LucideIcon }[];
};

const SYSTEM_DEMOS: Record<string, SystemDemo> = {
  "atendimento-cliente": {
    title: "Atendimento ao Cliente",
    description:
      "Gestão de clientes, solicitações, suporte e acompanhamento de atendimentos num só lugar.",
    icon: Headset,
    subtitle: "Acompanhe solicitações e mantenha cada cliente informado.",
    stats: [
      { label: "Atendimentos hoje", value: "24", note: "+ 4 esta semana", icon: Headset },
      { label: "A aguardar", value: "06", note: "2 com prioridade", icon: CalendarClock },
      { label: "Dentro do prazo", value: "92%", note: "Meta: 90%", icon: Activity },
      { label: "Resolvidos hoje", value: "18", note: "Acompanhamento ativo", icon: BadgeCheck },
    ],
    rowsTitle: "Atendimentos recentes",
    rowsDescription: "Pedidos de exemplo para demonstrar o acompanhamento.",
    rows: [
      {
        primary: "Acesso à conta",
        secondary: "Pedido #AT-2048 · Cliente de demonstração",
        context: "Equipa de suporte",
        status: "Em curso",
        tone: "blue",
        updated: "há 10 min",
      },
      {
        primary: "Configuração de email",
        secondary: "Pedido #AT-2047 · Cliente de demonstração",
        context: "Atribuir técnico",
        status: "A aguardar",
        tone: "amber",
        updated: "há 32 min",
      },
      {
        primary: "Falha na impressão",
        secondary: "Pedido #AT-2046 · Cliente de demonstração",
        context: "Equipa de suporte",
        status: "Resolvido",
        tone: "green",
        updated: "há 1 h",
      },
    ],
    insightTitle: "Qualidade do atendimento",
    insightDescription: "Indicadores ilustrativos do período atual.",
    insights: [
      { label: "Pedidos dentro do prazo", value: "92%", progress: 92 },
      { label: "Resolução no primeiro contacto", value: "78%", progress: 78 },
      { label: "Satisfação dos clientes", value: "96%", progress: 96 },
    ],
    navigation: [
      { label: "Visão geral", icon: LayoutDashboard },
      { label: "Atendimentos", icon: Headset },
      { label: "Clientes", icon: Users },
      { label: "Relatórios", icon: Activity },
    ],
  },
  "loja-venda": {
    title: "Loja de Venda",
    description: "Gestão de produtos, vendas, stock e acompanhamento de pedidos num único sistema.",
    icon: Store,
    subtitle: "Consulte pedidos, acompanhe o stock e organize as vendas.",
    stats: [
      { label: "Vendas hoje", value: "48", note: "Registos de exemplo", icon: Receipt },
      {
        label: "Pedidos pendentes",
        value: "07",
        note: "3 prontos para envio",
        icon: CalendarClock,
      },
      { label: "Produtos ativos", value: "132", note: "Catálogo organizado", icon: Package },
      { label: "Stock regular", value: "96%", note: "4 itens a rever", icon: BadgeCheck },
    ],
    rowsTitle: "Pedidos recentes",
    rowsDescription: "Pedidos de exemplo para demonstrar o fluxo de venda.",
    rows: [
      {
        primary: "Pedido #VD-2048",
        secondary: "Cliente de demonstração · 3 artigos",
        context: "Separação",
        status: "A preparar",
        tone: "blue",
        updated: "há 8 min",
      },
      {
        primary: "Pedido #VD-2047",
        secondary: "Cliente de demonstração · 1 artigo",
        context: "Expedição",
        status: "Pronto",
        tone: "green",
        updated: "há 26 min",
      },
      {
        primary: "Pedido #VD-2046",
        secondary: "Cliente de demonstração · 5 artigos",
        context: "Pagamento",
        status: "A aguardar",
        tone: "amber",
        updated: "há 45 min",
      },
    ],
    insightTitle: "Visão do catálogo",
    insightDescription: "Resumo ilustrativo de produtos e stock.",
    insights: [
      { label: "Produtos disponíveis", value: "96%", progress: 96 },
      { label: "Pedidos preparados", value: "74%", progress: 74 },
      { label: "Produtos a repor", value: "06", progress: 24 },
    ],
    navigation: [
      { label: "Visão geral", icon: LayoutDashboard },
      { label: "Vendas", icon: Receipt },
      { label: "Produtos e stock", icon: Package },
      { label: "Clientes", icon: Users },
    ],
  },
  assinaturas: {
    title: "Plataforma de Assinaturas",
    description:
      "Gestão de planos, subscrições, pagamentos e clientes com acompanhamento centralizado.",
    icon: CreditCard,
    subtitle: "Gira planos e acompanhe o estado das subscrições.",
    stats: [
      { label: "Assinaturas ativas", value: "218", note: "+ 12 este mês", icon: CreditCard },
      { label: "Novas subscrições", value: "12", note: "Neste mês", icon: Users },
      { label: "Pagamentos em dia", value: "96%", note: "Dados de demonstração", icon: BadgeCheck },
      {
        label: "Renovações próximas",
        value: "09",
        note: "Nos próximos 7 dias",
        icon: CalendarClock,
      },
    ],
    rowsTitle: "Subscrições recentes",
    rowsDescription: "Registos de exemplo para demonstrar o acompanhamento dos planos.",
    rows: [
      {
        primary: "Cliente #CL-1098",
        secondary: "Registo de demonstração",
        context: "Plano Profissional",
        status: "Ativa",
        tone: "green",
        updated: "Renova em 2 dias",
      },
      {
        primary: "Cliente #CL-1097",
        secondary: "Registo de demonstração",
        context: "Plano Essencial",
        status: "Pagamento pendente",
        tone: "amber",
        updated: "Renova em 5 dias",
      },
      {
        primary: "Cliente #CL-1096",
        secondary: "Registo de demonstração",
        context: "Plano Profissional",
        status: "Ativa",
        tone: "green",
        updated: "Renova em 8 dias",
      },
    ],
    insightTitle: "Planos de subscrição",
    insightDescription: "Distribuição ilustrativa de clientes por plano.",
    insights: [
      { label: "Plano Essencial", value: "124 clientes", progress: 68 },
      { label: "Plano Profissional", value: "86 clientes", progress: 47 },
      { label: "Renovações concluídas", value: "88%", progress: 88 },
    ],
    navigation: [
      { label: "Visão geral", icon: LayoutDashboard },
      { label: "Subscrições", icon: CreditCard },
      { label: "Planos", icon: Receipt },
      { label: "Clientes", icon: Users },
    ],
  },
};

export function getSystemDemoTitle(id: string) {
  return SYSTEM_DEMOS[id]?.title;
}

export function SystemDemoPage({ id }: { id: string }) {
  const demo = SYSTEM_DEMOS[id];

  if (!demo) {
    return (
      <section className="container not-found">
        <div className="eyebrow">404 / SISTEMA NÃO ENCONTRADO</div>
        <h1>Não encontrámos a demonstração solicitada.</h1>
        <LinkButton to="portfolio">Ver portfólio</LinkButton>
      </section>
    );
  }

  const SystemIcon = demo.icon;

  return (
    <>
      <PageIntro eyebrow="DEMONSTRAÇÃO DO SISTEMA" title={demo.title}>
        {demo.description}
      </PageIntro>

      <section className="container system-demo-section">
        <div className="system-demo-window">
          <header className="system-demo-topbar">
            <div className="system-demo-brand">
              <span className="system-demo-brand-icon">
                <SystemIcon size={20} aria-hidden="true" />
              </span>
              <div>
                <strong>{demo.title}</strong>
                <span>Suporte-Trabalhos</span>
              </div>
            </div>
            <span className="system-demo-label">Demonstração · Dados ilustrativos</span>
          </header>

          <div className="system-demo-layout">
            <aside className="system-demo-sidebar" aria-label="Navegação ilustrativa">
              <span className="system-demo-sidebar-heading">ESPAÇO DE TRABALHO</span>
              {demo.navigation.map((item, index) => {
                const NavigationIcon = item.icon;
                return (
                  <span
                    className={`system-demo-nav-item${index === 0 ? " is-current" : ""}`}
                    key={item.label}
                  >
                    <NavigationIcon size={17} aria-hidden="true" />
                    {item.label}
                  </span>
                );
              })}
            </aside>

            <div className="system-demo-content">
              <div className="system-demo-heading">
                <div>
                  <span className="eyebrow">RESUMO DO SISTEMA</span>
                  <h2>Visão geral</h2>
                  <p>{demo.subtitle}</p>
                </div>
                <span className="system-demo-admin">
                  <Users size={16} aria-hidden="true" />
                  Área de gestão
                </span>
              </div>

              <div className="system-demo-stats">
                {demo.stats.map((stat) => {
                  const StatIcon = stat.icon;
                  return (
                    <article className="system-demo-stat" key={stat.label}>
                      <span className="system-demo-stat-icon">
                        <StatIcon size={17} aria-hidden="true" />
                      </span>
                      <span className="system-demo-stat-label">{stat.label}</span>
                      <strong>{stat.value}</strong>
                      <small>{stat.note}</small>
                    </article>
                  );
                })}
              </div>

              <div className="system-demo-panels">
                <section className="system-demo-records">
                  <div className="system-demo-panel-heading">
                    <div>
                      <h3>{demo.rowsTitle}</h3>
                      <p>{demo.rowsDescription}</p>
                    </div>
                    <span>{demo.rows.length} registos</span>
                  </div>
                  <div className="system-demo-table-wrap">
                    <table className="system-demo-table">
                      <thead>
                        <tr>
                          <th>Registo</th>
                          <th>Detalhes</th>
                          <th>Estado</th>
                          <th>Atualizado</th>
                        </tr>
                      </thead>
                      <tbody>
                        {demo.rows.map((row) => (
                          <tr key={row.primary}>
                            <td>
                              <strong>{row.primary}</strong>
                              <small>{row.secondary}</small>
                            </td>
                            <td>{row.context}</td>
                            <td>
                              <span className={`system-demo-status is-${row.tone}`}>
                                {row.status}
                              </span>
                            </td>
                            <td>{row.updated}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>

                <aside className="system-demo-insights">
                  <div className="system-demo-panel-heading">
                    <div>
                      <h3>{demo.insightTitle}</h3>
                      <p>{demo.insightDescription}</p>
                    </div>
                  </div>
                  <div className="system-demo-insight-list">
                    {demo.insights.map((insight) => (
                      <div className="system-demo-insight" key={insight.label}>
                        <div>
                          <span>{insight.label}</span>
                          <strong>{insight.value}</strong>
                        </div>
                        <span
                          className="system-demo-progress"
                          role="meter"
                          aria-label={insight.label}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={insight.progress}
                        >
                          <span style={{ width: `${insight.progress}%` }} />
                        </span>
                      </div>
                    ))}
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>

        <p className="system-demo-disclaimer">
          Esta página apresenta uma demonstração visual com dados de exemplo; não representa uma
          conta real nem regista operações.
        </p>
        <div className="system-demo-action">
          <LinkButton to="solicitar">Solicitar um sistema semelhante</LinkButton>
        </div>
      </section>
      <CTA />
    </>
  );
}
