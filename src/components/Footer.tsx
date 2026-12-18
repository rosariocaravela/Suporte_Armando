import { Icon, Logo } from "./Icons";

export function Footer() {
  return (
    <footer className="site-footer refined-footer">
      <div className="container">
        <div className="refined-footer-main">
          <div className="refined-footer-brand">
            <Logo />
            <p>
              Aplicações para o seu negócio.
              <br />
              Cuidado com a sua tecnologia.
            </p>
          </div>
          <nav aria-label="Navegação do rodapé">
            <a href="#/servicos">Serviços</a>
            <a href="#/precos">Preços</a>
            <a href="#/portfolio">Portfólio</a>
            <a href="#/sobre">Sobre nós</a>
            <a href="#/contactos">Contactos</a>
            <a href="#/conta">Minha área</a>
          </nav>
          <div className="refined-footer-contact">
            <span>COMEÇAMOS COM UMA CONVERSA?</span>
            <a href="#/solicitar">
              Conte-nos o que precisa <Icon size={19} />
            </a>
            <small>
              <i /> Atendimento por marcação
            </small>
          </div>
        </div>
        <div className="refined-footer-bottom">
          <span>
            © {new Date().getFullYear()} Suporte-Trabalhos. Todos os direitos reservados.
          </span>
          <span>Tecnologia próxima. Soluções à medida.</span>
          <a href="#/contactos">Fale connosco ↗</a>
        </div>
      </div>
    </footer>
  );
}
