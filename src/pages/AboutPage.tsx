import { Icon, PageIntro, SectionHeading } from "../components/shared/Icons";
import { CTA } from "../components/shared/SharedSections";

function Team() {
  const members = [
    {
      name: "Armando Silva",
      role: "Fundador e desenvolvimento",
      area: "DA IDEIA À APLICAÇÃO",
      description:
        "Análise de necessidades, arquitetura TypeScript + MySQL e criação de experiências digitais simples de utilizar.",
      side: "left",
      icon: "code" as const,
    },
    {
      name: "Equipa Técnica",
      role: "Responsável técnico",
      area: "CUIDAR DA SUA TECNOLOGIA",
      description:
        "Diagnóstico, manutenção e orientação informática, com atenção ao equipamento e a quem o utiliza.",
      side: "right",
      icon: "tool" as const,
    },
  ];

  return (
    <section className="team-section container">
      <SectionHeading
        eyebrow="AS PESSOAS POR TRÁS DAS SOLUÇÕES"
        title="Uma equipa pequena. Um compromisso grande."
      />
      <div className="team-photo-grid">
        {members.map((member) => (
          <article className="team-photo-card" key={member.side}>
            <div className={`team-portrait portrait-${member.side}`}>
              <img
                src="/images/team-portraits.png"
                alt={`Ilustração da área de ${member.side === "left" ? "desenvolvimento" : "assistência técnica"}`}
                loading="lazy"
              />
              <span className="portrait-disclaimer">Retrato ilustrativo</span>
            </div>
            <div className="team-card-content">
              <div className="eyebrow">{member.area}</div>
              <h3>{member.role}</h3>
              <p>{member.description}</p>
              <div className="team-card-footer">
                <span>{member.name}</span>
                <Icon name={member.icon} size={19} />
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="team-photo-note">
        Pessoas em primeiro lugar. Acompanhamento próximo em cada fase do projeto ou intervenção.
      </p>
    </section>
  );
}

export function AboutPage() {
  return (
    <>
      <PageIntro eyebrow="SOBRE NÓS" title="Tecnologia com um lado humano.">
        Uma pequena iniciativa com uma ideia clara: tornar a tecnologia mais útil, acessível e
        próxima.
      </PageIntro>

      <section className="container about-story">
        <img
          src="/images/studio.png"
          alt="Um espaço de trabalho dedicado a criar soluções digitais"
        />
        <div>
          <div className="eyebrow">O QUE NOS MOVE</div>
          <h2>Construir pontes entre ideias e possibilidades.</h2>
          <p>
            A Suporte-Trabalhos nasce da vontade de aproximar as pessoas da tecnologia. Acreditamos
            que uma boa solução não precisa de ser complicada — precisa de fazer sentido para quem a
            utiliza.
          </p>
          <p>
            Reunimos desenvolvimento de aplicações e assistência informática para apoiar estudantes,
            profissionais e pequenos negócios, do primeiro desafio ao acompanhamento da solução.
          </p>
          <p>
            Trabalhamos por contacto e marcação, com acompanhamento personalizado através da sua
            área de cliente na plataforma.
          </p>
        </div>
      </section>

      <section className="container mission-grid">
        {[
          [
            "Missão",
            "Simplificar o dia a dia de pessoas e pequenos negócios através de soluções tecnológicas úteis e acessíveis.",
          ],
          [
            "Visão",
            "Ser uma referência de proximidade e confiança para quem procura dar o próximo passo com a tecnologia.",
          ],
          [
            "Valores",
            "Clareza na comunicação, responsabilidade, qualidade, respeito e atenção às necessidades de cada pessoa.",
          ],
        ].map(([title, text], i) => (
          <div key={title}>
            <span className="eyebrow">0{i + 1} /</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </div>
        ))}
      </section>

      <Team />
      <CTA />
    </>
  );
}
