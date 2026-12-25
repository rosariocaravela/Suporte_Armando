import { ApplicationPreview } from "../../demos/components/Applications";
import { LinkButton, PageIntro } from "../../../components/shared/Icons";
import { CTA } from "../../../components/shared/SharedSections";
import { useApp } from "../../../context/AppContext";

export function ProjectDetailPage({ id }: { id: string }) {
  const { projects, catalogLoading } = useApp();
  const project = projects.find((p) => p.id === id);

  if (catalogLoading && !project) {
    return (
      <section className="container not-found">
        <div className="eyebrow">PORTFÓLIO</div>
        <h1>A carregar projeto…</h1>
      </section>
    );
  }

  if (!project) {
    return (
      <section className="container not-found">
        <div className="eyebrow">404 / PROJETO NÃO ENCONTRADO</div>
        <h1>Não encontrámos o projeto solicitado.</h1>
        <LinkButton to="portfolio">Voltar ao portfólio</LinkButton>
      </section>
    );
  }

  return (
    <>
      <PageIntro eyebrow="PORTFÓLIO" title={project.name}>
        {project.description}
      </PageIntro>

      <section className="container project-detail">
        <ApplicationPreview type={project.demoType} />
        <div className="project-demo-action">
          <div>
            <h3>Veja como funciona, na prática.</h3>
            <p>Explore a aplicação interativa ligada ao MySQL, sem precisar de criar conta.</p>
          </div>
          <LinkButton to={`demo/${project.id}`}>Experimentar aplicação</LinkButton>
        </div>

        <div className="detail-layout">
          <div>
            <div className="eyebrow">ARQUITETURA & SOLUÇÃO</div>
            <h2>Uma ideia, uma solução.</h2>
            <p>
              {project.description} Este projeto explora uma experiência simples e intuitiva,
              adaptada às necessidades reais de pequenos negócios com base de dados MySQL.
            </p>
            <h2>A nossa abordagem</h2>
            <p>
              Começar pelo essencial: uma navegação clara, informação bem organizada em tabelas
              relacionais e uma interface responsiva que funciona tanto no computador como no
              telemóvel.
            </p>
          </div>
          <aside className="detail-aside">
            <span className="eyebrow">{project.category}</span>
            <h3>Detalhes do projeto</h3>
            <span className="status">
              <i />
              {project.status}
            </span>
            <h4>Tecnologias utilizadas</h4>
            <div className="tech-tags">
              {project.tech.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <LinkButton to="solicitar?servico=aplicacoes-web">Quero uma solução assim</LinkButton>
          </aside>
        </div>
      </section>
      <CTA />
    </>
  );
}
