import { useEffect, useState, type FormEvent } from "react";
import { api, ApiError } from "../api";
import type { Company, InquiryInput, Service } from "../types";
import { ArrowIcon, CheckIcon, ClockIcon, MailIcon, PinIcon } from "./Icons";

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

  const hasError = (name: string) => !!errors[name]?.length;
  const fieldError = (name: string) =>
    hasError(name) ? (
      <span className="field__error" id={`${name}-error`}>
        {errors[name].join(" ")}
      </span>
    ) : null;

  return (
    <section className="section section--soft" id="contact" aria-labelledby="contact-title">
      <div className="container contact">
        <div className="contact__intro" data-reveal>
          <p className="eyebrow">Contact</p>
          <h2 id="contact-title">
            Let's build <span className="gradient-text">something</span>
          </h2>
          <p className="section-head__lead">
            Tell us what you need: a CAD/CAM/CAE tool, a trading EA, or a web or AI app. We'll reply with next steps.
          </p>
          <ul className="contact__info">
            {company.email && (
              <li>
                <span className="icon-tile icon-tile--sm icon-tile--soft">
                  <MailIcon size={18} />
                </span>
                <span>
                  <span className="contact__label">Email</span>
                  <a href={`mailto:${company.email}`}>{company.email}</a>
                </span>
              </li>
            )}
            {company.location && (
              <li>
                <span className="icon-tile icon-tile--sm icon-tile--soft">
                  <PinIcon size={18} />
                </span>
                <span>
                  <span className="contact__label">Based in</span>
                  {company.location}, working with clients anywhere
                </span>
              </li>
            )}
            <li>
              <span className="icon-tile icon-tile--sm icon-tile--soft">
                <ClockIcon size={18} />
              </span>
              <span>
                <span className="contact__label">What happens next</span>
                We read every message and reply with next steps
              </span>
            </li>
          </ul>
        </div>

        <form className="card form" onSubmit={submit} noValidate data-reveal>
          <div className="form__row">
            <label className="field">
              <span className="field__label">Name</span>
              <input
                required
                value={form.name}
                onChange={update("name")}
                autoComplete="name"
                placeholder="Juan dela Cruz"
                aria-invalid={hasError("name") || undefined}
                aria-describedby="name-error"
              />
              {fieldError("name")}
            </label>
            <label className="field">
              <span className="field__label">Email</span>
              <input
                required
                type="email"
                value={form.email}
                onChange={update("email")}
                autoComplete="email"
                placeholder="you@company.com"
                aria-invalid={hasError("email") || undefined}
                aria-describedby="email-error"
              />
              {fieldError("email")}
            </label>
          </div>
          <div className="form__row">
            <label className="field">
              <span className="field__label">
                Company <span className="field__optional">optional</span>
              </span>
              <input value={form.company} onChange={update("company")} autoComplete="organization" placeholder="Company name" />
            </label>
            <label className="field">
              <span className="field__label">Service</span>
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
            <span className="field__label">Project details</span>
            <textarea
              required
              rows={5}
              value={form.message}
              onChange={update("message")}
              placeholder="What are you building, who is it for, and when do you need it?"
              aria-invalid={hasError("message") || undefined}
              aria-describedby="message-error"
            />
            {fieldError("message")}
          </label>
          <label className="honeypot" aria-hidden="true">
            Website
            <input tabIndex={-1} autoComplete="off" value={form.website} onChange={update("website")} />
          </label>
          <button className="btn btn--primary btn--lg btn--block" type="submit" disabled={status === "sending"}>
            {status === "sending" ? (
              <>
                <span className="spinner" aria-hidden="true" /> Sending…
              </>
            ) : (
              <>
                Send message <ArrowIcon />
              </>
            )}
          </button>
          <p className={`form__status form__status--${status}`} role="status" aria-live="polite">
            {status === "sent" && <CheckIcon size={16} />}
            {status === "sent" || status === "error" ? message : ""}
          </p>
        </form>
      </div>
    </section>
  );
}
