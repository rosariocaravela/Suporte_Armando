import { useEffect, useState, type FormEvent } from "react";
import type { PriceItem, RequestStatus } from "@shared/types";
import { Icon } from "../../../components/shared/Icons";
import { requestsService } from "../../requests/services/requestsService";
import { useApp } from "../../../context/AppContext";
import { categoryShortLabel, formatDate, formatMoney, STATUS_META } from "../../../utils/format";

const PROGRESS_STEPS: { key: RequestStatus; label: string; minStep: number }[] = [
  { key: "novo", label: "Registado", minStep: 1 },
  { key: "em_analise", label: "Em análise", minStep: 2 },
  { key: "proposta_enviada", label: "Proposta", minStep: 3 },
  { key: "aprovado", label: "Aprovado", minStep: 4 },
  { key: "concluido", label: "Concluído", minStep: 6 },
];

export function WorkspacePage() {
  const {
    user,
    authReady,
    requests,
    notifications,
    prices,
    workspaceLoading,
    logout,
    refreshWorkspace,
    replyRequest,
    updateRequestStatus,
    updateProfile,
    updatePriceItem,
    createPriceItem,
    showToast,
  } = useApp();

  const [view, setView] = useState<"pedidos" | "precos" | "conta">("pedidos");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [replyText, setReplyText] = useState("");
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");
  const [includePrice, setIncludePrice] = useState(false);
  const [sending, setSending] = useState(false);

  // Profile editor state
  const [profileName, setProfileName] = useState(user?.name || "");
  const [profilePhone, setProfilePhone] = useState(user?.phone || "");
  const [savingProfile, setSavingProfile] = useState(false);

  // Admin price table editor state
  const [editingPriceId, setEditingPriceId] = useState<number | null>(null);
  const [draftPrices, setDraftPrices] = useState<Record<number, string>>({});
  const [newPriceName, setNewPriceName] = useState("");
  const [newPriceArea, setNewPriceArea] = useState<PriceItem["area"]>("Assistência");
  const [newPriceValue, setNewPriceValue] = useState("");
  const [newPriceUnit, setNewPriceUnit] = useState("intervenção");

  useEffect(() => {
    if (user) {
      setProfileName(user.name);
      setProfilePhone(user.phone || "");
    }
  }, [user]);

  if (!authReady) {
    return (
      <section className="container account-guard">
        <div className="eyebrow">A CARREGAR SESSÃO</div>
        <h1>A verificar a sua conta…</h1>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="container account-guard">
        <div className="eyebrow">ÁREA RESERVADA</div>
        <h1>Vamos entrar na sua área?</h1>
        <p>
          Inicie sessão para acompanhar os seus pedidos, responder a mensagens e aprovar propostas
          guardadas na base de dados.
        </p>
        <a className="button button-primary" href="#/entrar">
          Entrar ou criar conta →
        </a>
      </section>
    );
  }

  const isAdmin = user.role === "admin";

  const filteredRequests = requests.filter((r) => {
    const matchesStatus = statusFilter === "todos" || r.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.code.toLowerCase().includes(q) ||
      r.serviceName.toLowerCase().includes(q) ||
      r.clientName.toLowerCase().includes(q) ||
      r.clientEmail.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const selected = filteredRequests.find((r) => r.id === selectedId) || filteredRequests[0] || null;

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  async function handleSendReply(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selected || !replyText.trim() || sending) return;

    const parsedAmount = includePrice && quoteAmount ? Number(quoteAmount) : null;
    if (
      isAdmin &&
      includePrice &&
      (!parsedAmount || !Number.isFinite(parsedAmount) || parsedAmount <= 0)
    ) {
      showToast("Indique um valor válido para a proposta.", "error");
      return;
    }

    setSending(true);
    try {
      await replyRequest(selected.id, {
        body: replyText.trim(),
        quotedAmount: isAdmin && includePrice ? parsedAmount : undefined,
        quoteNotes: isAdmin && includePrice && quoteNotes.trim() ? quoteNotes.trim() : undefined,
      });
      setReplyText("");
      setQuoteAmount("");
      setQuoteNotes("");
      setIncludePrice(false);
      showToast(
        isAdmin && parsedAmount
          ? `Proposta de ${formatMoney(parsedAmount)} enviada ao cliente.`
          : "Mensagem enviada com sucesso.",
        "success",
      );
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setSending(false);
    }
  }

  async function openAttachment(requestId: number) {
    const attachmentWindow = window.open();
    if (!attachmentWindow) {
      showToast("Permita a abertura de uma nova janela para ver o anexo.", "error");
      return;
    }

    try {
      const blob = await requestsService.getAttachment(requestId);
      const objectUrl = URL.createObjectURL(blob);
      attachmentWindow.location.replace(objectUrl);
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
    } catch (err) {
      attachmentWindow.close();
      showToast((err as Error).message, "error");
    }
  }

  async function handleStatusChange(nextStatus: RequestStatus, note?: string) {
    if (!selected) return;
    try {
      await updateRequestStatus(selected.id, nextStatus, note);
      showToast(`Estado atualizado para "${STATUS_META[nextStatus].label}".`, "success");
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  }

  async function handleSaveProfile(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateProfile(profileName.trim(), profilePhone.trim() || null);
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleSavePrice(item: PriceItem) {
    const raw = draftPrices[item.id];
    const value = raw === undefined ? item.valueEur : raw === "" ? null : Number(raw);
    if (value !== null && (!Number.isFinite(value) || value < 0)) {
      showToast("Valor inválido.", "error");
      return;
    }
    setEditingPriceId(item.id);
    try {
      await updatePriceItem(item.id, {
        valueEur: value,
        qualifier:
          value === null
            ? "sob orçamento"
            : item.qualifier === "sob orçamento"
              ? "desde"
              : item.qualifier,
      });
    } catch (err) {
      showToast((err as Error).message, "error");
    } finally {
      setEditingPriceId(null);
    }
  }

  async function handleAddPrice(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!newPriceName.trim()) return;
    const val = newPriceValue.trim() ? Number(newPriceValue) : null;
    try {
      await createPriceItem({
        name: newPriceName.trim(),
        area: newPriceArea,
        publicGroup: newPriceArea === "Assistência" ? "Configuração e suporte" : "Software e dados",
        valueEur: val,
        qualifier: val === null ? "sob orçamento" : "desde",
        unit: newPriceUnit.trim() || "serviço",
        showPublic: true,
      });
      setNewPriceName("");
      setNewPriceValue("");
    } catch (err) {
      showToast((err as Error).message, "error");
    }
  }

  return (
    <section className="workspace-page">
      <div className="container workspace-layout">
        <aside className="workspace-sidebar">
          <div className="dashboard-sidebar-brand">
            <span>
              ST<span>_</span>
            </span>
            <div>
              Suporte-Trabalhos
              <small>{isAdmin ? "PAINEL ADMINISTRATIVO" : "ÁREA DO CLIENTE"}</small>
            </div>
          </div>

          <div className="dashboard-sidebar-label">NAVEGAÇÃO</div>

          <button
            type="button"
            className={view === "pedidos" ? "selected" : ""}
            onClick={() => setView("pedidos")}
          >
            Pedidos e mensagens
            <span className="sidebar-count">{requests.length}</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              className={view === "precos" ? "selected" : ""}
              onClick={() => setView("precos")}
            >
              Tabela de preços
            </button>
          )}

          <button
            type="button"
            className={view === "conta" ? "selected" : ""}
            onClick={() => setView("conta")}
          >
            A minha conta
          </button>

          {!isAdmin && (
            <a href="#/solicitar" className="sidebar-cta-link">
              + Novo pedido
            </a>
          )}

          <div className="dashboard-sidebar-footer">
            <span className="sidebar-avatar">{initials || "ST"}</span>
            <div>
              <strong>{user.name}</strong>
              <small>{isAdmin ? "Administrador" : "Cliente"}</small>
            </div>
          </div>
        </aside>

        <div className="workspace-main">
          <div className="workspace-heading">
            <div>
              <div className="eyebrow">
                {isAdmin ? "GESTÃO SUPORTE-TRABALHOS" : "ÁREA DO CLIENTE"}
              </div>
              <h1>{isAdmin ? "Tudo o que precisa, num só lugar." : `Olá, ${user.name}.`}</h1>
              <p>
                {isAdmin
                  ? "Analise pedidos, envie propostas e acompanhe a execução em tempo real."
                  : "Os seus pedidos, mensagens e propostas, guardados na sua conta."}
              </p>
            </div>

            <div className="workspace-top-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={() => refreshWorkspace()}
                disabled={workspaceLoading}
                title="Atualizar dados"
              >
                <Icon name="refresh" size={16} />
                {workspaceLoading ? "A atualizar…" : "Atualizar"}
              </button>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  logout();
                  window.location.hash = "/entrar";
                }}
              >
                Terminar sessão
              </button>
            </div>
          </div>

          <div className="workspace-stats">
            <div>
              <span>Total de pedidos</span>
              <strong>{requests.length}</strong>
            </div>
            <div>
              <span>Em análise / novos</span>
              <strong>
                {requests.filter((r) => ["novo", "em_analise"].includes(r.status)).length}
              </strong>
            </div>
            <div>
              <span>{isAdmin ? "Propostas ativas" : "Propostas recebidas"}</span>
              <strong>{requests.filter((r) => r.quotedAmount !== null).length}</strong>
            </div>
            <div>
              <span>Notificações por ler</span>
              <strong>{notifications.filter((n) => !n.isRead).length}</strong>
            </div>
          </div>

          {view === "conta" ? (
            <div className="workspace-profile">
              <h2>Dados da sua conta</h2>
              <p>
                Atualize o seu nome ou telefone de contacto. As alterações ficam guardadas em MySQL.
              </p>
              <form className="profile-form" onSubmit={handleSaveProfile}>
                <label>
                  Nome completo
                  <input
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    required
                    minLength={2}
                    maxLength={120}
                  />
                </label>
                <label>
                  Email (identificador da conta)
                  <input value={user.email} disabled />
                </label>
                <label>
                  Telefone / WhatsApp
                  <input
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    placeholder="+351 912 000 000"
                    maxLength={32}
                  />
                </label>
                <label>
                  Perfil
                  <input value={isAdmin ? "Administrador" : "Cliente"} disabled />
                </label>
                <button className="button button-primary" type="submit" disabled={savingProfile}>
                  {savingProfile ? "A guardar…" : "Guardar alterações"}
                </button>
              </form>
            </div>
          ) : view === "precos" && isAdmin ? (
            <div className="internal-prices">
              <header>
                <h2>Tabela de preços & catálogo</h2>
                <p>
                  Gerida diretamente em MySQL. Altere valores ou visibilidade pública e clique em
                  Guardar para atualizar o site e os orçamentos rápidos.
                </p>
              </header>

              {(["Assistência", "Desenvolvimento", "Dados"] as const).map((area) => (
                <section key={area}>
                  <h3>
                    {area === "Assistência"
                      ? "Assistência e manutenção informática"
                      : area === "Dados"
                        ? "Dados, indicadores e automatização"
                        : "Desenvolvimento, hospedagem e suporte"}
                  </h3>
                  {prices
                    .filter((item) => item.area === area)
                    .map((item) => {
                      const valStr =
                        draftPrices[item.id] !== undefined
                          ? draftPrices[item.id]
                          : item.valueEur !== null
                            ? String(item.valueEur)
                            : "";
                      return (
                        <div className="price-edit-row" key={item.id}>
                          <div>
                            <strong>{item.name}</strong>
                            <small>
                              Por {item.unit} ·{" "}
                              {item.showPublic ? "Visível no site" : "Apenas interno"}
                            </small>
                          </div>
                          <div className="price-edit-controls">
                            <label className="public-toggle">
                              <input
                                type="checkbox"
                                checked={item.showPublic}
                                onChange={(e) =>
                                  updatePriceItem(item.id, {
                                    valueEur: item.valueEur,
                                    showPublic: e.target.checked,
                                  })
                                }
                              />
                              Público
                            </label>
                            <div className="price-input-wrap">
                              <input
                                aria-label={`Preço de ${item.name}`}
                                type="number"
                                min="0"
                                step=".01"
                                placeholder="Orçamento"
                                value={valStr}
                                onChange={(e) =>
                                  setDraftPrices({ ...draftPrices, [item.id]: e.target.value })
                                }
                              />
                              <span>€</span>
                            </div>
                            <button
                              type="button"
                              className="button-mini"
                              disabled={editingPriceId === item.id}
                              onClick={() => handleSavePrice(item)}
                            >
                              {editingPriceId === item.id ? "…" : "Guardar"}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </section>
              ))}

              <form className="add-price-form" onSubmit={handleAddPrice}>
                <h3>Adicionar novo item à tabela</h3>
                <div className="add-price-grid">
                  <input
                    placeholder="Nome do serviço"
                    value={newPriceName}
                    onChange={(e) => setNewPriceName(e.target.value)}
                    required
                  />
                  <select
                    value={newPriceArea}
                    onChange={(e) => setNewPriceArea(e.target.value as PriceItem["area"])}
                  >
                    <option value="Assistência">Assistência</option>
                    <option value="Desenvolvimento">Desenvolvimento</option>
                    <option value="Dados">Dados</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    step=".01"
                    placeholder="Valor (€) ou vazio"
                    value={newPriceValue}
                    onChange={(e) => setNewPriceValue(e.target.value)}
                  />
                  <input
                    placeholder="Unidade (ex.: projeto)"
                    value={newPriceUnit}
                    onChange={(e) => setNewPriceUnit(e.target.value)}
                  />
                  <button type="submit" className="button button-primary">
                    Adicionar
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="request-workspace">
              <aside className="workspace-request-list">
                <div className="inbox-header">
                  <h2>{isAdmin ? "Caixa de pedidos" : "Os meus pedidos"}</h2>
                  <div className="inbox-search">
                    <Icon name="search" size={15} />
                    <input
                      type="search"
                      placeholder="Filtrar por código ou nome…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                  <select
                    aria-label="Filtrar por estado"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="inbox-filter-select"
                  >
                    <option value="todos">Todos os estados</option>
                    <option value="novo">Novos pedidos</option>
                    <option value="em_analise">Em análise</option>
                    <option value="proposta_enviada">Proposta disponível</option>
                    <option value="aprovado">Aprovados</option>
                    <option value="em_execucao">Em execução</option>
                    <option value="concluido">Concluídos</option>
                  </select>
                </div>

                <div className="inbox-items">
                  {filteredRequests.length === 0 ? (
                    <div className="inbox-empty">
                      <p>Nenhum pedido encontrado.</p>
                      {!isAdmin && (
                        <a href="#/solicitar" className="text-link">
                          Criar novo pedido →
                        </a>
                      )}
                    </div>
                  ) : (
                    filteredRequests.map((r) => {
                      const meta = STATUS_META[r.status] || STATUS_META.novo;
                      return (
                        <button
                          type="button"
                          key={r.id}
                          className={selected?.id === r.id ? "selected" : ""}
                          onClick={() => {
                            setSelectedId(r.id);
                            setReplyText("");
                            setQuoteAmount("");
                            setQuoteNotes("");
                            setIncludePrice(false);
                          }}
                        >
                          <small>
                            {categoryShortLabel(r.category)} · {r.code}
                          </small>
                          <strong>{r.serviceName}</strong>
                          <div className="inbox-item-meta">
                            <span className={`status-pill tone-${meta.tone}`}>{meta.label}</span>
                            {r.quotedAmount !== null && (
                              <b className="inbox-price">{formatMoney(r.quotedAmount)}</b>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </aside>

              {selected ? (
                <div className="request-conversation">
                  <header>
                    <div className="conversation-header-top">
                      <div>
                        <div className="eyebrow">
                          {categoryShortLabel(selected.category)} · {selected.code}
                        </div>
                        <h2>{selected.serviceName}</h2>
                        <p>
                          {selected.clientName} ({selected.clientEmail})
                          {selected.clientPhone ? ` · ${selected.clientPhone}` : ""} ·{" "}
                          {formatDate(selected.createdAt)}
                        </p>
                      </div>

                      {isAdmin ? (
                        <label className="admin-status-control">
                          <span>Estado</span>
                          <select
                            value={selected.status}
                            onChange={(e) => handleStatusChange(e.target.value as RequestStatus)}
                          >
                            <option value="novo">Novo pedido</option>
                            <option value="em_analise">Em análise</option>
                            <option value="proposta_enviada">Proposta enviada</option>
                            <option value="aprovado">Aprovado</option>
                            <option value="em_execucao">Em execução</option>
                            <option value="concluido">Concluído</option>
                            <option value="recusado">Arquivado</option>
                          </select>
                        </label>
                      ) : (
                        <span
                          className={`status-pill tone-${STATUS_META[selected.status]?.tone || "info"}`}
                        >
                          {STATUS_META[selected.status]?.label || selected.status}
                        </span>
                      )}
                    </div>

                    {selected.status !== "recusado" && (
                      <div className="progress-stepper" aria-label="Progresso do pedido">
                        {PROGRESS_STEPS.map((st) => {
                          const currentStep = STATUS_META[selected.status]?.step ?? 1;
                          const done = currentStep >= st.minStep;
                          return (
                            <div key={st.key} className={`step-node ${done ? "done" : ""}`}>
                              <span className="step-dot">{done ? "✓" : ""}</span>
                              <small>{st.label}</small>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {selected.attachmentUrl && (
                      <a
                        className="attachment-chip"
                        href={selected.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(event) => {
                          event.preventDefault();
                          void openAttachment(selected.id);
                        }}
                      >
                        <Icon name="file" size={16} />
                        <span>Anexo: {selected.attachmentName || "Ficheiro"}</span>
                        <small>Abrir ↗</small>
                      </a>
                    )}
                  </header>

                  <div className="conversation-messages">
                    {selected.messages.map((m) => (
                      <article
                        className={m.senderRole === "admin" ? "from-admin" : "from-client"}
                        key={m.id}
                      >
                        <div className="message-meta">
                          <small>{m.senderName}</small>
                          <time>{formatDate(m.createdAt)}</time>
                        </div>
                        <p>{m.body}</p>
                        {m.quotedAmountSnapshot !== null && (
                          <div className="message-quote-tag">
                            Proposta incluída:{" "}
                            <strong>{formatMoney(m.quotedAmountSnapshot)}</strong>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>

                  {selected.quotedAmount !== null ? (
                    <div className="shared-quote">
                      <div>
                        <span>PROPOSTA PREPARADA PELA EQUIPA</span>
                        <strong>{formatMoney(selected.quotedAmount)}</strong>
                        {selected.quoteNotes && (
                          <p className="quote-notes">{selected.quoteNotes}</p>
                        )}
                        <p>Âmbito e condições descritos na conversa acima.</p>
                      </div>
                      {!isAdmin && selected.status === "proposta_enviada" && (
                        <div className="quote-client-actions">
                          <button
                            type="button"
                            className="button button-primary"
                            onClick={() =>
                              handleStatusChange(
                                "aprovado",
                                "Aprovo a proposta apresentada. Podemos avançar com os próximos passos.",
                              )
                            }
                          >
                            Aprovar proposta ✓
                          </button>
                          <button
                            type="button"
                            className="button button-secondary"
                            onClick={() =>
                              handleStatusChange(
                                "em_analise",
                                "Gostaria de solicitar um pequeno ajuste ou esclarecimento sobre esta proposta.",
                              )
                            }
                          >
                            Pedir revisão
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    !isAdmin && (
                      <div className="waiting-quote">
                        <strong>A proposta ainda está em preparação.</strong>
                        <p>
                          Assim que a equipa avaliar o pedido e definir o orçamento, o valor
                          aparecerá aqui e receberá uma notificação.
                        </p>
                      </div>
                    )
                  )}

                  <form onSubmit={handleSendReply} className="conversation-reply">
                    <label>
                      {isAdmin ? "Responder ao cliente" : "Enviar mensagem"}
                      <textarea
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        required
                        maxLength={3000}
                        rows={3}
                        placeholder={
                          isAdmin
                            ? "Explique o serviço, prazo, condições e próximos passos…"
                            : "Acrescente informações ou esclarecimentos sobre o seu pedido…"
                        }
                      />
                    </label>

                    {isAdmin && (
                      <div className="admin-quote-input">
                        <label className="include-price">
                          <input
                            type="checkbox"
                            checked={includePrice}
                            onChange={(e) => setIncludePrice(e.target.checked)}
                          />
                          Incluir ou atualizar proposta de valor (€)
                        </label>
                        {includePrice && (
                          <div className="admin-quote-fields">
                            <label>
                              Valor da proposta (€)
                              <input
                                type="number"
                                min=".01"
                                step=".01"
                                value={quoteAmount}
                                onChange={(e) => setQuoteAmount(e.target.value)}
                                required
                                placeholder={
                                  selected.category === "digital" ? "Ex.: 450" : "Ex.: 35"
                                }
                              />
                            </label>
                            <label>
                              Usar referência da tabela
                              <select
                                aria-label="Usar valor da tabela interna"
                                value=""
                                onChange={(e) => setQuoteAmount(e.target.value)}
                              >
                                <option value="">Selecionar serviço…</option>
                                {prices
                                  .filter((p) => p.valueEur !== null)
                                  .map((p) => (
                                    <option key={p.id} value={p.valueEur!}>
                                      {p.name} · {formatMoney(p.valueEur!)} / {p.unit}
                                    </option>
                                  ))}
                              </select>
                            </label>
                            <label className="quote-notes-field">
                              Notas da proposta (opcional)
                              <input
                                value={quoteNotes}
                                onChange={(e) => setQuoteNotes(e.target.value)}
                                placeholder="Ex.: Inclui instalação, configuração e 30 dias de apoio."
                                maxLength={400}
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    )}

                    <button className="button button-primary" type="submit" disabled={sending}>
                      {sending
                        ? "A enviar…"
                        : isAdmin && includePrice
                          ? "Enviar resposta e proposta"
                          : "Enviar mensagem"}{" "}
                      →
                    </button>
                  </form>
                </div>
              ) : (
                <div className="request-conversation empty-thread">
                  <h2>Selecione um pedido</h2>
                  <p>Escolha um pedido na lista ao lado ou crie um novo pedido de serviço.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
