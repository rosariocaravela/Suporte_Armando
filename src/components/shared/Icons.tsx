import type { ReactNode } from "react";

export type IconName =
  | "arrow"
  | "code"
  | "tool"
  | "check"
  | "message"
  | "menu"
  | "close"
  | "spark"
  | "monitor"
  | "mail"
  | "phone"
  | "chevron"
  | "upload"
  | "chart"
  | "printer"
  | "camera"
  | "search"
  | "bell"
  | "file"
  | "refresh"
  | "instagram"
  | "facebook"
  | "eye"
  | "eyeOff";

export function Icon({
  name = "arrow",
  size = 20,
  className,
}: {
  name?: IconName;
  size?: number;
  className?: string;
}) {
  const paths: Record<IconName, ReactNode> = {
    arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
    code: <path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-13-2 20" />,
    tool: <path d="M14 6a5 5 0 0 0-6 6L3 17a2.8 2.8 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-3 3-4-4 3-3Z" />,
    check: <path d="m5 12 4 4L19 6" />,
    message: (
      <>
        <path d="M21 11.5a9 9 0 0 1-13.2 8L3 21l1.5-4.8A9 9 0 1 1 21 11.5Z" />
        <path d="M8 8c0 4 4 8 8 8l1-2-3-1-1 1-3-3 1-1-1-3-2 1Z" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    spark: <path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z" />,
    monitor: (
      <>
        <rect x="3" y="3" width="18" height="13" rx="2" />
        <path d="M8 21h8m-4-5v5" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),
    phone: (
      <path d="M5 3h4l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v4c0 2-2 3-4 2A20 20 0 0 1 3 7c-1-2 0-4 2-4Z" />
    ),
    chevron: <path d="m9 5 7 7-7 7" />,
    upload: <path d="M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5" />,
    chart: (
      <>
        <path d="M4 20V10m6 10V4m6 16v-7m4 7H2" />
        <path d="m4 7 6-4 6 6 4-3" />
      </>
    ),
    printer: (
      <>
        <path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
        <path d="M7 14h10v7H7zM17 11h.01" />
      </>
    ),
    camera: (
      <>
        <path d="m14 8 7-3v14l-7-3" />
        <rect x="3" y="6" width="11" height="12" rx="2" />
        <path d="M8 18v3m-3 0h6" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    ),
    bell: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" />,
    file: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </>
    ),
    refresh: (
      <>
        <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
        <path d="M3 21v-5h5" />
      </>
    ),
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.6" />
      </>
    ),
    facebook: (
      <path d="M14 21v-8h3l.5-3H14V8.3c0-.9.3-1.6 1.7-1.6h1.9V4a25 25 0 0 0-2.7-.2c-2.7 0-4.6 1.6-4.6 4.7V10H7.5v3h2.8v8" />
    ),
    eye: (
      <>
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    eyeOff: (
      <>
        <path d="m3 3 18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
        <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a14 14 0 0 1-3 3.9M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7a10 10 0 0 0 4-.8" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {paths[name]}
    </svg>
  );
}

export function LinkButton({
  children,
  to,
  secondary = false,
  className = "",
}: {
  children: ReactNode;
  to: string;
  secondary?: boolean;
  className?: string;
}) {
  return (
    <a
      href={`#/${to}`}
      className={`button ${secondary ? "button-secondary" : "button-primary"} ${className}`}
    >
      {children}
      <Icon name="arrow" size={17} />
    </a>
  );
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <a
      href="#/"
      className={`logo brand-logo ${light ? "logo-light" : ""}`}
      aria-label="Suporte-Trabalhos — Início"
    >
      <img className="brand-mark" src="/logo/Suporte-Trabalhos-mark.png" alt="" />
      <span className="brand-wordmark">
        <strong>Suporte-Trabalhos</strong>
        <small>SOLUÇÕES TECNOLÓGICAS</small>
      </span>
    </a>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  children,
  link,
  to,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
  link?: string;
  to?: string;
}) {
  return (
    <div className="section-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h2>{title}</h2>
        {children && <p>{children}</p>}
      </div>
      {link && to && (
        <a className="text-link" href={`#/${to}`}>
          {link}
          <Icon size={17} />
        </a>
      )}
    </div>
  );
}

export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="page-intro container">
      <div className="breadcrumbs">
        <a href="#/">Início</a>
        <Icon name="chevron" size={12} />
        <span>{eyebrow}</span>
      </div>
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      {children && <p>{children}</p>}
    </div>
  );
}
