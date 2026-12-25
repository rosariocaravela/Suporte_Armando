import { useState } from "react";
import { PageIntro } from "../../../components/shared/Icons";
import { CTA, MaintenanceExamples, ProjectCard } from "../../../components/shared/SharedSections";
import { useApp } from "../../../context/AppContext";

export function PortfolioPage() {
  const { projects } = useApp();
  const [filter, setFilter] = useState("Todos");

  return (
    <>
      <PageIntro eyebrow="PORTFÓLIO" title="Encontre a próxima ferramenta do seu negócio.">
        Aplicações para pequenos negócios e exemplos de assistência informática. Conheça as duas
        áreas ou experimente uma aplicação ligada à base de dados MySQL.
      </PageIntro>

      <section className="container listing-section">
        <div className="filters">
          {["Todos", "Protótipo", "Em desenvolvimento", "Concluído", "Manutenção"].map((f) => (
            <button
              type="button"
              key={f}
              className={filter === f ? "active" : ""}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="project-grid">
          {projects
            .filter((p) => filter === "Todos" || p.status === filter)
            .map((p) => (
              <ProjectCard project={p} key={p.id} />
            ))}
        </div>

        {(filter === "Todos" || filter === "Manutenção") && <MaintenanceExamples />}

        <p className="scope-note">
          As aplicações de portfólio permitem testar vendas, agenda e encomendas com persistência em
          MySQL para validar o fluxo antes do desenvolvimento à medida.
        </p>
      </section>
      <CTA />
    </>
  );
}
