import { Icon, LinkButton, PageIntro } from "../../../components/shared/Icons";
import { CTA } from "../../../components/shared/SharedSections";
import { useApp } from "../../../context/AppContext";
import { categoryLabel } from "../../../utils/format";

export function ServiceDetailPage({ id }: { id: string }) {
  const { services, catalogLoading } = useApp();
  const service = services.find((s) => s.id === id);

  if (catalogLoading && !service) {
    return (
      <section className="container not-found">
        <div className="eyebrow">SERVIÇOS</div>
        <h1>A carregar detalhes do serviço…</h1>
      </section>
    );
  }

  if (!service) {
    return (
      <section className="container not-found">
        <div className="eyebrow">404 / SERVIÇO NÃO ENCONTRADO</div>
        <h1>Não encontrámos o serviço solicitado.</h1>
        <LinkButton to="servicos">Ver todos os serviços</LinkButton>
      </section>
    );
  }

  return (
    <>
      <PageIntro eyebrow="SERVIÇOS" title={service.name}>
        {service.description}
      </PageIntro>

      <section className="container detail-layout">
        <div>
          <div className={`detail-art service-art service-photo-art ${service.category}`}>
            <img src={service.imageUrl} alt={service.name} />
          </div>
          <h2>O desafio que ajudamos a resolver</h2>
          <p>{service.problem}</p>
          <h2>O que pode esperar</h2>
          <ul className="benefit-list">
            {service.benefits.map((b) => (
              <li key={b}>
                <Icon name="check" size={18} />
                {b}
              </li>
            ))}
          </ul>
          <h2>Para quem é esta solução?</h2>
          <p>{service.audience}</p>
        </div>
        <aside className="detail-aside">
          <div className="service-icon">
            <Icon name="message" size={25} />
          </div>
          <h3>Vamos encontrar a sua solução?</h3>
          <p>
            Conte-nos o que precisa. A proposta é ajustada ao âmbito e à complexidade do seu
            projeto.
          </p>
          <span className="detail-category">{categoryLabel(service.category)}</span>
          <LinkButton to={`solicitar?servico=${service.id}`}>Solicitar este serviço</LinkButton>
          <small>Sem preços fechados ou compromissos automáticos.</small>
        </aside>
      </section>
      <CTA />
    </>
  );
}
