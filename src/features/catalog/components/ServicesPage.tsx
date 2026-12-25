import { useEffect, useState } from "react";
import { Icon, PageIntro } from "../../../components/shared/Icons";
import { CTA, SupportModes } from "../../../components/shared/SharedSections";
import { useApp } from "../../../context/AppContext";
import { categoryLabel } from "../../../utils/format";

export function ServicesPage({ query }: { query: string }) {
  const { services, catalogLoading } = useApp();
  const [filter, setFilter] = useState(new URLSearchParams(query).get("categoria") || "todos");
  const [search, setSearch] = useState("");

  useEffect(() => {
    setFilter(new URLSearchParams(query).get("categoria") || "todos");
  }, [query]);

  const filtered = services.filter((s) => {
    const matchesCategory = filter === "todos" || s.category === filter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.audience.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <>
      <PageIntro eyebrow="OS NOSSOS SERVIÇOS" title="Tecnologia que resolve.">
        Software, suporte informático e dados. Encontre apoio claro para cada necessidade.
      </PageIntro>

      <section className="container listing-section">
        <SupportModes />

        <div className="services-toolbar">
          <div className="filters" aria-label="Filtrar serviços">
            {[
              ["todos", "Todos os serviços"],
              ["digital", "Soluções digitais"],
              ["assistencia", "Manutenção e suporte"],
              ["dados", "Dados e inteligência"],
            ].map(([id, label]) => (
              <button
                type="button"
                key={id}
                className={filter === id ? "active" : ""}
                onClick={() => setFilter(id)}
                aria-pressed={filter === id}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="search-box">
            <Icon name="search" size={17} />
            <input
              type="search"
              aria-label="Pesquisar serviços"
              placeholder="Pesquisar serviço (ex.: stock, Wi-Fi, dashboard)…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                aria-label="Limpar pesquisa"
                onClick={() => setSearch("")}
                className="search-clear"
              >
                <Icon name="close" size={15} />
              </button>
            )}
          </div>
        </div>

        <div className="results-meta">
          <span>
            {catalogLoading
              ? "A carregar catálogo…"
              : `${filtered.length} ${filtered.length === 1 ? "serviço encontrado" : "serviços encontrados"}`}
          </span>
          {(filter !== "todos" || search) && (
            <button
              type="button"
              className="reset-link"
              onClick={() => {
                setFilter("todos");
                setSearch("");
              }}
            >
              Limpar filtros
            </button>
          )}
        </div>

        {filtered.length === 0 && !catalogLoading ? (
          <div className="empty-state-card">
            <h3>Nenhum serviço corresponde à sua pesquisa.</h3>
            <p>
              Experimente outro termo ou fale connosco para descrever a solução à medida que
              procura.
            </p>
            <a href="#/solicitar" className="button button-primary">
              Solicitar solução personalizada <Icon size={17} />
            </a>
          </div>
        ) : (
          <div className="services-grid">
            {filtered.map((s, i) => (
              <a href={`#/servico/${s.id}`} className="service-list-card" key={s.id}>
                <div className={`service-art service-photo-art ${s.category}`}>
                  <img
                    src={s.imageUrl}
                    alt={s.name}
                    loading="lazy"
                    style={{ objectPosition: `${35 + (i % 3) * 15}% center` }}
                  />
                  <span className="service-photo-icon">
                    <Icon
                      name={
                        s.category === "digital"
                          ? "code"
                          : s.category === "dados"
                            ? "chart"
                            : "tool"
                      }
                      size={22}
                    />
                  </span>
                </div>
                <div className="service-list-body">
                  <span className="eyebrow">{categoryLabel(s.category)}</span>
                  <h3>{s.name}</h3>
                  <p>{s.description}</p>
                  <span className="text-link">
                    Descobrir serviço <Icon size={17} />
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}

        <p className="scope-note">
          Cada serviço é avaliado antes da execução. Disponibilidade, deslocações, materiais e
          condições são combinados consigo. Não realizamos reparações eletrónicas, instalações
          elétricas ou obras de infraestrutura.
        </p>
      </section>
      <CTA />
    </>
  );
}
