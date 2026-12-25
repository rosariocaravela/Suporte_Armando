import { useEffect, useState, type FormEvent } from "react";
import type { DemoAppointment, DemoFlowerOrder, DemoStockProduct } from "@shared/types";
import { demoService } from "../services/demoService";
import { formatMoney } from "../../../utils/format";
import { useApp } from "../../../context/AppContext";
import "../../../applications.css";

const appNames: Record<string, string> = {
  stock: "Papelaria+",
  calendar: "Dia a Dia",
  website: "Florir",
};

const fallbackStock: DemoStockProduct[] = [
  {
    id: 1,
    code: "PAP-001",
    name: "Caderno A5 pautado",
    category: "Papelaria",
    stock: 42,
    price: 3.5,
  },
  {
    id: 2,
    code: "PAP-002",
    name: "Caneta azul · caixa 12",
    category: "Escrita",
    stock: 18,
    price: 4.8,
  },
  {
    id: 3,
    code: "PAP-003",
    name: "Resma de papel A4",
    category: "Impressão",
    stock: 7,
    price: 6.9,
  },
  {
    id: 4,
    code: "PAP-004",
    name: "Pasta de arquivo",
    category: "Organização",
    stock: 26,
    price: 2.4,
  },
];

const fallbackAppointments: DemoAppointment[] = [
  {
    id: 1,
    dayNum: 12,
    timeSlot: "09:00",
    title: "Preparar encomendas",
    clientName: "Organização da loja",
  },
  {
    id: 2,
    dayNum: 12,
    timeSlot: "11:30",
    title: "Reunião com fornecedor",
    clientName: "Papel & Companhia",
  },
  {
    id: 3,
    dayNum: 12,
    timeSlot: "15:00",
    title: "Entrega de material",
    clientName: "Centro de formação",
  },
  {
    id: 4,
    dayNum: 13,
    timeSlot: "10:00",
    title: "Verificação de stock",
    clientName: "Tarefa interna",
  },
];

const fallbackOrders: DemoFlowerOrder[] = [
  {
    id: "FL-1042",
    clientName: "Mariana S.",
    item: "Ramo de flores da época",
    dateLabel: "12 out · 10:30",
    status: "Em preparação",
    price: 28,
  },
  {
    id: "FL-1041",
    clientName: "João M.",
    item: "Arranjo de mesa",
    dateLabel: "12 out · 14:00",
    status: "A entregar",
    price: 45,
  },
  {
    id: "FL-1040",
    clientName: "Sofia A.",
    item: "Ramo de rosas",
    dateLabel: "12 out · 09:00",
    status: "Entregue",
    price: 32,
  },
];

export function ApplicationPreview({ type }: { type: string }) {
  return (
    <div
      className={`application-preview theme-${type}`}
      role="img"
      aria-label={`Mockup da aplicação ${appNames[type] || "Demo"}`}
    >
      <div className="preview-window" inert>
        <ApplicationPanel type={type} preview />
      </div>
      <span className="preview-caption">
        INTERFACE INTERATIVA <span>PERSISTIDA EM MYSQL</span>
      </span>
    </div>
  );
}

