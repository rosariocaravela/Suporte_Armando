import { useEffect, useRef, useState, type FormEvent } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { BUSINESS_CONTACT } from "@shared/constants/contact";
import type { ServiceRequestItem } from "@shared/types";
import { Icon, PageIntro } from "../../../components/shared/Icons";
import { useApp } from "../../../context/AppContext";

const SERVICE_AREAS = [
  { category: "digital", label: "Desenvolvimento de aplicações" },
  { category: "assistencia", label: "Assistência informática" },
  { category: "dados", label: "Dados e inteligência" },
] as const;

function RequestForm({ contact = false, query = "" }: { contact?: boolean; query?: string }) {
  const { services, submitRequest, showToast } = useApp();
  const params = new URLSearchParams(query);
  const preselectedService = params.get("servico") || "";
  const prefilledSubject = params.get("assunto") || "";

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceId, setServiceId] = useState(preselectedService);
  const [message, setMessage] = useState(
    prefilledSubject ? `Gostaria de solicitar informações sobre: ${prefilledSubject}.` : "",
  );
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [createdRequest, setCreatedRequest] = useState<ServiceRequestItem | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (preselectedService) setServiceId(preselectedService);
  }, [preselectedService]);

  useEffect(() => {
    if (createdRequest) dialogRef.current?.showModal();
  }, [createdRequest]);

  const selectedService = services.find((s) => s.id === serviceId);
  const selectedArea = SERVICE_AREAS.find((area) => serviceId === `area:${area.category}`);
  const selectedCategory = selectedService?.category || selectedArea?.category;

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (fileError || submitting) return;
    setFormError("");
    setSubmitting(true);

    try {
      const chosenName =
        selectedService?.name ||
        selectedArea?.label ||
        prefilledSubject ||
        (contact ? "Contacto geral" : "Solução personalizada");
      const category = selectedCategory || "digital";

      const fd = new FormData();
      fd.append("name", name.trim());
      fd.append("email", email.trim());
      if (phone.trim()) fd.append("phone", phone.trim());
      if (selectedService?.id) fd.append("serviceId", selectedService.id);
      fd.append("serviceName", chosenName);
      fd.append("category", category);
      fd.append("isContactOnly", contact ? "true" : "false");
      fd.append("message", message.trim());
      if (file) fd.append("attachment", file);

      const saved = await submitRequest(fd);
      setCreatedRequest(saved);
      setMessage("");
      setFile(null);
      showToast(`Pedido ${saved.code} registado na base de dados.`, "success");
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <form className="request-form" onSubmit={handleSubmit}>
        <div className="form-heading">
          <h2>{contact ? "Envie-nos uma mensagem." : "Conte-nos o que tem em mente."}</h2>
          <p>
            {contact
              ? "Tem uma dúvida? Este é um bom ponto de partida."
              : "Não precisa de ter tudo definido. Começamos com uma conversa."}
          </p>
        </div>

        <div className="form-row">
          <label>
            Nome completo <span>*</span>
            <input
              name="name"
              autoComplete="name"
              placeholder="O seu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={120}
            />
          </label>
          <label>
            Telefone / WhatsApp {!contact && <span>*</span>}
            <input
              type="tel"
              name="phone"
              autoComplete="tel"
              placeholder="O seu número de contacto"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required={!contact}
              pattern="[+0-9 \(\)\-]{6,25}"
              title="Introduza um número de telefone válido, com 6 a 25 caracteres."
            />
          </label>
        </div>

        <label>
          E-mail <span>*</span>
          <input
            type="email"
            name="email"
            autoComplete="email"
            placeholder="nome@exemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            maxLength={200}
          />
        </label>

        {!contact && (
          <>
            <label>
              Serviço pretendido <span>*</span>
              <select
                name="service"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                required
              >
                <option value="">Selecione um serviço</option>
                <optgroup label="Áreas de serviço">
                  {SERVICE_AREAS.map((area) => (
                    <option key={area.category} value={`area:${area.category}`}>
                      {area.label}
                    </option>
                  ))}
                </optgroup>
                {SERVICE_AREAS.map((area) => {
                  const categoryServices = services.filter(
                    (service) => service.category === area.category,
                  );
                  if (categoryServices.length === 0) return null;

                  return (
                    <optgroup key={area.category} label={`Serviços · ${area.label}`}>
                      {categoryServices.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name}
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
                <option value="outro">Ainda não sei — preciso de orientação</option>
              </select>
            </label>
          </>
        )}

        <label>
          {contact ? "Mensagem" : "Descrição da necessidade"} <span>*</span>
          <textarea
            name="message"
            rows={5}
            required
            minLength={10}
            maxLength={5000}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Fale-nos da sua ideia, do seu negócio ou do problema que precisa de resolver…"
          />
        </label>

        {!contact && (
          <label className="upload-field">
            <Icon name="upload" size={22} />
            <strong>{file ? file.name : "Adicionar um anexo (opcional)"}</strong>
            <small>PDF, JPG ou PNG · máximo 5 MB · guardado no servidor</small>
            <input
              type="file"
              name="attachment"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => {
                const chosen = e.target.files?.[0];
                if (
                  chosen &&
                  (chosen.size > 5 * 1024 * 1024 ||
                    !["application/pdf", "image/jpeg", "image/png"].includes(chosen.type))
                ) {
                  setFileError("Escolha um PDF, JPG ou PNG até 5 MB.");
                  e.target.value = "";
                  setFile(null);
                } else {
                  setFile(chosen || null);
                  setFileError("");
                }
              }}
            />
          </label>
        )}

        {(fileError || formError) && (
          <p className="form-error" role="alert">
            {fileError || formError}
          </p>
        )}

        <button
          className="button button-primary"
          type="submit"
          disabled={!!fileError || submitting}
        >
          {submitting ? "A registar pedido…" : contact ? "Enviar mensagem" : "Enviar solicitação"}
          <Icon size={18} />
        </button>
        <small className="required-note">* Campos obrigatórios</small>
      </form>

      <dialog
        ref={dialogRef}
        className="confirmation"
        onCancel={() => setCreatedRequest(null)}
        onClose={() => setCreatedRequest(null)}
      >
        <div className="confirmation-icon">
          <Icon name="check" size={28} />
        </div>
        <div className="eyebrow">PEDIDO REGISTADO · {createdRequest?.code}</div>
        <h2>{contact ? "A sua mensagem foi enviada." : "O seu pedido foi registado."}</h2>
        <p>
          Guardámos o pedido <strong>{createdRequest?.code}</strong> ({createdRequest?.serviceName}
          ). A nossa equipa irá analisar a solicitação e entrará em contacto através dos dados que
          indicou.
        </p>
        <button
          type="button"
          autoFocus
          className="button button-secondary confirmation-close"
          onClick={() => {
            dialogRef.current?.close();
            setCreatedRequest(null);
          }}
        >
          Fechar <Icon name="check" size={17} />
        </button>
      </dialog>
    </>
  );
}

function ContactAside() {
  return (
    <aside className="contact-aside">
      <div className="eyebrow">ESTAMOS POR PERTO</div>
      <h2>
        Uma conversa pode
        <br />
        ser o início de algo bom.
      </h2>
      <p>Descreva o que precisa, sem complicações. Queremos perceber como podemos ajudar.</p>
      <div className="contact-lines">
        <a
          href={BUSINESS_CONTACT.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Contactar pelo WhatsApp no número ${BUSINESS_CONTACT.phoneDisplay}`}
        >
          <span className="contact-icon">
            <FaWhatsapp aria-hidden="true" size={22} />
          </span>
          <div>
            <h4>WhatsApp</h4>
            <span>{BUSINESS_CONTACT.phoneDisplay} · Atendimento por marcação</span>
          </div>
        </a>
        <a href={`mailto:${BUSINESS_CONTACT.email}`}>
          <span className="contact-icon">
            <Icon name="mail" size={22} />
          </span>
          <div>
            <h4>E-mail</h4>
            <span>{BUSINESS_CONTACT.email}</span>
          </div>
        </a>
      </div>
    </aside>
  );
}

export function ContactRequestPage({
  request = false,
  query = "",
}: {
  request?: boolean;
  query?: string;
}) {
  return (
    <>
      <PageIntro
        eyebrow={request ? "SOLICITAR SERVIÇO" : "CONTACTOS"}
        title={request ? "O próximo passo é simples." : "Vamos conversar?"}
      >
        {request
          ? "Diga-nos o que precisa. Vamos encontrar o melhor caminho para a sua ideia."
          : "Uma ideia, uma dúvida ou um desafio tecnológico. Estamos aqui para ouvir."}
      </PageIntro>
      <section className="container contact-layout">
        <RequestForm key={request ? "request" : "contact"} contact={!request} query={query} />
        <ContactAside />
      </section>
    </>
  );
}
