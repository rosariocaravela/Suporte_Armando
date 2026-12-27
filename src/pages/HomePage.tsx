import { useEffect, useRef, useState } from "react";
import { Icon, SectionHeading } from "../components/shared/Icons";
import { CTA } from "../components/shared/SharedSections";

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
    action: "Solicitar serviço",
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
    action: "Solicitar serviço",
    href: "#/solicitar",
  },
  {
    src: "/images/maintenance.png",
    title: "Cuidamos da sua tecnologia",
    lead: "Cuidamos da sua",
    highlight: "tecnologia.",
    description:
      "Diagnóstico e manutenção para recuperar o desempenho dos seus equipamentos com segurança e transparência.",
    alt: "Técnico a reparar um computador portátil.",
    action: "Solicitar serviço",
    href: "#/solicitar",
  },
] as const;

const HOME_ARTICLES = [
  {
    category: "ASSISTÊNCIA INFORMÁTICA",
    image: "/images/maintenance.png",
    title: "Quando é importante pedir um diagnóstico ao computador?",
    description:
      "Lentidão, falhas frequentes ou dificuldades ao iniciar podem ter várias causas. Um diagnóstico ajuda a perceber os próximos passos.",
    href: "#/servico/manutencao",
    action: "Conhecer manutenção",
  },
  {
    category: "GESTÃO DIGITAL",
    image: "/images/shop-software.png",
    title: "Como organizar produtos e acompanhar o stock?",
    description:
      "Registar produtos, vendas e existências num só sistema facilita a consulta da informação e reduz tarefas manuais.",
    href: "#/servico/sistemas-gestao",
    action: "Ver sistemas de gestão",
  },
  {
    category: "DADOS E BACKUPS",
    image: "/images/documents.png",
    title: "Proteja os seus ficheiros antes de uma intervenção",
    description:
      "Guardar uma cópia dos documentos importantes ajuda a reduzir o risco de perda de dados antes de uma formatação ou reparação.",
    href: "#/servico/dados",
    action: "Conhecer backups",
  },
] as const;

function HomeHeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const slide = HOME_SLIDES[activeIndex];
  const previousSlide = () =>
    setActiveIndex((index) => (index - 1 + HOME_SLIDES.length) % HOME_SLIDES.length);
  const nextSlide = () => setActiveIndex((index) => (index + 1) % HOME_SLIDES.length);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const intervalId = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % HOME_SLIDES.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section className="home-hero-carousel" aria-label="Destaques Suporte-Trabalhos">
      <div className="home-hero-layout">
        <div className="home-hero-copy" aria-live="polite">
          <span className="eyebrow" key={`eyebrow-${activeIndex}`}>
            TECNOLOGIA COM PROPÓSITO · 0{activeIndex + 1} / 0{HOME_SLIDES.length}
          </span>
          <h1 key={`title-${activeIndex}`}>
            {slide.lead} <span>{slide.highlight}</span>
          </h1>
          <p key={`description-${activeIndex}`}>{slide.description}</p>
          <a key={`action-${activeIndex}`} href={slide.href} className="home-hero-carousel-cta">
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
  const details = data
    ? [
        "Dashboards de vendas, despesas e stock",
        "Organização e análise de dados do negócio",
        "Relatórios automatizados e previsões",
      ]
    : digital
      ? [
          "Websites institucionais e comerciais",
          "Sistemas de gestão, stock e agendamentos",
          "Aplicações web, bases de dados e automatização",
        ]
      : [
          "Diagnóstico, manutenção preventiva e otimização",
          "Formatação, Windows, drivers e programas",
          "Wi-Fi, impressoras, câmaras IP e suporte remoto",
          "Backups, recuperação de dados e formação informática",
        ];
  const description = data
    ? "Transformamos registos e folhas de cálculo em informação clara para acompanhar o negócio e apoiar decisões."
    : digital
      ? "Criamos websites, aplicações e sistemas que ajudam a apresentar o negócio e simplificar tarefas do dia a dia."
      : "Avaliamos problemas e configuramos computadores com orientação clara, desde a manutenção até à proteção de dados.";

  return (
    <a
      href={`#/servicos?categoria=${category}`}
      className={`service-feature category-${category} scroll-reveal`}
    >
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
      <p>{description}</p>
      <div className="service-feature-details">
        <span>EXEMPLOS DO QUE PODE PEDIR</span>
        <ul>
          {details.map((detail) => (
            <li key={detail}>
              <Icon name="check" size={16} />
              {detail}
            </li>
          ))}
        </ul>
      </div>
      <div className="service-feature-link">
        Explorar serviços <Icon size={18} />
      </div>
    </a>
  );
}

