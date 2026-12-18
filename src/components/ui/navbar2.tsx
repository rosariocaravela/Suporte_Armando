import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Languages, Menu, X } from "lucide-react";
import {
  FaXTwitter,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
  FaWhatsapp,
} from "react-icons/fa6";
import { useApp } from "@/context/AppContext";
import { Logo } from "@/components/Icons";
import { NotificationsMenu } from "@/components/NotificationsMenu";

type MegaColumn = {
  eyebrow: string;
  links: { label: string; href: string; badge?: string }[];
};

type MegaMenu = {
  columns: MegaColumn[];
  footerLinks?: { label: string; href: string }[];
  showSocials?: boolean;
  image: { src: string; alt: string };
  imageCaption?: string;
};

const SOLUTIONS_MENU: MegaMenu = {
  columns: [
    {
      eyebrow: "Áreas de Serviço",
      links: [
        {
          label: "Desenvolvimento de software",
          href: "#/servicos?categoria=digital",
          badge: "Popular",
        },
        { label: "Manutenção e suporte", href: "#/servicos?categoria=assistencia" },
        { label: "Dados e inteligência", href: "#/servicos?categoria=dados" },
      ],
    },
    {
      eyebrow: "Como Trabalhamos",
      links: [
        { label: "Todos os serviços", href: "#/servicos" },
        { label: "Sobre nós", href: "#/sobre" },
        { label: "Pedir avaliação", href: "#/solicitar" },
      ],
    },
  ],
  footerLinks: [
    { label: "Tabela de preços", href: "#/precos" },
    { label: "Fale connosco", href: "#/contactos" },
  ],
  showSocials: true,
  image: {
    src: "/images/shop-software.png",
    alt: "Desenvolvimento de aplicações e soluções digitais",
  },
  imageCaption: "Soluções práticas e à medida do seu negócio",
};

const PRICING_MENU: MegaMenu = {
  columns: [
    {
      eyebrow: "Valores de Referência",
      links: [
        { label: "Configuração e suporte", href: "#/precos" },
        { label: "Software e dados", href: "#/precos", badge: "Desde 80 €" },
        { label: "Projetos à medida", href: "#/solicitar" },
      ],
    },
    {
      eyebrow: "Acompanhamento",
      links: [
        { label: "Pedir orçamento", href: "#/solicitar" },
        { label: "Acompanhar propostas", href: "#/conta" },
        { label: "Tirar dúvidas", href: "#/contactos" },
      ],
    },
  ],
  footerLinks: [{ label: "Sem surpresas antes da confirmação", href: "#/precos" }],
  image: {
    src: "/images/maintenance.png",
    alt: "Assistência informática e configuração transparente",
  },
  imageCaption: "Valores claros antes de qualquer intervenção",
};

const PORTFOLIO_MENU: MegaMenu = {
  columns: [
    {
      eyebrow: "Demos Interativas (MySQL)",
      links: [
        { label: "Papelaria+ · Vendas & Stock", href: "#/demo/gestock", badge: "Ao vivo" },
        { label: "Dia a Dia · Agenda", href: "#/demo/agenda-mais" },
        { label: "Florir · Encomendas", href: "#/demo/essencia" },
      ],
    },
    {
      eyebrow: "Explorar",
      links: [
        { label: "Ver todo o portfólio", href: "#/portfolio" },
        { label: "Exemplos de assistência", href: "#/portfolio" },
        { label: "Quero uma aplicação assim", href: "#/solicitar?servico=aplicacoes-web" },
      ],
    },
  ],
  footerLinks: [{ label: "Dados guardados em tempo real no MySQL", href: "#/portfolio" }],
  image: {
    src: "/images/studio.png",
    alt: "Espaço de desenvolvimento e portfólio interativo",
  },
  imageCaption: "Experimente aplicações reais antes de decidir",
};

const MEGA_MENUS: Record<string, MegaMenu> = {
  Soluções: SOLUTIONS_MENU,
  Preços: PRICING_MENU,
  Portfólio: PORTFOLIO_MENU,
};

const NAV_ITEMS = [
  { label: "Soluções", routeKey: "servicos", hasMenu: true },
  { label: "Preços", routeKey: "precos", hasMenu: true },
  { label: "Portfólio", routeKey: "portfolio", hasMenu: true },
  { label: "Sobre nós", routeKey: "sobre", hasMenu: false, href: "#/sobre" },
  { label: "Contactos", routeKey: "contactos", hasMenu: false, href: "#/contactos" },
] as const;

const LANGUAGES = [
  { code: "PT", label: "Português" },
  { code: "EN", label: "English" },
  { code: "FR", label: "Français" },
  { code: "ES", label: "Español" },
] as const;

