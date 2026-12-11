import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { getLocalizedFallbackSnapshot } from '../../data/fallbackSnapshot';
import { getUiCopy } from '../../i18n/uiCopy';
import { submitContactForm } from '../../services/apiClient';

function LinkedInMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

function GitHubMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33c.85 0 1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
    </svg>
  );
}

const INITIAL_FORM = {
  name: '',
  email: '',
  company: '',
  inquiryType: 'hiring',
  subject: '',
  message: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContactFields(values, validationCopy) {
  const errors = {};

  if (!values.name || values.name.trim().length < 2) {
    errors.name = validationCopy.name;
  }
  if (!values.email || !EMAIL_REGEX.test(values.email.trim())) {
    errors.email = validationCopy.email;
  }
  if (!values.subject || values.subject.trim().length < 3) {
    errors.subject = validationCopy.subject;
  }
  if (!values.message || values.message.trim().length < 10) {
    errors.message = validationCopy.message;
  }

  return errors;
}

export function ContactSection({
  profile,
  onSubmit = submitContactForm,
  onSuccess,
  lang = 'en',
}) {
  const copy = getUiCopy(lang).contact;
  const resolvedProfile = profile || getLocalizedFallbackSnapshot(lang).profile;
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [feedback, setFeedback] = useState(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
    if (status === 'error' || status === 'success') {
      setStatus('idle');
      setFeedback(null);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard?.writeText(resolvedProfile.email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationErrors = validateContactFields(form, copy.validation);
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      setStatus('error');
      setFeedback({
        kind: 'validation',
        message: copy.validation.summary,
      });
      return;
    }

    setFieldErrors({});
    setStatus('submitting');
    setFeedback(null);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      company: form.company.trim(),
      inquiryType: form.inquiryType,
      message: form.message.trim(),
    };

    try {
      const response = await onSubmit(payload);
      const confirmationId = response?.data?.id || response?.id || null;

      setStatus('success');
      setFeedback({
        kind: 'success',
        message: confirmationId ? copy.successWithId(confirmationId) : copy.successNoId,
      });
      setForm(INITIAL_FORM);

      if (typeof onSuccess === 'function') {
        onSuccess(response?.data ?? response);
      }
    } catch (err) {
      setStatus('error');
      const isRateLimited = err?.status === 429 || err?.code === 'RATE_LIMITED';

      if (isRateLimited) {
        const retryMsg = err?.retryAfter ? copy.rateLimitRetry(err.retryAfter) : copy.rateLimitWait;
        setFeedback({
          kind: 'rate_limit',
          message: `${copy.rateLimitPrefix}: ${err?.message || 'Too many requests.'}${retryMsg}`,
        });
        return;
      }

      if (Array.isArray(err?.details)) {
        const mappedErrors = {};
        for (const issue of err.details) {
          if (issue?.field && issue?.message && !mappedErrors[issue.field]) {
            mappedErrors[issue.field] = issue.message;
          }
        }
        if (Object.keys(mappedErrors).length > 0) {
          setFieldErrors(mappedErrors);
        }
      } else if (err?.details && typeof err.details === 'object') {
        setFieldErrors(err.details);
      }

      const baseError = err?.message || copy.fallbackNetworkError;
      const isServerOrNetwork =
        err?.status === 0 || (typeof err?.status === 'number' && err.status >= 500);

      setFeedback({
        kind: 'error',
        message:
          isServerOrNetwork && !baseError.includes(resolvedProfile.email)
            ? `${baseError} (${resolvedProfile.email} / WhatsApp ${resolvedProfile.phone})`
            : baseError,
      });
    }
  };

  return (
    <section id="contact" className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="mb-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3.5 py-1 font-mono text-sm uppercase tracking-wider text-emerald-300">
          {copy.badge}
        </span>
        <h2 className="mt-3 font-display text-3xl font-bold text-slate-50 sm:text-4xl">
          {copy.headingLead} <span className="text-gradient-cyber">{copy.headingAccent}</span>
        </h2>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-200">
          {copy.subtitle}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Direct Contact Card */}
        <aside className="glass-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div className="space-y-6">
            <div>
              <p className="font-mono text-sm uppercase tracking-wider text-cyan-300">
                {copy.directChannels}
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold text-slate-50">
                {resolvedProfile.name}
              </h3>
              <p className="mt-1.5 inline-flex items-center gap-2 text-base leading-relaxed text-emerald-200">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-telemetry-pulse"
                />
                <span>{resolvedProfile.availability}</span>
              </p>
              {resolvedProfile.workMode && (
                <p className="mt-1 font-mono text-sm text-indigo-200">
                  {copy.workModePrefix}: {resolvedProfile.workMode}
                </p>
              )}
            </div>

            <div className="space-y-3.5">
              {/* Email */}
              <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#060913]/85 p-4">
                <a
                  href={`mailto:${resolvedProfile.email}`}
                  className="cyber-focus-ring flex min-w-0 items-center gap-3 rounded text-base text-slate-100 transition hover:text-cyan-300"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-400/10 text-cyan-300">
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <span className="block font-mono text-sm text-slate-300">
                      {copy.emailLabel}
                    </span>
                    <span className="block truncate font-medium text-slate-100">
                      {resolvedProfile.email}
                    </span>
                  </div>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label={copy.copyEmailLabel}
                  className="cyber-focus-ring shrink-0 rounded-lg border border-slate-700/80 p-2.5 text-slate-300 transition hover:border-cyan-400/40 hover:text-cyan-300"
                >
                  {copiedEmail ? (
                    <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Phone / WhatsApp */}
              <a
                href={resolvedProfile.whatsappUrl || `tel:${resolvedProfile.phone}`}
                target="_blank"
                rel="noreferrer"
                className="cyber-focus-ring flex items-center justify-between gap-3 rounded-xl border border-emerald-500/35 bg-[#060913]/85 p-4 text-base text-slate-100 transition hover:border-emerald-400/60 hover:text-emerald-300"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/10 text-emerald-300">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block font-mono text-sm text-slate-300">
                      {copy.whatsappLabel}
                    </span>
                    <span className="block font-medium text-slate-100">
                      {resolvedProfile.phone}
                    </span>
                  </div>
                </div>
                <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/12 px-3 py-1 font-mono text-sm font-semibold text-emerald-200">
                  {copy.whatsappCta}
                </span>
              </a>

              {/* LinkedIn */}
              <a
                href={resolvedProfile.linkedin}
                target="_blank"
                rel="noreferrer"
                className="cyber-focus-ring flex items-center gap-3 rounded-xl border border-slate-800 bg-[#060913]/85 p-4 text-base text-slate-100 transition hover:border-indigo-400/40 hover:text-indigo-300"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-indigo-400/30 bg-indigo-500/10 text-indigo-300">
                  <LinkedInMark className="h-5 w-5" />
                </span>
                <div>
                  <span className="block font-mono text-sm text-slate-300">
                    {copy.linkedinLabel}
                  </span>
                  <span className="block font-medium text-slate-100">
                    linkedin.com/in/habib-annafi
                  </span>
                </div>
              </a>

              {/* GitHub */}
              <a
                href={resolvedProfile.github}
                target="_blank"
                rel="noreferrer"
                className="cyber-focus-ring flex items-center gap-3 rounded-xl border border-slate-800 bg-[#060913]/85 p-4 text-base text-slate-100 transition hover:border-cyan-400/40 hover:text-cyan-300"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/70 text-slate-100">
                  <GitHubMark className="h-5 w-5" />
                </span>
                <div>
                  <span className="block font-mono text-sm text-slate-300">{copy.githubLabel}</span>
                  <span className="block font-medium text-slate-100">github.com/H4616</span>
                </div>
              </a>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-slate-800/90 bg-[#060913]/75 p-4 font-mono text-sm text-slate-200">
            {copy.locationPrefix}: <span className="text-slate-100">{resolvedProfile.location}</span>
          </div>
        </aside>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="glass-panel rounded-2xl p-6 sm:p-8 lg:col-span-7"
        >
          {feedback && (
            <div
              role="alert"
              className={`mb-6 flex items-start gap-3 rounded-xl border p-4 text-base leading-relaxed ${
                feedback.kind === 'success'
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100'
                  : feedback.kind === 'rate_limit'
                    ? 'border-amber-500/45 bg-amber-500/12 text-amber-100'
                    : 'border-rose-500/45 bg-rose-500/10 text-rose-100'
              }`}
            >
              {feedback.kind === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" aria-hidden="true" />
              ) : feedback.kind === 'rate_limit' ? (
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
              ) : (
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" aria-hidden="true" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-sm font-medium text-slate-200"
              >
                Full Name *
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.name)}
                placeholder={copy.fullNamePlaceholder}
                className="cyber-focus-ring mt-2 w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 px-4 py-3 text-base text-slate-100 placeholder-slate-400 transition focus:border-cyan-400"
              />
              {fieldErrors.name && (
                <p className="mt-1.5 text-sm text-rose-300">{fieldErrors.name}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-sm font-medium text-slate-200"
              >
                {copy.emailInputLabel}
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                aria-invalid={Boolean(fieldErrors.email)}
                placeholder={copy.emailPlaceholder}
                className="cyber-focus-ring mt-2 w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 px-4 py-3 text-base text-slate-100 placeholder-slate-400 transition focus:border-cyan-400"
              />
              {fieldErrors.email && (
                <p className="mt-1.5 text-sm text-rose-300">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-company"
                className="block text-sm font-medium text-slate-200"
              >
                {copy.companyLabel}
              </label>
              <input
                id="contact-company"
                name="company"
                type="text"
                value={form.company}
                onChange={handleChange}
                placeholder={copy.companyPlaceholder}
                className="cyber-focus-ring mt-2 w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 px-4 py-3 text-base text-slate-100 placeholder-slate-400 transition focus:border-cyan-400"
              />
            </div>

            <div>
              <label
                htmlFor="contact-inquiryType"
                className="block text-sm font-medium text-slate-200"
              >
                {copy.inquiryTypeLabel}
              </label>
              <select
                id="contact-inquiryType"
                name="inquiryType"
                value={form.inquiryType}
                onChange={handleChange}
                className="cyber-focus-ring mt-2 w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 px-4 py-3 text-base text-slate-100 transition focus:border-cyan-400"
              >
                <option value="hiring">{copy.inquiryOptions.hiring}</option>
                <option value="collaboration">{copy.inquiryOptions.collaboration}</option>
                <option value="freelance">{copy.inquiryOptions.freelance}</option>
                <option value="general">{copy.inquiryOptions.general}</option>
              </select>
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="contact-subject"
              className="block text-sm font-medium text-slate-200"
            >
              {copy.subjectLabel}
            </label>
            <input
              id="contact-subject"
              name="subject"
              type="text"
              value={form.subject}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.subject)}
              placeholder={copy.subjectPlaceholder}
              className="cyber-focus-ring mt-2 w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 px-4 py-3 text-base text-slate-100 placeholder-slate-400 transition focus:border-cyan-400"
            />
            {fieldErrors.subject && (
              <p className="mt-1.5 text-sm text-rose-300">{fieldErrors.subject}</p>
            )}
          </div>

          <div className="mt-5">
            <label
              htmlFor="contact-message"
              className="block text-sm font-medium text-slate-200"
            >
              {copy.messageLabel}
            </label>
            <textarea
              id="contact-message"
              name="message"
              rows={5}
              value={form.message}
              onChange={handleChange}
              aria-invalid={Boolean(fieldErrors.message)}
              placeholder={copy.messagePlaceholder}
              className="cyber-focus-ring mt-2 w-full rounded-xl border border-slate-700/80 bg-[#060913]/90 px-4 py-3 text-base leading-relaxed text-slate-100 placeholder-slate-400 transition focus:border-cyan-400"
            />
            {fieldErrors.message && (
              <p className="mt-1.5 text-sm text-rose-300">{fieldErrors.message}</p>
            )}
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={status === 'submitting'}
              className="cyber-focus-ring inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-indigo-500 px-6 py-3.5 text-base font-semibold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.28)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{status === 'submitting' ? copy.sendingButton : copy.sendButton}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

export default ContactSection;
