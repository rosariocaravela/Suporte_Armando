import { useEffect, useRef, useState } from "react";
import { ApplicationDemo } from "./Applications";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { Icon, LinkButton } from "./components/Icons";
import { ToastContainer } from "./components/ToastContainer";
import { AppProvider, useApp } from "./context/AppContext";
import { AboutPage } from "./pages/AboutPage";
import { AuthPage } from "./pages/AuthPage";
import { ContactRequestPage } from "./pages/ContactRequestPage";
import { HomePage } from "./pages/HomePage";
import { PortfolioPage } from "./pages/PortfolioPage";
import { PricesPage } from "./pages/PricesPage";
import { ProjectDetailPage } from "./pages/ProjectDetailPage";
import { ServiceDetailPage } from "./pages/ServiceDetailPage";
import { ServicesPage } from "./pages/ServicesPage";
import { WorkspacePage } from "./pages/WorkspacePage";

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
  sobre: "Sobre nós",
  contactos: "Contactos",
  solicitar: "Solicitar serviço",
  entrar: "Entrar",
  cadastro: "Criar conta",
  conta: "Minha área",
};

function Site() {
  const { projects } = useApp();
  const [location, setLocation] = useState(window.location.hash.slice(2));
  const [menu, setMenu] = useState(false);
  const [whatsapp, setWhatsapp] = useState(false);
  const [path, query = ""] = location.split("?");
  const [route, id] = path.split("/");
  const mainRef = useRef<HTMLElement>(null);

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
    const label = routeTitles[route] || "Soluções à sua medida";
    document.title = `${label} — Suporte-Trabalhos`;
  }, [route]);

  const active =
    route === "servico"
      ? "servicos"
      : route === "projeto" || route === "demo"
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
        ) : route === "demo" ? (
          demoProject ? (
            <ApplicationDemo
              key={id}
              type={demoProject.demoType}
              name={demoProject.name}
              id={id}
            />
          ) : (
            <NotFound />
          )
        ) : route === "projeto" ? (
          <ProjectDetailPage id={id} />
        ) : route === "sobre" ? (
          <AboutPage />
        ) : route === "contactos" ? (
          <ContactRequestPage />
        ) : route === "entrar" || route === "cadastro" ? (
          <AuthPage key={route} />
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
              Envie o seu pedido através do formulário para receber uma proposta e acompanhar tudo
              na sua área de cliente.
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
