import { useEffect, useRef, useState } from "react";
import { ApplicationDemo } from "./features/demos/components/Applications";
import { AuthPage } from "./features/auth/components/AuthPage";
import { PasswordResetPage } from "./features/auth/components/PasswordResetPage";
import { ContactRequestPage } from "./features/requests/components/ContactRequestPage";
import { PortfolioPage } from "./features/catalog/components/PortfolioPage";
import { PricesPage } from "./features/catalog/components/PricesPage";
import { ProjectDetailPage } from "./features/catalog/components/ProjectDetailPage";
import { ServiceDetailPage } from "./features/catalog/components/ServiceDetailPage";
import { ServicesPage } from "./features/catalog/components/ServicesPage";
import { getSystemDemoTitle, SystemDemoPage } from "./features/systems/components/SystemDemoPage";
import { WorkspacePage } from "./features/workspace/components/WorkspacePage";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { Icon, LinkButton } from "./components/shared/Icons";
import { ToastContainer } from "./components/shared/ToastContainer";
import { AppProvider, useApp } from "./context/AppContext";
import { AboutPage } from "./pages/AboutPage";
import { HomePage } from "./pages/HomePage";

function NotFound() {
  return (
    <section className="container not-found">
      <div className="eyebrow">404 / PÁGINA NÃO ENCONTRADA</div>
      <h1>Parece que este caminho ainda não tem código.</h1>
      <LinkButton to="">Voltar ao início</LinkButton>
    </section>
  );
}

const routeTitles: Record<string, string> = {
  "": "Início",
  servicos: "Serviços",
  precos: "Preços",
  portfolio: "Portfólio",
  sistema: "Demonstração do sistema",
  sobre: "Sobre nós",
  contactos: "Contactos",
  solicitar: "Solicitar serviço",
  entrar: "Área administrativa",
  cadastro: "Área administrativa",
  "recuperar-palavra-passe": "Recuperar palavra-passe",
  "redefinir-palavra-passe": "Definir palavra-passe",
  conta: "Minha área",
};

const scrollRevealSelector =
  "section, article, .page-intro, [class*='-card'], .maintenance-example, .mission-grid > div, .pricing-notice, .pricing-custom, .support-modes, .workspace-stats > div";

function Site() {
  const { projects, user, authReady } = useApp();
  const [location, setLocation] = useState(window.location.hash.slice(2));
  const [menu, setMenu] = useState(false);
  const [whatsapp, setWhatsapp] = useState(false);
  const [path, query = ""] = location.split("?");
  const [route, id] = path.split("/");
  const mainRef = useRef<HTMLElement>(null);
  const isWorkspaceRoute = route === "proposta" || route === "conta" || route === "administrador";

  useEffect(() => {
    const onHash = () => {
      setLocation(window.location.hash.slice(2));
      setMenu(false);
      setWhatsapp(false);
      window.scrollTo({ top: 0, behavior: "instant" });
      mainRef.current?.focus();
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const label =
      route === "sistema"
        ? getSystemDemoTitle(id) || routeTitles[route]
        : routeTitles[route] || "Soluções à sua medida";
    document.title = `${label} — Suporte-Trabalhos`;
  }, [id, route]);

  useEffect(() => {
    if (isWorkspaceRoute && authReady && user?.role !== "admin") {
      window.location.hash = "/entrar";
    }
  }, [authReady, isWorkspaceRoute, user]);

  useEffect(() => {
    const main = mainRef.current;
    if (
      route === "" ||
      !main ||
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    main.classList.add("has-scroll-reveal");
    const observedTargets = new WeakSet<HTMLElement>();
    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -32px 0px" },
    );
    const mutationObserver = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof HTMLElement)) return;
          if (node.parentElement === main) observeTarget(node);
          observeDescendants(node);
        });
      });
    });

    function observeTarget(element: HTMLElement) {
      if (observedTargets.has(element)) return;
      observedTargets.add(element);
      element.classList.add("scroll-reveal");
      intersectionObserver.observe(element);
    }

    function observeDescendants(element: HTMLElement) {
      if (element.matches(scrollRevealSelector)) observeTarget(element);
      element.querySelectorAll<HTMLElement>(scrollRevealSelector).forEach(observeTarget);
    }

    Array.from(main.children).forEach((child) => {
      if (!(child instanceof HTMLElement)) return;
      observeTarget(child);
      observeDescendants(child);
    });
    mutationObserver.observe(main, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      intersectionObserver.disconnect();
      main.classList.remove("has-scroll-reveal");
    };
  }, [id, query, route]);

  const active =
    route === "servico"
      ? "servicos"
      : route === "projeto" || route === "demo"
        ? "portfolio"
        : route === "sistema"
          ? "portfolio"
          : route;

  const demoProject = projects.find((p) => p.id === id);

  return (
    <>
      <a
        className="skip-link"
        href="#conteudo"
        onClick={(e) => {
          e.preventDefault();
          mainRef.current?.focus();
          mainRef.current?.scrollIntoView();
        }}
      >
        Saltar para o conteúdo
      </a>

      <Header active={active} menu={menu} setMenu={setMenu} />

      <main id="conteudo" ref={mainRef} tabIndex={-1}>
        {route === "" ? (
          <HomePage />
        ) : route === "servicos" ? (
          <ServicesPage query={query} />
        ) : route === "servico" ? (
          <ServiceDetailPage id={id} />
        ) : route === "precos" ? (
          <PricesPage />
        ) : route === "portfolio" ? (
          <PortfolioPage />
        ) : route === "sistema" ? (
          <SystemDemoPage id={id} />
        ) : route === "demo" ? (
          demoProject ? (
            <ApplicationDemo key={id} type={demoProject.demoType} name={demoProject.name} id={id} />
          ) : (
            <NotFound />
          )
        ) : route === "projeto" ? (
          <ProjectDetailPage id={id} />
        ) : route === "sobre" ? (
          <AboutPage />
        ) : route === "contactos" ? (
          <ContactRequestPage />
        ) : route === "entrar" || route === "cadastro" || route === "recuperar-palavra-passe" ? (
          <AuthPage key={route} />
        ) : route === "redefinir-palavra-passe" ? (
          <PasswordResetPage />
        ) : route === "proposta" || route === "conta" || route === "administrador" ? (
          <WorkspacePage />
        ) : route === "solicitar" ? (
          <ContactRequestPage request query={query} />
        ) : (
          <NotFound />
        )}
      </main>

      <Footer />

      <div className="floating-contact">
        {whatsapp && (
          <div className="whatsapp-popover" role="status">
            <button type="button" onClick={() => setWhatsapp(false)} aria-label="Fechar">
              <Icon name="close" size={16} />
            </button>
            <strong>Precisa de apoio rápido?</strong>
            <p>
              Envie o seu pedido através do formulário. A equipa analisará a necessidade e entrará
              em contacto consigo.
            </p>
            <a href="#/solicitar" onClick={() => setWhatsapp(false)}>
              Solicitar serviço <Icon size={15} />
            </a>
          </div>
        )}
        <button
          type="button"
          className="whatsapp-button"
          onClick={() => setWhatsapp(!whatsapp)}
          aria-expanded={whatsapp}
          aria-label="Apoio rápido e contactos"
        >
          <Icon name={whatsapp ? "close" : "message"} size={24} />
        </button>
      </div>

      <ToastContainer />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Site />
    </AppProvider>
  );
}
