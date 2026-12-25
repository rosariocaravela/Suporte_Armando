import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  ChevronDown,
  Code,
  Database,
  LifeBuoy,
  Menu,
  Monitor,
  Sparkles,
  UserRound,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { BUSINESS_CONTACT } from "@shared/constants/contact";
import { Icon, Logo } from "@/components/shared/Icons";
import { NotificationsMenu } from "@/components/layout/NotificationsMenu";

type MenuLink = {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

type MegaColumn = {
  eyebrow: string;
  links: MenuLink[];
};

type MegaMenu = {
  title: string;
  description: string;
  featureTitle: string;
  featureDescription: string;
  featureHref: string;
  columns: [MegaColumn, MegaColumn];
};

const MEGA_MENUS: Record<string, MegaMenu> = {
  Soluções: {
    title: "Soluções",
    description: "Tecnologia próxima e prática para resolver os desafios do seu negócio.",
    featureTitle: "Acompanhamento próximo",
    featureDescription: "Uma equipa consigo, da primeira conversa à entrega.",
    featureHref: "#/contactos",
    columns: [
      {
        eyebrow: "ÁREAS DE SERVIÇO",
        links: [
          {
            label: "Desenvolvimento digital",
            description: "Websites, aplicações e sistemas à medida.",
            href: "#/servicos?categoria=digital",
            icon: Code,
          },
          {
            label: "Assistência técnica",
            description: "Configuração, manutenção e suporte.",
            href: "#/servicos?categoria=assistencia",
            icon: Wrench,
          },
          {
            label: "Dados e análises",
            description: "Informação clara para melhores decisões.",
            href: "#/servicos?categoria=dados",
            icon: BarChart3,
          },
        ],
      },
      {
        eyebrow: "COMECE AQUI",
        links: [
          {
            label: "Explorar serviços",
            description: "Conheça todas as áreas em que ajudamos.",
            href: "#/servicos",
            icon: Monitor,
          },
          {
            label: "Pedir orçamento",
            description: "Conte-nos o que precisa.",
            href: "#/solicitar",
            icon: ArrowUpRight,
          },
          {
            label: "Falar connosco",
            description: "Esclareça as suas dúvidas com a equipa.",
            href: "#/contactos",
            icon: LifeBuoy,
          },
        ],
      },
    ],
  },
  Portfólio: {
    title: "Portfólio",
    description: "Experimente aplicações e conheça projectos pensados para necessidades reais.",
    featureTitle: "Ideias que ganham vida",
    featureDescription: "Veja como soluções digitais podem simplificar o dia a dia.",
    featureHref: "#/portfolio",
    columns: [
      {
        eyebrow: "DEMONSTRAÇÕES",
        links: [
          {
            label: "Papelaria+",
            description: "Vendas e gestão de stock.",
            href: "#/demo/gestock",
            icon: Database,
            badge: "Interativa",
          },
          {
            label: "Dia a Dia",
            description: "Agenda e marcação de serviços.",
            href: "#/demo/agenda-mais",
            icon: Monitor,
          },
          {
            label: "Florir",
            description: "Encomendas e acompanhamento.",
            href: "#/demo/essencia",
            icon: Sparkles,
          },
        ],
      },
      {
        eyebrow: "EXPLORAR",
        links: [
          {
            label: "Ver todo o portfólio",
            description: "Projectos e exemplos de trabalho.",
            href: "#/portfolio",
            icon: Code,
          },
          {
            label: "Conhecer a equipa",
            description: "Saiba mais sobre a nossa forma de trabalhar.",
            href: "#/sobre",
            icon: UserRound,
          },
          {
            label: "Propor um projecto",
            description: "Vamos conversar sobre a sua ideia.",
            href: "#/solicitar",
            icon: ArrowUpRight,
          },
        ],
      },
    ],
  },
  Preços: {
    title: "Preços claros",
    description: "Consulte valores de referência e peça uma proposta adequada ao seu projecto.",
    featureTitle: "Sem surpresas",
    featureDescription: "Alinhamos o âmbito e o investimento antes de começar.",
    featureHref: "#/precos",
    columns: [
      {
        eyebrow: "VALORES DE REFERÊNCIA",
        links: [
          {
            label: "Tabela de preços",
            description: "Consulte os serviços com valores públicos.",
            href: "#/precos",
            icon: BarChart3,
          },
          {
            label: "Assistência informática",
            description: "Opções para configuração e manutenção.",
            href: "#/servicos?categoria=assistencia",
            icon: Wrench,
          },
          {
            label: "Projectos digitais",
            description: "Soluções avaliadas à medida.",
            href: "#/servicos?categoria=digital",
            icon: Code,
          },
        ],
      },
      {
        eyebrow: "PRÓXIMOS PASSOS",
        links: [
          {
            label: "Pedir orçamento",
            description: "Receba uma proposta para a sua necessidade.",
            href: "#/solicitar",
            icon: ArrowUpRight,
          },
          {
            label: "Como trabalhamos",
            description: "Conheça o processo de acompanhamento.",
            href: "#/sobre",
            icon: UserRound,
          },
          {
            label: "Falar com a equipa",
            description: "Estamos disponíveis para ajudar.",
            href: "#/contactos",
            icon: LifeBuoy,
          },
        ],
      },
    ],
  },
};

const NAV_ITEMS = [
  { label: "Início", routeKey: "", href: "#/", hasMenu: false },
  { label: "Soluções", routeKey: "servicos", hasMenu: true },
  { label: "Portfólio", routeKey: "portfolio", hasMenu: true },
  { label: "Preços", routeKey: "precos", hasMenu: true },
  { label: "Sobre nós", routeKey: "sobre", href: "#/sobre", hasMenu: false },
] as const;

export default function Navbar2({
  active = "",
  menu,
  setMenu,
}: {
  active?: string;
  menu?: boolean;
  setMenu?: (open: boolean) => void;
}) {
  const { user } = useApp();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const mobileOpen = menu ?? internalMobileOpen;
  const setMobileOpen = (next: boolean | ((previous: boolean) => boolean)) => {
    const resolved = typeof next === "function" ? next(mobileOpen) : next;
    setInternalMobileOpen(resolved);
    setMenu?.(resolved);
  };
  const activeMenu = openMenu ? MEGA_MENUS[openMenu] : null;
  const accountLabel = user ? (user.role === "admin" ? "Painel Admin" : "Minha área") : "Entrar";

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  const toggleMenu = (label: string) => {
    setOpenMenu((current) => (current === label ? null : label));
  };

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeAll();
    };
    const handleHashChange = () => closeAll();

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  return (
    <header ref={headerRef} className="app-header">
      <div className="header-topbar">
        <div className="nav-container header-topbar-inner">
          <span className="header-topbar-slogan">Smart Solutions, Better Results</span>
          <div className="header-topbar-right">
            <a
              href={`tel:${BUSINESS_CONTACT.phone}`}
              aria-label={`Ligar para ${BUSINESS_CONTACT.phoneDisplay}`}
            >
              <Icon name="phone" size={15} />
              <span>{BUSINESS_CONTACT.phoneDisplay}</span>
            </a>
            <a
              className="header-topbar-email"
              href={`mailto:${BUSINESS_CONTACT.email}`}
              aria-label={`Enviar email para ${BUSINESS_CONTACT.email}`}
            >
              <Icon name="mail" size={15} />
              <span>{BUSINESS_CONTACT.email}</span>
            </a>
            <a
              className="header-topbar-whatsapp"
              href={BUSINESS_CONTACT.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Contactar pelo WhatsApp"
            >
              <Icon name="message" size={15} />
              <span>WhatsApp</span>
            </a>
            <span className="header-topbar-note">Atendimento por marcação</span>
          </div>
        </div>
      </div>
      <div className="nav-container">
        <div className="nav-row">
          <Logo light />

          <nav className="nav-pill" aria-label="Navegação principal">
            {NAV_ITEMS.map((item) => {
              const isActive = active === item.routeKey;
              const isOpen = openMenu === item.label;

              if (!item.hasMenu) {
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={closeAll}
                    aria-current={isActive ? "page" : undefined}
                    className={`nav-item${isActive ? " is-active" : ""}`}
                  >
                    {item.label}
                  </a>
                );
              }

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => toggleMenu(item.label)}
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  className={`nav-item${isOpen || isActive ? " is-active" : ""}`}
                >
                  {item.label}
                  <ChevronDown
                    size={13}
                    className={isOpen ? "nav-chevron is-open" : "nav-chevron"}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </nav>

          <div className="nav-actions">
            <div className="nav-desktop-tools">
              <NotificationsMenu />
            </div>

            <a className="nav-login" href={user ? "#/conta" : "#/entrar"} onClick={closeAll}>
              {accountLabel}
            </a>
            <a className="nav-cta" href="#/solicitar" onClick={closeAll}>
              Falar com especialista
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>

            <div className="nav-mobile-actions">
              <NotificationsMenu />
              <button
                type="button"
                className="mobile-menu-toggle"
                onClick={() => setMobileOpen((open) => !open)}
                aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {activeMenu && (
          <motion.div
            key={openMenu}
            className="mega-panel"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <section className="mega-intro">
              <div className="mega-intro-copy">
                <span className="mega-overline">SUPORTE-TRABALHOS</span>
                <h2>{activeMenu.title}</h2>
                <p>{activeMenu.description}</p>
              </div>
              <a href={activeMenu.featureHref} className="mega-feature" onClick={closeAll}>
                <span className="mega-feature-icon">
                  <LifeBuoy size={18} aria-hidden="true" />
                </span>
                <strong>{activeMenu.featureTitle}</strong>
                <span>{activeMenu.featureDescription}</span>
                <span className="mega-feature-action">
                  Saber mais <ArrowRight size={14} aria-hidden="true" />
                </span>
              </a>
            </section>

            {activeMenu.columns.map((column) => (
              <section className="mega-column" key={column.eyebrow}>
                <h3>{column.eyebrow}</h3>
                <ul>
                  {column.links.map((link) => {
                    const LinkIcon = link.icon;
                    return (
                      <li key={link.label}>
                        <a href={link.href} className="mega-link" onClick={closeAll}>
                          <span className="mega-link-icon">
                            <LinkIcon size={17} aria-hidden="true" />
                          </span>
                          <span className="mega-link-copy">
                            <strong>{link.label}</strong>
                            <small>{link.description}</small>
                          </span>
                          {link.badge && <span className="mega-badge">{link.badge}</span>}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.div
            key="mobile-panel"
            className="mobile-menu-panel"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
          >
            <nav aria-label="Navegação móvel">
              {NAV_ITEMS.map((item) =>
                item.hasMenu ? (
                  <div className="mobile-nav-group" key={item.label}>
                    <button type="button" onClick={() => toggleMenu(item.label)}>
                      {item.label}
                      <ChevronDown
                        size={15}
                        className={openMenu === item.label ? "nav-chevron is-open" : "nav-chevron"}
                      />
                    </button>
                    {openMenu === item.label && activeMenu && (
                      <div className="mobile-submenu">
                        {activeMenu.columns.flatMap((column) =>
                          column.links.map((link) => (
                            <a href={link.href} key={link.label} onClick={closeAll}>
                              {link.label}
                              <small>{link.description}</small>
                            </a>
                          )),
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <a href={item.href} key={item.label} onClick={closeAll}>
                    {item.label}
                  </a>
                ),
              )}
            </nav>

            <div className="mobile-menu-actions">
              <a href={user ? "#/conta" : "#/entrar"} onClick={closeAll}>
                {accountLabel}
              </a>
              <a href="#/solicitar" onClick={closeAll}>
                Falar com especialista <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