function ApplicationPanel({ type, preview = false }: { type: string; preview?: boolean }) {
  const { showToast } = useApp();
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [day, setDay] = useState(12);
  const [stockItems, setStockItems] = useState<DemoStockProduct[]>(fallbackStock);
  const [appointments, setAppointments] = useState<DemoAppointment[]>(fallbackAppointments);
  const [orders, setOrders] = useState<DemoFlowerOrder[]>(fallbackOrders);
  const [orderFilter, setOrderFilter] = useState("Todas");
  const [notice, setNotice] = useState("");
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(false);

  async function loadDemoData() {
    try {
      const state = await demoService.getState();
      if (state.stock.length) setStockItems(state.stock);
      if (state.appointments.length) setAppointments(state.appointments);
      if (state.orders.length) setOrders(state.orders);
    } catch {
      // Keep fallback data in preview if API isn't ready
    }
  }

  useEffect(() => {
    if (!preview) {
      loadDemoData();
    }
  }, [preview]);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = stockItems.reduce((sum, p) => sum + p.price * (cart[p.code] || 0), 0);
  const totalUnits = stockItems.reduce((sum, p) => sum + p.stock, 0);
  const lowStockCount = stockItems.filter((p) => p.stock < 10).length;

  async function handleCheckout() {
    if (!cartCount || busy) return;
    setBusy(true);
    try {
      const items = Object.entries(cart)
        .filter(([, q]) => q > 0)
        .map(([code, quantity]) => ({ code, quantity }));
      const res = await demoService.checkoutStock(items);
      setStockItems(res.stock);
      setCart({});
      setNotice(`Venda de ${formatMoney(total)} registada no MySQL e stock atualizado.`);
      showToast("Venda registada na base de dados de demonstração.", "success");
    } catch (err) {
      setNotice((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function addAppointment(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const timeSlot = String(data.get("time"));
    const title = String(data.get("title"));
    setBusy(true);
    try {
      const res = await demoService.createAppointment({
        dayNum: day,
        timeSlot,
        title,
        clientName: "Tarefa registada",
      });
      setAppointments(res.appointments);
      setAdding(false);
      form.reset();
      setNotice("Compromisso guardado no MySQL.");
      showToast("Compromisso guardado na agenda.", "success");
    } catch (err) {
      setNotice((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function advanceOrder(orderId: string) {
    setBusy(true);
    try {
      const res = await demoService.advanceOrder(orderId);
      setOrders(res.orders);
      setNotice(`Estado da encomenda ${orderId} atualizado no MySQL.`);
      showToast(`Encomenda ${orderId} atualizada.`, "success");
    } catch (err) {
      setNotice((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function resetDemo() {
    setBusy(true);
    try {
      await demoService.reset();
      await loadDemoData();
      setCart({});
      setNotice("Dados de demonstração repostos para o estado inicial.");
      showToast("Dados de exemplo repostos.", "info");
    } catch (err) {
      setNotice((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={`sample-app sample-${type}`}>
      <aside className="sample-sidebar">
        <div className="sample-brand">
          <span>{type === "stock" ? "P+" : type === "calendar" ? "dd" : "f."}</span>
          {appNames[type]}
        </div>
        <small>ESPAÇO DE TRABALHO</small>
        <span className="sample-nav-item selected">
          {type === "stock"
            ? "Produtos & vendas"
            : type === "calendar"
              ? "A minha agenda"
              : "Encomendas"}
        </span>
        {!preview && (
          <button type="button" className="sample-reset-btn" onClick={resetDemo} disabled={busy}>
            ↻ Repor dados iniciais
          </button>
        )}
        <div className="sample-sidebar-bottom">
          <span className="sample-avatar">AD</span>
          <div>
            Ana · Demonstração<small>Ligado ao MySQL</small>
          </div>
        </div>
      </aside>
      <div className="sample-main">
        <header className="sample-topbar">
          <span>
            {type === "stock"
              ? "Papelaria Horizonte"
              : type === "calendar"
                ? "O meu negócio"
                : "Atelier de flores"}
          </span>
          <span>
            Outubro 2026 <b>AD</b>
          </span>
        </header>
        <div className="sample-body">
          <div className="sample-heading">
            <div>
              <small>UM DIA MAIS ORGANIZADO</small>
              <h2>
                {type === "stock"
                  ? "Produtos & vendas"
                  : type === "calendar"
                    ? "A sua agenda, em dia."
                    : "Pequenos gestos. Boas entregas."}
              </h2>
              <p>
                {type === "stock"
                  ? "Tudo o que precisa para acompanhar a sua papelaria."
                  : type === "calendar"
                    ? "Compromissos e tarefas, sem perder o fio ao dia."
                    : "Acompanhe cada encomenda, do pedido à entrega."}
              </p>
            </div>
            <span className="sample-live">MySQL Live</span>
          </div>

          <div className="sample-stats">
            {(type === "stock"
              ? [
                  ["Stock total", String(totalUnits), "unidades disponíveis"],
                  ["Na venda atual", String(cartCount), "artigos selecionados"],
                  ["Stock reduzido", String(lowStockCount), "produto(s) abaixo de 10 un."],
                ]
              : type === "calendar"
                ? [
                    [
                      "Compromissos",
                      String(appointments.filter((a) => a.dayNum === day).length),
                      `para ${day} de outubro`,
                    ],
                    ["Organização", "Pessoal", "um espaço para o seu dia"],
                    ["Persistência", "MySQL", "dados guardados na BD"],
                  ]
                : [
                    ["Encomendas", String(orders.length), "registadas no sistema"],
                    [
                      "Por entregar",
                      String(orders.filter((o) => o.status !== "Entregue").length),
                      "a acompanhar",
                    ],
                    [
                      "Valor dos pedidos",
                      formatMoney(orders.reduce((s, o) => s + o.price, 0)),
                      "total do dia",
                    ],
                  ]
            ).map(([label, value, detail]) => (
              <div key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
                <small>{detail}</small>
              </div>
            ))}
          </div>

          {type === "stock" ? (
            <section className="sample-surface">
              <div className="sample-surface-heading">
                <h3>
                  O seu catálogo <span>{stockItems.length} produtos</span>
                </h3>
                <input
                  aria-label="Pesquisar produtos"
                  placeholder="Pesquisar produto…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="sample-table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Produto</th>
                      <th>Categoria</th>
                      <th>Stock</th>
                      <th>Preço</th>
                      <th>Venda</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stockItems
                      .filter((p) =>
                        `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase()),
                      )
                      .map((p) => (
                        <tr key={p.code}>
                          <td>
                            <b>{p.name}</b>
                            <small>{p.code}</small>
                          </td>
                          <td>{p.category}</td>
                          <td>
                            <span className={p.stock < 10 ? "sample-tag amber" : "sample-tag"}>
                              {p.stock} un.
                            </span>
                          </td>
                          <td>{formatMoney(p.price)}</td>
                          <td>
                            <button
                              type="button"
                              className="sample-add"
                              disabled={(cart[p.code] || 0) >= p.stock}
                              onClick={() => {
                                setCart({ ...cart, [p.code]: (cart[p.code] || 0) + 1 });
                                setNotice("");
                              }}
                            >
                              + Adicionar{cart[p.code] ? ` (${cart[p.code]})` : ""}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
                {stockItems.filter((p) =>
                  `${p.name} ${p.category}`.toLowerCase().includes(search.toLowerCase()),
                ).length === 0 && <p className="sample-empty">Nenhum produto encontrado.</p>}
              </div>
              <div className="sample-sale">
                <div>
                  <small>VENDA NO BALCÃO</small>
                  <strong>
                    {formatMoney(total)} <span>· {cartCount} artigos</span>
                  </strong>
                </div>
                <button type="button" disabled={!cartCount || busy} onClick={handleCheckout}>
                  {busy ? "A registar…" : "Concluir venda →"}
                </button>
              </div>
            </section>
          ) : type === "calendar" ? (
            <section className="sample-surface">
              <div className="sample-surface-heading">
                <h3>Outubro 2026</h3>
                <button
                  type="button"
                  className="sample-action"
                  onClick={() => {
                    setAdding(!adding);
                    setNotice("");
                  }}
                >
                  {adding ? "Cancelar" : "+ Nova tarefa"}
                </button>
              </div>
              <div className="sample-days">
                {["Seg", "Ter", "Qua", "Qui", "Sex"].map((label, i) => (
                  <button
                    type="button"
                    key={label}
                    className={day === i + 12 ? "selected" : ""}
                    onClick={() => {
                      setDay(i + 12);
                      setNotice("");
                    }}
                  >
                    <small>{label}</small>
                    <b>{i + 12}</b>
                  </button>
                ))}
              </div>
              {adding && (
                <form className="sample-task-form" onSubmit={addAppointment}>
                  <label>
                    Descrição
                    <input
                      name="title"
                      placeholder="Ex.: Rever encomendas"
                      required
                      maxLength={80}
                    />
                  </label>
                  <label>
                    Hora
                    <input name="time" type="time" required />
                  </label>
                  <button className="sample-action" disabled={busy}>
                    {busy ? "A guardar…" : "Adicionar tarefa"}
                  </button>
                </form>
              )}
              <div className="sample-tasks">
                {appointments
                  .filter((a) => a.dayNum === day)
                  .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot))
                  .map((a) => (
                    <div key={a.id}>
                      <time>{a.timeSlot}</time>
                      <span />
                      <div>
                        <h4>{a.title}</h4>
                        <p>{a.clientName}</p>
                      </div>
                      <span className="sample-tag">Agendado</span>
                    </div>
                  ))}
                {!appointments.some((a) => a.dayNum === day) && (
                  <p className="sample-empty">Um dia livre. Adicione a sua primeira tarefa.</p>
                )}
              </div>
            </section>
          ) : (
            <section className="sample-surface">
              <div className="sample-surface-heading">
                <h3>Encomendas de hoje</h3>
                <select
                  aria-label="Filtrar encomendas"
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value)}
                >
                  {["Todas", "Em preparação", "A entregar", "Entregue"].map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div className="sample-orders">
                {orders
                  .filter((o) => orderFilter === "Todas" || o.status === orderFilter)
                  .map((o) => (
                    <article key={o.id}>
                      <div className="flower-thumb" aria-hidden="true">
                        ✳
                      </div>
                      <div>
                        <small>
                          {o.id} · {o.clientName}
                        </small>
                        <h4>{o.item}</h4>
                        <p>
                          {o.dateLabel} · {formatMoney(o.price)}
                        </p>
                      </div>
                      <div>
                        <span
                          className={`sample-tag ${o.status === "Em preparação" ? "amber" : ""}`}
                        >
                          {o.status}
                        </span>
                        {o.status !== "Entregue" && (
                          <button
                            type="button"
                            className="sample-add"
                            disabled={busy}
                            onClick={() => advanceOrder(o.id)}
                          >
                            {o.status === "Em preparação"
                              ? "Preparar entrega →"
                              : "Marcar entregue ✓"}
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                {!orders.some((o) => orderFilter === "Todas" || o.status === orderFilter) && (
                  <p className="sample-empty">Nenhuma encomenda neste estado.</p>
                )}
              </div>
            </section>
          )}
          {!preview && (
            <p className="sample-disclosure">
              Esta demonstração interativa está ligada em tempo real ao MySQL. Pode testar
              alterações e repor os dados iniciais a qualquer momento.
            </p>
          )}
          {notice && (
            <p className="sample-notice" role="status">
              {notice}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ApplicationDemo({ type, name, id }: { type: string; name: string; id: string }) {
  return (
    <section className="demo-page">
      <div className="container">
        <div className="demo-page-heading">
          <div>
            <div className="eyebrow">EXPERIMENTE ANTES DE IMAGINAR O SEU</div>
            <h1>
              {name} <span>/ demonstração interativa</span>
            </h1>
          </div>
          <a className="text-link" href={`#/projeto/${id}`}>
            ← Voltar ao projeto
          </a>
        </div>
        <ApplicationPanel type={type} />
        <div className="demo-bottom">
          <p>Gostava de uma aplicação assim para o seu negócio?</p>
          <a className="button button-primary" href="#/solicitar?servico=sistemas-gestao">
            Quero uma solução semelhante →
          </a>
        </div>
      </div>
    </section>
  );
}
