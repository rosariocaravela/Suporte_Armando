import type { PortfolioProject } from "@shared/types";
import { ApplicationPreview } from "../../features/demos/components/Applications";
import { Icon } from "./Icons";

export function SupportModes() {
  const modes = [
    {
      number: "01",
      icon: "monitor",
      title: "À distância",
      description:
        "Orientação para software ou configuração compatíveis, sempre com a sua autorização.",
      note: "Apoio remoto",
    },
    {
      number: "02",
      icon: "tool",
      title: "No seu espaço",
      description: "Deslocação disponível conforme o serviço, a localização e a agenda.",
      note: "Mediante disponibilidade",
    },
    {
      number: "03",
      icon: "check",
      title: "Entrega combinada",
      description: "Receção e devolução do equipamento, organizadas por marcação.",
      note: "Por marcação",
    },
  ] as const;

  return (
    <div className="support-modes">
      <div className="support-modes-intro">
        <div className="support-modes-heading-icon" aria-hidden="true">
          <Icon name="tool" size={24} />
        </div>
        <div>
          <span className="support-modes-eyebrow">MODALIDADES DE ATENDIMENTO</span>
          <strong>Onde e como atendemos?</strong>
          <p>A modalidade depende do serviço, da localização e da disponibilidade.</p>
        </div>
      </div>
      <div className="support-modes-grid">
        {modes.map((mode) => (
          <article className="support-mode-card" key={mode.number}>
            <div className="support-mode-card-top">
              <span className="support-mode-icon" aria-hidden="true">
                <Icon name={mode.icon} size={19} />
              </span>
              <span className="support-mode-number">{mode.number} / 03</span>
            </div>
            <h3>{mode.title}</h3>
            <p>{mode.description}</p>
            <span className="support-mode-note">
              <Icon name="check" size={14} />
              {mode.note}
            </span>
          </article>
        ))}
      </div>
    </div>
  );
}

export function MaintenanceExamples() {
  const examples = [
    {
      title: "Formatação e configuração",
      image: "/images/maintenance.png",
      id: "sistemas",
      description:
        "Reinstalação do sistema operativo, configuração de programas e preparação para o dia a dia.",
      tags: "Sistema operativo · Programas · Configuração",
    },
    {
      title: "Diagnóstico e otimização",
      image: "/images/home-support.png",
      id: "manutencao",
      description:
        "Avaliação de lentidão, falhas e comportamento do equipamento, com orientação clara sobre os próximos passos.",
      tags: "Diagnóstico · Desempenho · Acompanhamento",
    },
    {
      title: "Backups e proteção de dados",
      image: "/images/studio.png",
      id: "dados",
      description:
        "Organização de documentos e cópias de segurança antes de uma intervenção. Recuperação sujeita a diagnóstico.",
      tags: "Cópias de segurança · Organização · Dados",
    },
  ];

  return (
    <section className="maintenance-examples">
      <div className="section-heading">
        <div>
          <div className="eyebrow">TAMBÉM CUIDAMOS DO SEU COMPUTADOR</div>
          <h2>Menos problemas. Mais tranquilidade.</h2>
          <p>
            Exemplos de intervenções que pode solicitar. Casos ilustrativos para orientar o seu
            pedido.
          </p>
        </div>
        <a className="text-link" href="#/servicos?categoria=assistencia">
          Ver assistência <Icon size={17} />
        </a>
      </div>
      <div className="maintenance-grid">
        {examples.map((item) => (
          <a className="maintenance-example" key={item.id} href={`#/servico/${item.id}`}>
            <img src={item.image} alt={item.title} loading="lazy" />
            <div>
              <span>ASSISTÊNCIA INFORMÁTICA · EXEMPLO</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <small>{item.tags}</small>
              <strong>
                Conhecer serviço <Icon size={16} />
              </strong>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

export function ProjectCard({ project }: { project: PortfolioProject }) {
  return (
    <article className="project-card">
      <a href={`#/projeto/${project.id}`} aria-label={`Conhecer ${project.name}`}>
        <ApplicationPreview type={project.demoType} />
      </a>
      <div className="project-meta">
        <span>{project.category}</span>
        <span className={`status ${project.status === "Concluído" ? "status-done" : ""}`}>
          <i />
          {project.status}
        </span>
      </div>
      <div className="project-title">
        <h3>
          <a href={`#/projeto/${project.id}`}>{project.name}</a>
        </h3>
        <a
          href={`#/projeto/${project.id}`}
          className="round-arrow"
          aria-label={`Detalhes de ${project.name}`}
        >
          <Icon size={20} />
        </a>
      </div>
      <p>{project.description}</p>
      <div className="project-card-actions">
        <a href={`#/demo/${project.id}`} className="text-link">
          Experimentar aplicação <Icon size={16} />
        </a>
        <a href={`#/projeto/${project.id}`}>Ver projeto</a>
      </div>
    </article>
  );
}

export function CTA() {
  return (
    <section className="cta container">
      <div className="cta-pattern" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div>
        <div className="eyebrow">O PRÓXIMO PASSO COMEÇA CONSIGO</div>
        <h2>
          Tem uma ideia? <span>Vamos torná-la real.</span>
        </h2>
        <p>Conte-nos o que precisa. Encontramos a solução, juntos.</p>
      </div>
    </section>
  );
}
