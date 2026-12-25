import { Icon, Logo } from "../shared/Icons";
import { BUSINESS_CONTACT } from "@shared/constants/contact";

export function Footer() {
  return (
    <footer className="site-footer refined-footer">
      <div className="container">
        <div className="refined-footer-main">
          <div className="refined-footer-brand">
            <Logo light />
            <p>Aplicações digitais e suporte técnico para o seu negócio.</p>
            <span className="refined-footer-brand-label">CANAIS DE CONTACTO</span>
            <div className="refined-footer-brand-actions">
              <a href={`mailto:${BUSINESS_CONTACT.email}`} aria-label="Enviar email">
                <Icon name="mail" size={18} />
              </a>
              <a href="#/contactos" aria-label="Abrir página de contactos">
                <Icon name="message" size={18} />
              </a>
              <a
                href={BUSINESS_CONTACT.instagramUrl}
                aria-label="Abrir Instagram"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="instagram" size={18} />
              </a>
              <a
                href={BUSINESS_CONTACT.facebookUrl}
                aria-label="Abrir Facebook"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="facebook" size={18} />
              </a>
            </div>
          </div>
          <nav className="refined-footer-column" aria-label="Ligações úteis">
            <h2>Ligações rápidas</h2>
            <a href="#/">
              <Icon name="monitor" size={18} /> Início
            </a>
            <a href="#/sobre">
              <Icon name="spark" size={18} /> Sobre nós
            </a>
            <a href="#/portfolio">
              <Icon name="code" size={18} /> Portfólio
            </a>
            <a href="#/precos">
              <Icon name="chart" size={18} /> Preços
            </a>
            <a href="#/conta">
              <Icon name="file" size={18} /> Minha área
            </a>
          </nav>
          <nav className="refined-footer-column" aria-label="Serviços">
            <h2>Serviços</h2>
            <a href="#/servicos?categoria=digital">
              <Icon name="code" size={18} /> Desenvolvimento de software
            </a>
            <a href="#/servicos?categoria=assistencia">
              <Icon name="tool" size={18} /> Manutenção e suporte
            </a>
            <a href="#/servicos?categoria=dados">
              <Icon name="chart" size={18} /> Dados e inteligência
            </a>
            <a href="#/servicos">
              <Icon name="arrow" size={18} /> Todos os serviços
            </a>
          </nav>
          <div className="refined-footer-contact">
            <span>CLIENTE</span>
            <a className="refined-footer-contact-link" href={`tel:${BUSINESS_CONTACT.phone}`}>
              <Icon name="phone" size={18} />
              {BUSINESS_CONTACT.phoneDisplay}
            </a>
            <a className="refined-footer-contact-link" href={`mailto:${BUSINESS_CONTACT.email}`}>
              <Icon name="mail" size={18} />
              {BUSINESS_CONTACT.email}
            </a>
            <p className="refined-footer-contact-note">
              <Icon name="check" size={18} /> Atendimento por marcação
            </p>
            <a className="refined-footer-contact-cta" href="#/contactos">
              Contacte-nos <Icon size={18} />
            </a>
            <a className="refined-footer-proposal" href="#/solicitar">
              Pedir uma proposta
            </a>
          </div>
        </div>
        <div className="refined-footer-bottom">
          <span>© {new Date().getFullYear()} Suporte-Trabalhos. Todos os direitos reservados.</span>
          <span>Tecnologia próxima. Soluções à medida.</span>
        </div>
      </div>
    </footer>
  );
}
