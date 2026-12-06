import { useId, useState, type FormEvent } from 'react';
import { pageHref, SITE } from '../config/site';
import { deliver, EMAIL_RE, type Delivery, type Errors } from '../lib/forms';
import { describedBy, Field } from './Field';
import { Icon } from './Icon';

type Variant = 'partner' | 'contact';
type Key = 'name' | 'email' | 'company' | 'type' | 'city' | 'message' | 'consent';

const TYPES = ['Hotel', 'Serviced apartments', 'Holiday rental / host', 'Hostel', 'Other accommodation'];

/**
 * Shared form for hotel partnership inquiries and general contact.
 * Client-side validation with inline, announced errors; a hidden honeypot
 * field filters basic bots.
 */
export function InquiryForm({ variant }: { variant: Variant }) {
  const uid = useId().replace(/:/g, '');
  const id = (k: string) => `${variant}-${k}-${uid}`;
  const partner = variant === 'partner';
  const [values, setValues] = useState<Record<Key, string>>({
    name: '',
    email: '',
    company: '',
    type: partner ? TYPES[0] : '',
    city: '',
    message: '',
    consent: '',
  });
  const [errors, setErrors] = useState<Errors<Key>>({});
  const [status, setStatus] = useState<Delivery | { kind: 'idle' } | { kind: 'sending' }>({ kind: 'idle' });

  const set = (k: Key) => (e: { target: { value: string; type?: string; checked?: boolean } }) =>
    setValues((v) => ({ ...v, [k]: e.target.type === 'checkbox' ? (e.target.checked ? 'yes' : '') : e.target.value }));

  const validate = () => {
    const e: Errors<Key> = {};
    if (!values.name.trim()) e.name = 'Please enter your name.';
    if (!EMAIL_RE.test(values.email.trim())) e.email = 'Please enter a valid email address.';
    if (partner && !values.company.trim()) e.company = 'Please enter your property or company name.';
    if (values.message.trim().length < 10) e.message = 'Please write a short message (at least 10 characters).';
    if (!values.consent) e.consent = 'Please confirm so we can reply to you.';
    return e;
  };

  const onSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const form = ev.currentTarget;
    if ((form.elements.namedItem('website') as HTMLInputElement)?.value) return; // honeypot
    const e = validate();
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(id(first))?.focus();
      return;
    }
    setStatus({ kind: 'sending' });
    const fields: Record<string, string> = partner
      ? {
          Name: values.name,
          Email: values.email,
          Property: values.company,
          'Property type': values.type,
          City: values.city,
          Message: values.message,
        }
      : { Name: values.name, Email: values.email, Message: values.message };
    const result = await deliver({
      endpoint: partner ? SITE.forms.partnerEndpoint : SITE.forms.contactEndpoint,
      to: partner ? SITE.contact.partnersEmail : SITE.contact.email,
      subject: partner ? `Hotel partnership inquiry - ${values.company}` : `Website enquiry from ${values.name}`,
      fields,
    });
    setStatus(result);
  };

  if (status.kind === 'sent') {
    return (
      <div className="form-done glass" role="status">
        <Icon name="check" size={28} />
        <h4>Thank you - your message has been sent.</h4>
        <p>We’ll get back to you at {values.email}.</p>
      </div>
    );
  }

  return (
    <form className="form" noValidate onSubmit={onSubmit} aria-label={partner ? 'Hotel partnership inquiry' : 'Contact Roomsir'}>
      <div className="form__grid">
        <Field id={id('name')} label="Your name" error={errors.name}>
          <input
            id={id('name')}
            name="name"
            autoComplete="name"
            value={values.name}
            onChange={set('name')}
            aria-invalid={!!errors.name}
            aria-describedby={describedBy(id('name'), errors.name)}
            required
          />
        </Field>
        <Field id={id('email')} label="Email" error={errors.email}>
          <input
            id={id('email')}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={values.email}
            onChange={set('email')}
            aria-invalid={!!errors.email}
            aria-describedby={describedBy(id('email'), errors.email)}
            required
          />
        </Field>
        {partner ? (
          <>
            <Field id={id('company')} label="Property or company" error={errors.company}>
              <input
                id={id('company')}
                name="company"
                autoComplete="organization"
                value={values.company}
                onChange={set('company')}
                aria-invalid={!!errors.company}
                aria-describedby={describedBy(id('company'), errors.company)}
                required
              />
            </Field>
            <Field id={id('type')} label="Type of accommodation">
              <select id={id('type')} name="type" value={values.type} onChange={set('type')}>
                {TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field id={id('city')} label="City" optional>
              <input id={id('city')} name="city" autoComplete="address-level2" value={values.city} onChange={set('city')} />
            </Field>
          </>
        ) : null}
      </div>
      <Field id={id('message')} label={partner ? 'Tell us about your property' : 'Message'} error={errors.message}>
        <textarea
          id={id('message')}
          name="message"
          rows={4}
          value={values.message}
          onChange={set('message')}
          aria-invalid={!!errors.message}
          aria-describedby={describedBy(id('message'), errors.message)}
          required
        />
      </Field>
      <div className="form__hp" aria-hidden="true">
        <label>
          Website <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className={`check ${errors.consent ? 'check--error' : ''}`}>
        <input
          id={id('consent')}
          type="checkbox"
          name="consent"
          checked={!!values.consent}
          onChange={set('consent')}
          aria-invalid={!!errors.consent}
          aria-describedby={describedBy(id('consent'), errors.consent)}
          required
        />
        <label htmlFor={id('consent')}>
          I agree that Roomsir may use these details to respond to my {partner ? 'inquiry' : 'message'}, as described in
          the <a href={pageHref('privacy')}>privacy policy</a>.
        </label>
      </div>
      {errors.consent ? (
        <p className="field__error" id={`${id('consent')}-error`} role="alert">
          {errors.consent}
        </p>
      ) : null}

      <div className="form__foot">
        <button className="btn btn--primary" type="submit" disabled={status.kind === 'sending'}>
          {status.kind === 'sending' ? 'Sending…' : partner ? 'Send partnership inquiry' : 'Send message'}
          <Icon name="arrow" size={16} />
        </button>
        <div aria-live="polite" className="form__status">
          {status.kind === 'mail' ? (
            <p>
              Your email app should open with the message ready to send. If it didn’t, email{' '}
              <a href={status.href}>{partner ? SITE.contact.partnersEmail : SITE.contact.email}</a>.
            </p>
          ) : null}
          {status.kind === 'error' ? <p className="field__error">{status.message}</p> : null}
        </div>
      </div>
    </form>
  );
}
