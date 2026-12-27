import { Icon, LinkButton, PageIntro } from "../../../components/shared/Icons";
import { useApp } from "../../../context/AppContext";
import { formatMoney } from "../../../utils/format";

export function PricesPage() {
  const { prices, catalogLoading } = useApp();
  const publicItems = prices.filter((p) => p.showPublic);

  const groups = ["Configuração e suporte", "Software e dados"].map((groupName) => ({
    area: groupName,
    note:
      groupName === "Configuração e suporte"
        ? "Serviços simples, com âmbito bem definido."
        : "Valores iniciais para orientar o primeiro contacto.",
    items: publicItems.filter((p) => p.publicGroup === groupName),
  }));

  return (
    <>
      <PageIntro eyebrow="PREÇOS" title="Valores simples, sem surpresas.">
        Uma referência pública para serviços frequentes. O valor final é confirmado antes de
        qualquer intervenção.
      </PageIntro>

      <section className="container pricing-page">
        <div className="pricing-notice">
          <Icon name="check" size={22} />
          <div>
            <strong>Primeiro confirmamos o que precisa.</strong>
            <p>
              Os valores são orientativos, não incluem peças, licenças ou deslocações e podem variar
              conforme a complexidade.
            </p>
          </div>
        </div>

        {catalogLoading && publicItems.length === 0 ? (
          <p className="results-meta">A carregar tabela de preços…</p>
        ) : (
          <div className="pricing-grid">
            {groups.map((group) => (
              <article className="pricing-card" key={group.area}>
                <header>
                  <span className="eyebrow">VALORES DE REFERÊNCIA</span>
                  <h2>{group.area}</h2>
                  <p>{group.note}</p>
                </header>
                <div>
                  {group.items.map((item) => (
                    <div className="price-row" key={item.id}>
                      <div>
                        <span className="price-row-name">{item.name}</span>
                        <small className="price-row-unit">Por {item.unit}</small>
                      </div>
                      <div className="price-row-right">
                        <span>
                          <small>{item.qualifier}</small>
                          <strong>
                            {item.valueEur !== null ? formatMoney(item.valueEur) : "—"}
                          </strong>
                        </span>
                        <a
                          href={`#/solicitar?assunto=${encodeURIComponent(item.name)}`}
                          className="price-row-cta"
                          title={`Solicitar serviço: ${item.name}`}
                        >
                          Solicitar serviço →
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="pricing-custom">
          <div>
            <div className="eyebrow">PROJETO À MEDIDA</div>
            <h2>Precisa de algo mais específico?</h2>
            <p>
              Aplicações, análise avançada de dados e configurações com vários equipamentos são
              avaliadas de acordo com o âmbito real.
            </p>
          </div>
          <LinkButton to="solicitar">Solicitar serviço</LinkButton>
        </div>
      </section>
    </>
  );
}