const SOCIALS = [
  { href: "#/contactos", label: "WhatsApp", icon: FaWhatsapp },
  { href: "#/contactos", label: "Instagram", icon: FaInstagram },
  { href: "#/contactos", label: "LinkedIn", icon: FaLinkedin },
  { href: "#/contactos", label: "X", icon: FaXTwitter },
  { href: "#/contactos", label: "YouTube", icon: FaYoutube },
];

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
  const [langOpen, setLangOpen] = useState(false);
  const [language, setLanguage] = useState<(typeof LANGUAGES)[number]>(LANGUAGES[0]);
  const headerRef = useRef<HTMLElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  const mobileOpen = menu ?? internalMobileOpen;
  const setMobileOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === "function" ? next(mobileOpen) : next;
    setInternalMobileOpen(resolved);
    setMenu?.(resolved);
  };

  const initials = user
    ? user.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join("")
    : "";

  const toggleMenu = (label: string, hasMenu: boolean) => {
    if (!hasMenu) {
      setOpenMenu(null);
      return;
    }
    setLangOpen(false);
    setOpenMenu((current) => (current === label ? null : label));
  };

  const closeAll = () => {
    setOpenMenu(null);
    setLangOpen(false);
    setMobileOpen(false);
  };

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
        setLangOpen(false);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setLangOpen(false);
        setMobileOpen(false);
      }
    };
    const handleHashChange = () => {
      setOpenMenu(null);
      setLangOpen(false);
      setMobileOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  const activeMenu = openMenu ? MEGA_MENUS[openMenu] : null;

  return (
    <header ref={headerRef} className="sticky top-0 z-40 flex justify-center px-4 py-3">
      <div className="w-full max-w-7xl">
        <motion.div
          layout
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-3xl border border-slate-200/80 bg-white/95 backdrop-blur-md shadow-[0_2px_8px_rgba(11,19,43,0.04),0_16px_38px_-10px_rgba(29,78,216,0.12)]"
        >
          {/* Top row */}
          <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-7">
            <Logo />

            {/* Desktop nav */}
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
              {NAV_ITEMS.map((item) => {
                const isOpen = openMenu === item.label;
                const isRouteActive = active === item.routeKey;
                if (!item.hasMenu) {
                  return (
                    <a
                      key={item.label}
                      href={item.href}
                      onClick={() => closeAll()}
                      aria-current={isRouteActive ? "page" : undefined}
                      className={`rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${
                        isRouteActive
                          ? "bg-blue-50 text-blue-600 font-semibold"
                          : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                      }`}
                    >
                      {item.label}
                    </a>
                  );
                }
                return (
                  <button
                    type="button"
                    key={item.label}
                    onClick={() => toggleMenu(item.label, item.hasMenu)}
                    aria-expanded={isOpen}
                    className={`flex items-center gap-1 rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${
                      isOpen
                        ? "bg-slate-100 text-slate-900"
                        : isRouteActive
                          ? "bg-blue-50 text-blue-600 font-semibold"
                          : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                    }`}
                  >
                    {item.label}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                );
              })}
            </nav>

            {/* Right actions */}
            <div className="hidden shrink-0 items-center gap-2.5 lg:flex">
              {/* Language switcher */}
              <div className="relative" ref={langRef}>
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    setLangOpen((v) => !v);
                  }}
                  aria-expanded={langOpen}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition-colors ${
                    langOpen
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-600 hover:bg-slate-100/80"
                  }`}
                >
                  <Languages className="h-4 w-4" />
                  {language.code}
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-300 ${
                      langOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {langOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 top-full z-30 mt-2 w-44 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_12px_32px_-8px_rgba(16,29,53,0.16)]"
                    >
                      {LANGUAGES.map((lng) => (
                        <button
                          type="button"
                          key={lng.code}
                          onClick={() => {
                            setLanguage(lng);
                            setLangOpen(false);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <span>
                            {lng.label} <span className="text-slate-400">({lng.code})</span>
                          </span>
                          {lng.code === language.code && (
                            <Check className="h-4 w-4 text-blue-600" />
                          )}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <NotificationsMenu />

              <a
                href={user ? "#/conta" : "#/entrar"}
                onClick={() => closeAll()}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                  user
                    ? "border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
                    : "border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100"
                }`}
              >
                {user && (
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-blue-600 text-[11px] font-bold text-white">
                    {initials || "ST"}
                  </span>
                )}
                {user ? (user.role === "admin" ? "Painel Admin" : "Minha área") : "Entrar"}
              </a>

              <a
                href="#/solicitar"
                onClick={() => closeAll()}
                className="rounded-full bg-gradient-to-r from-[#0B132B] to-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-110"
              >
                Solicitar serviço
              </a>
            </div>

            {/* Mobile right icons + trigger */}
            <div className="flex items-center gap-2 lg:hidden">
              <NotificationsMenu />
              <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                className="flex items-center justify-center rounded-full p-2 text-slate-700 hover:bg-slate-100"
                aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>

          {/* Desktop mega dropdown */}
          <AnimatePresence initial={false}>
            {activeMenu && (
              <motion.div
                key={openMenu}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="hidden overflow-hidden border-t border-slate-100 lg:block"
              >
                <div className="grid grid-cols-[1fr_1fr_auto] gap-10 px-8 pb-8 pt-6">
                  {activeMenu.columns.map((col, colIdx) => (
                    <div key={col.eyebrow} className="flex flex-col gap-5">
                      <span className="w-fit rounded-full border border-slate-200 px-3.5 py-1 text-xs font-medium text-slate-500">
                        {col.eyebrow}
                      </span>
                      <ul className="flex flex-col gap-3.5">
                        {col.links.map((link) => (
                          <li key={link.label}>
                            <a
                              href={link.href}
                              onClick={() => closeAll()}
                              className="group flex items-center gap-2 text-lg font-semibold text-slate-900 transition-colors hover:text-blue-600"
                            >
                              {link.label}
                              {link.badge && (
                                <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white group-hover:bg-blue-700">
                                  {link.badge}
                                </span>
                              )}
                            </a>
                          </li>
                        ))}
                      </ul>

                      {colIdx === activeMenu.columns.length - 1 && activeMenu.footerLinks && (
                        <div className="mt-auto flex flex-col gap-2 pt-8">
                          {activeMenu.footerLinks.map((item) => (
                            <a
                              key={item.label}
                              href={item.href}
                              onClick={() => closeAll()}
                              className="text-sm text-slate-400 transition-colors hover:text-slate-700"
                            >
                              {item.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Preview image */}
                  <div className="relative hidden h-60 w-72 flex-col justify-end overflow-hidden rounded-2xl md:flex">
                    <img
                      src={activeMenu.image.src}
                      alt={activeMenu.image.alt}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    {activeMenu.imageCaption && (
                      <div className="relative z-10 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-4 pt-12">
                        <p className="text-sm font-medium text-white">
                          {activeMenu.imageCaption}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {activeMenu.showSocials && (
                  <div className="flex items-center gap-4 px-8 pb-7">
                    {SOCIALS.map(({ href, label, icon: SocialIcon }) => (
                      <a
                        key={label}
                        href={href}
                        onClick={() => closeAll()}
                        aria-label={label}
                        className="text-slate-600 transition-colors hover:text-blue-600"
                      >
                        <SocialIcon className="h-5 w-5" />
                      </a>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile panel */}
          <AnimatePresence initial={false}>
            {mobileOpen && (
              <motion.div
                key="mobile-panel"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden border-t border-slate-100 lg:hidden"
              >
                <div className="flex flex-col gap-1 px-5 pb-6 pt-3">
                  {NAV_ITEMS.map((item) =>
                    item.hasMenu ? (
                      <div key={item.label} className="flex flex-col">
                        <button
                          type="button"
                          onClick={() => toggleMenu(item.label, true)}
                          className="flex items-center justify-between rounded-xl px-3 py-3 text-left text-base font-medium text-slate-700 hover:bg-slate-50"
                        >
                          {item.label}
                          <ChevronDown
                            className={`h-4 w-4 transition-transform ${
                              openMenu === item.label ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        {openMenu === item.label && activeMenu && (
                          <div className="ml-3 mb-2 flex flex-col gap-2.5 border-l-2 border-blue-100 pl-4 pt-1">
                            {activeMenu.columns.flatMap((c) =>
                              c.links.map((link) => (
                                <a
                                  key={link.label}
                                  href={link.href}
                                  onClick={() => closeAll()}
                                  className="flex items-center gap-2 py-1 text-sm font-medium text-slate-600 hover:text-blue-600"
                                >
                                  {link.label}
                                  {link.badge && (
                                    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold uppercase text-white">
                                      {link.badge}
                                    </span>
                                  )}
                                </a>
                              )),
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <a
                        key={item.label}
                        href={item.href}
                        onClick={() => closeAll()}
                        className="flex items-center justify-between rounded-xl px-3 py-3 text-left text-base font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {item.label}
                      </a>
                    ),
                  )}

                  {/* Mobile language switcher */}
                  <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-4">
                    <span className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Idioma
                    </span>
                    <div className="flex flex-wrap gap-2 px-3">
                      {LANGUAGES.map((lng) => (
                        <button
                          type="button"
                          key={lng.code}
                          onClick={() => setLanguage(lng)}
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            lng.code === language.code
                              ? "border-slate-900 bg-slate-900 text-white"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {lng.code}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
                    <a
                      href={user ? "#/conta" : "#/entrar"}
                      onClick={() => closeAll()}
                      className="rounded-full border border-slate-200 bg-slate-50 px-5 py-2.5 text-center text-sm font-semibold text-slate-900"
                    >
                      {user ? (user.role === "admin" ? "Painel Admin" : "Minha área") : "Entrar"}
                    </a>
                    <a
                      href="#/solicitar"
                      onClick={() => closeAll()}
                      className="rounded-full bg-[#101D35] px-5 py-2.5 text-center text-sm font-semibold text-white"
                    >
                      Solicitar serviço
                    </a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </header>
  );
}
