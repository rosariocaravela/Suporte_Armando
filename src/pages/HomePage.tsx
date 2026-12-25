import { useState } from "react";
import { Icon, LinkButton, SectionHeading } from "../components/shared/Icons";
import {
  CTA,
  MaintenanceExamples,
  ProjectCard,
  SupportModes,
} from "../components/shared/SharedSections";
import { formatMoney } from "../utils/format";
import { useApp } from "../context/AppContext";

const HOME_SLIDES = [
  {
    src: "/images/studio.png",
    title: "Soluções tecnológicas para o seu negócio",
    lead: "Soluções tecnológicas para o",
    highlight: "seu negócio.",
    description:
      "Desenvolvimento de software, assistência informática e suporte próximo para transformar desafios em soluções.",
    alt: "Espaço de trabalho com computador e portátil para desenvolvimento de software.",
    action: "Conheça os nossos serviços",
    href: "#/servicos",
  },
  {
    src: "/images/shop-software.png",
    title: "Tecnologia ao seu alcance",
    lead: "Tecnologia ao seu",
    highlight: "alcance.",
    description:
      "Ferramentas digitais e sistemas práticos para organizar e fazer crescer o seu negócio.",
    alt: "Profissional a analisar dados num computador numa pequena empresa.",
    action: "Peça uma proposta",
    href: "#/solicitar",
  },
  {
    src: "/images/home-support.png",
    title: "Suporte técnico com proximidade",
    lead: "Suporte técnico",
    highlight: "com proximidade.",
    description:
      "Orientação clara, assistência cuidada e acompanhamento para que a tecnologia continue a funcionar.",
    alt: "Equipa a prestar apoio tecnológico e assistência informática.",
    action: "Fale connosco",
    href: "#/contactos",
  },
  {
    src: "/images/maintenance.png",
    title: "Cuidamos da sua tecnologia",
    lead: "Cuidamos da sua",
    highlight: "tecnologia.",
    description:
      "Diagnóstico e manutenção para recuperar o desempenho dos seus equipamentos com segurança e transparência.",
    alt: "Técnico a reparar um computador portátil.",
    action: "Pedir assistência",
    href: "#/solicitar",
  },
] as const;

function HomeHeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const slide = HOME_SLIDES[activeIndex];
  const previousSlide = () =>
    setActiveIndex((index) => (index - 1 + HOME_SLIDES.length) % HOME_SLIDES.length);
  const nextSlide = () => setActiveIndex((index) => (index + 1) % HOME_SLIDES.length);

  return (
    <section className="home-hero-carousel" aria-label="Destaques Suporte-Trabalhos">
      <div className="home-hero-layout">
        <div className="home-hero-copy" aria-live="polite">
          <span className="eyebrow">
            TECNOLOGIA COM PROPÓSITO · 0{activeIndex + 1} / 0{HOME_SLIDES.length}
          </span>
          <h1>
            {slide.lead} <span>{slide.highlight}</span>
          </h1>
          <p>{slide.description}</p>
          <a href={slide.href} className="home-hero-carousel-cta">
            {slide.action} <Icon name="arrow" size={17} />
          </a>
          <div
            className="home-hero-carousel-controls"
            role="group"
            aria-label="Controlos dos destaques"
          >
            <button type="button" onClick={previousSlide} aria-label="Destaque anterior">
              <Icon name="arrow" size={18} className="home-carousel-previous" />
            </button>
            {HOME_SLIDES.map((item, index) => (
              <button
                type="button"
                key={item.src}
                className={`home-hero-carousel-dot${index === activeIndex ? " is-active" : ""}`}
                aria-label={`Mostrar destaque ${index + 1}: ${item.title}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveIndex(index)}
              >
                <span />
              </button>
            ))}
            <button type="button" onClick={nextSlide} aria-label="Próximo destaque">
              <Icon name="arrow" size={18} />
            </button>
          </div>
        </div>
        <div className="home-hero-image-frame">
          <a href={slide.href} aria-label={slide.action} className="home-hero-carousel-image-link">
            <img key={slide.src} src={slide.src} alt={slide.alt} fetchPriority="high" />
          </a>
        </div>
      </div>
    </section>
  );
}

function ServiceFeature({ digital = false, data = false }: { digital?: boolean; data?: boolean }) {
  const category = data ? "dados" : digital ? "digital" : "assistencia";
  const title = data
    ? "Dados e inteligência"
    : digital
      ? "Desenvolvimento de software"
      : "Manutenção e suporte";

  return (
    <a href={`#/servicos?categoria=${category}`} className={`service-feature category-${category}`}>
      <img
        className="service-feature-photo"
        src={
          data
            ? "/images/studio.png"
            : digital
              ? "/images/shop-software.png"
              : "/images/home-support.png"
        }
        alt={title}
        loading="lazy"
      />
      <div className="service-feature-top">
        <div className="service-icon">
          <Icon name={data ? "chart" : digital ? "code" : "tool"} size={25} />
        </div>
        <span>0{data ? 3 : digital ? 1 : 2} /</span>
      </div>
      <h3>{title}</h3>
      <p>
        {data
          ? "Dashboards, análises e previsões para compreender o seu negócio e tomar decisões com mais confiança."
          : digital
            ? "Websites, aplicações e sistemas de gestão para organizar o seu negócio e transformar ideias em ferramentas úteis."
            : "Diagnóstico, formatação, instalação e backups. Assistência próxima para manter a sua tecnologia a funcionar."}
      </p>
      <div className="service-tags">
        {(data
          ? ["Dashboards", "Análise", "Previsões"]
          : digital
            ? ["Websites", "Sistemas de gestão", "Monitorização"]
            : ["Formatação", "Suporte remoto", "Backups"]
        ).map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
      <div className="service-feature-link">
        Explorar serviços <Icon size={18} />
      </div>
    </a>
  );
}

function PricePreview() {
  const { prices } = useApp();
  const highlights = prices.filter((p) => p.showPublic && p.valueEur !== null).slice(0, 3);

  return (
    <section className="price-preview">
      <div>
        <div className="eyebrow">PREÇOS CLAROS PARA COMEÇAR</div>
        <h2>Saiba quanto pode custar.</h2>
        <p>
          Consulte valores de referência para serviços simples. Quando a necessidade é específica,
          avaliamos primeiro e apresentamos um orçamento claro.
        </p>
      </div>
      <div className="price-preview-list">
        {(highlights.length
          ? highlights.map((p) => [p.name, `desde ${formatMoney(p.valueEur!)}`] as const)
          : ([
              ["Diagnóstico informático", "desde 15,00 €"],
              ["Configuração de impressora", "desde 20,00 €"],
              ["Configuração de câmara IP", "desde 25,00 €"],
            ] as const)
        ).map(([name, value]) => (
          <div key={name}>
            <span>{name}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <LinkButton to="precos" secondary>
        Ver tabela completa
      </LinkButton>
    </section>
  );
}

export function HomePage() {
  const { projects } = useApp();

  return (
    <div className="home-page">
      <HomeHeroCarousel />

      <div className="trust-strip">
        <div className="container">
          <span>PARA QUEM QUER IR MAIS LONGE</span>
          <div>
            <Icon name="monitor" size={17} /> Pequenos negócios
          </div>
          <div>
            <Icon name="code" size={17} /> Profissionais independentes
          </div>
          <div>
            <Icon name="spark" size={17} /> Estudantes e particulares
          </div>
        </div>
      </div>

      <section className="section container">
        <SectionHeading
          eyebrow="O QUE FAZEMOS"
          title="A solução certa. Para cada desafio."
          link="Todos os serviços"
          to="servicos"
        >
          Três áreas. Uma equipa próxima. A solução certa para o que precisa.
        </SectionHeading>
        <div className="service-features">
          <ServiceFeature digital />
          <ServiceFeature digital={false} />
          <ServiceFeature data />
        </div>
        <SupportModes />
        <PricePreview />
      </section>

      <section className="projects-section">
        <div className="container">
          <SectionHeading
            eyebrow="DO CONCEITO À SOLUÇÃO"
            title="Pequenas aplicações. Grandes ajudas."
            link="Explorar portfólio"
            to="portfolio"
          >
            Experimente exemplos pensados para negócios reais, ligados à nossa base de dados.
          </SectionHeading>
          <div className="project-grid">
            {projects.map((p) => (
              <ProjectCard project={p} key={p.id} />
            ))}
          </div>
          <p className="demo-note">
            <span /> Projetos interativos. Possibilidades reais.
          </p>
          <MaintenanceExamples />
        </div>
      </section>

      <section className="section container process-section">
        <SectionHeading
          eyebrow="SIMPLES, DO INÍCIO AO FIM"
          title="Boas soluções começam com uma conversa."
        >
          Um processo transparente, com acompanhamento em cada etapa.
        </SectionHeading>
        <div className="process-grid">
          {[
            [
              "Conhecemos a necessidade",
              "Ouvimos a sua ideia, percebemos o desafio e alinhamos expectativas.",
            ],
            [
              "Propomos uma solução",
              "Analisamos as possibilidades e apresentamos uma proposta clara na sua área.",
            ],
            [
              "Desenvolvemos e testamos",
              "Damos forma à solução, com atenção ao detalhe e à qualidade.",
            ],
            ["Entregamos e acompanhamos", "Ajudamos nos primeiros passos e continuamos por perto."],
          ].map(([title, text], i) => (
            <div className="process-card" key={title}>
              <div className="process-number">
                <span>0{i + 1}</span>
                <div />
                <Icon size={17} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="why-section">
        <div className="container why-inner">
          <div>
            <div className="eyebrow">MAIS DO QUE TECNOLOGIA</div>
            <h2>
              O seu projeto merece
              <br />
              um parceiro.{" "}
              <span>
                Não apenas
                <br />
                um prestador.
              </span>
            </h2>
            <p>
              Trabalhamos com pessoas, não apenas com computadores.
              <br />É essa proximidade que faz a diferença.
            </p>
            <a className="text-link" href="#/sobre">
              Saiba mais sobre nós <Icon size={17} />
            </a>
          </div>
          <div className="values-list">
            {[
              ["Soluções à sua medida", "Cada realidade é única. A sua solução também deve ser."],
              ["Comunicação direta e próxima", "Sem complicações. Sem linguagem que afasta."],
              [
                "Qualidade e acompanhamento",
                "Cuidamos dos detalhes e estamos presentes depois da entrega.",
              ],
              [
                "Investimento que faz sentido",
                "Propostas adequadas à dimensão e às necessidades do projeto.",
              ],
            ].map(([title, desc]) => (
              <div key={title}>
                <span className="value-check">
                  <Icon name="check" size={17} />
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTA />
    </div>
  );
}
