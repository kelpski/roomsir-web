/**
 * Form delivery. If a public endpoint is configured (VITE_*_FORM_ENDPOINT) the
 * form is POSTed as JSON; otherwise the visitor's email client opens with the
 * message pre-filled, addressed to the configured Roomsir inbox. Either way,
 * nothing is pretended: the UI reports exactly what happened.
 */
export type Delivery = { kind: 'sent' } | { kind: 'mail'; href: string } | { kind: 'error'; message: string };

export async function deliver(opts: {
  endpoint: string;
  to: string;
  subject: string;
  fields: Record<string, string>;
}): Promise<Delivery> {
  const { endpoint, to, subject, fields } = opts;
  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ subject, ...fields, _source: 'roomsir.com' }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { kind: 'sent' };
    } catch {
      return {
        kind: 'error',
        message: `We couldn’t send your message just now. Please try again or email us at ${to}.`,
      };
    }
  }
  const body = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  const href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = href;
  return { kind: 'mail', href };
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type Errors<T extends string> = Partial<Record<T, string>>;
