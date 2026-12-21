import { useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "../api";
import type { Company, InquiryInput, Service } from "../types";

interface Props {
  company: Company;
  services: Service[];
  presetService: string;
}

const EMPTY: InquiryInput = { name: "", email: "", company: "", service: "", message: "", website: "" };

export function Contact({ company, services, presetService }: Props) {
  const [form, setForm] = useState<InquiryInput>(EMPTY);
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (presetService) setForm((f) => ({ ...f, service: presetService }));
  }, [presetService]);

  const update = (field: keyof InquiryInput) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setErrors({});
    try {
      const res = await api.sendInquiry(form);
      setStatus("sent");
      setMessage(res.detail);
      setForm(EMPTY);
    } catch (err) {
      setStatus("error");
      if (err instanceof ApiError) {
        setErrors(err.fields);
        setMessage(err.status === 429 ? "Too many messages. Please try again later." : "Please check the form and try again.");
      } else {
        setMessage("We couldn't send your message. Please try again.");
      }
    }
  }

  const fieldError = (name: string) =>
    errors[name]?.length ? (
      <span className="field__error" id={`${name}-error`}>
        {errors[name].join(" ")}
      </span>
    ) : null;

  return (
    <section className="section section--tinted" id="contact" aria-labelledby="contact-title">
      <div className="container contact">
        <div>
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title">Let's build something</h2>
          <p>Tell us what you need: a CAD/CAM/CAE tool, a trading EA, or a web or AI app. We'll reply with next steps.</p>
          {company.email && (
            <p>
              Or email us at <a href={`mailto:${company.email}`}>{company.email}</a>
            </p>
          )}
        </div>

        <form className="card form" onSubmit={submit} noValidate>
          <div className="form__row">
            <label className="field">
              <span>Name</span>
              <input required value={form.name} onChange={update("name")} autoComplete="name" aria-describedby="name-error" />
              {fieldError("name")}
            </label>
            <label className="field">
              <span>Email</span>
              <input required type="email" value={form.email} onChange={update("email")} autoComplete="email" aria-describedby="email-error" />
              {fieldError("email")}
            </label>
          </div>
          <div className="form__row">
            <label className="field">
              <span>Company (optional)</span>
              <input value={form.company} onChange={update("company")} autoComplete="organization" />
            </label>
            <label className="field">
              <span>Service</span>
              <select value={form.service} onChange={update("service")}>
                <option value="">Not sure yet</option>
                {services.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span>Project details</span>
            <textarea required rows={5} value={form.message} onChange={update("message")} aria-describedby="message-error" />
            {fieldError("message")}
          </label>
          <label className="honeypot" aria-hidden="true">
            Website
            <input tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} />
          </label>
          <button className="btn btn--primary" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending…" : "Send message"}
          </button>
          <p className={`form__status form__status--${status}`} role="status" aria-live="polite">
            {status === "sent" || status === "error" ? message : ""}
          </p>
        </form>
      </div>
    </section>
  );
}