function RecentNews() {
  return (
    <section className="home-news-section">
      <div className="container">
        <div className="home-news-heading scroll-reveal">
          <div className="eyebrow">NOTÍCIAS E DICAS</div>
          <h2>Ideias práticas para a sua tecnologia.</h2>
          <p>
            Conteúdos simples sobre assistência informática, soluções digitais e proteção dos seus
            dados.
          </p>
        </div>
        <div className="home-news-grid">
          {HOME_ARTICLES.map((article) => (
            <article className="home-news-card scroll-reveal" key={article.title}>
              <a
                className="home-news-image"
                href={article.href}
                aria-label={`Ver serviço relacionado: ${article.title}`}
              >
                <img src={article.image} alt="" loading="lazy" />
              </a>
              <div className="home-news-body">
                <span className="eyebrow">{article.category}</span>
                <h3>{article.title}</h3>
                <p>{article.description}</p>
                <a className="text-link" href={article.href}>
                  {article.action} <Icon name="arrow" size={16} />
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  const homePageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const homePage = homePageRef.current;
    if (
      !homePage ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const revealTargets = homePage.querySelectorAll<HTMLElement>(".scroll-reveal");
    if (revealTargets.length === 0) return;

    homePage.classList.add("has-scroll-reveal");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          } else {
            entry.target.classList.remove("is-visible");
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
    );

    revealTargets.forEach((target) => observer.observe(target));

    return () => {
      observer.disconnect();
      homePage.classList.remove("has-scroll-reveal");
    };
  }, []);

  return (
    <div className="home-page" ref={homePageRef}>
      <HomeHeroCarousel />

      <div className="trust-strip scroll-reveal">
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

      <section className="section container scroll-reveal">
        <SectionHeading
          eyebrow="O QUE FAZEMOS"
          title="A solução certa. Para cada desafio."
          link="Todos os serviços"
          to="servicos"
        >
          Explore exemplos concretos de desenvolvimento, assistência informática e dados.
        </SectionHeading>
        <div className="service-features">
          <ServiceFeature digital />
          <ServiceFeature digital={false} />
          <ServiceFeature data />
        </div>
      </section>

      <section className="section container process-section scroll-reveal">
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
            <div className="process-card scroll-reveal" key={title}>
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

      <section className="why-section scroll-reveal">
        <div className="container why-inner">
          <div>
            <div className="eyebrow">PORQUÊ ESCOLHER A SUPORTE-TRABALHOS?</div>
            <h2>
              Uma equipa próxima. <span>Soluções que fazem sentido.</span>
            </h2>
            <p>
              Ouvimos a sua necessidade, explicamos as opções e combinamos consigo uma solução
              adequada ao projeto.
            </p>
            <a className="text-link" href="#/sobre">
              Saiba mais sobre nós <Icon size={17} />
            </a>
          </div>
          <div className="values-list">
            {[
              [
                "Soluções ajustadas à sua realidade",
                "Cada necessidade merece uma resposta adequada.",
              ],
              ["Comunicação clara e próxima", "Explicamos as opções sem complicar."],
              [
                "Acompanhamento em cada etapa",
                "Mantemos o contacto durante o trabalho e depois da entrega.",
              ],
              [
                "Propostas proporcionais à necessidade",
                "Definimos o âmbito antes de avançar com o serviço.",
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

      <RecentNews />
      <CTA />
    </div>
  );
}
