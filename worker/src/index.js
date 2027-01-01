const ALLOWED_ORIGINS = new Set([
  'https://bendanenterprises.com',
  'https://www.bendanenterprises.com',
  'http://127.0.0.1:4175',
  'http://localhost:4175',
  'http://127.0.0.1:5175',
  'http://localhost:5175',
]);

const ALLOWED_RECIPIENTS = new Set([
  'info@bendanenterprises.com',
  'sales@bendanenterprises.com',
  'support@bendanenterprises.com',
]);

const TOPIC_TO_RECIPIENT = {
  'General Inquiry': 'info@bendanenterprises.com',
  'Media & Knowledge': 'info@bendanenterprises.com',
  'Sales & New Projects': 'sales@bendanenterprises.com',
  'Technology & Software': 'sales@bendanenterprises.com',
  'Consulting & Business Solutions': 'sales@bendanenterprises.com',
  'Client Support': 'support@bendanenterprises.com',
};

const VERIFIED_FALLBACK_RECIPIENT = 'sales@bendanenterprises.com';
const SENDER_ADDRESS = 'noreply@mail.bendanenterprises.com';
const SENDER_NAME = 'Ben-Dan Enterprises Website';
const MAX_BODY_BYTES = 16 * 1024;
const EMAIL_RE = /^[^\s@\r\n]+@[^\s@\r\n]+\.[^\s@\r\n]{2,}$/;

function corsHeaders(origin) {
  const headers = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function jsonResponse(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...corsHeaders(origin),
    },
  });
}

function sanitizeLine(value, maxLen) {
  return String(value ?? '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function readBoundedJson(request) {
  const contentLength = Number(request.headers.get('content-length') || '0');
  if (contentLength > MAX_BODY_BYTES) {
    return { error: 'Payload too large.', status: 413 };
  }

  const reader = request.body?.getReader();
  if (!reader) {
    return { error: 'Missing request body.', status: 400 };
  }

  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      return { error: 'Payload too large.', status: 413 };
    }
    chunks.push(value);
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    const text = new TextDecoder().decode(merged);
    const data = JSON.parse(text);
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { error: 'Invalid JSON payload.', status: 400 };
    }
    return { data };
  } catch {
    return { error: 'Malformed JSON body.', status: 400 };
  }
}

function buildEmailBodies({ recipient, deliveredTo, topic, name, email, submittedAt, requestId, message }) {
  const routingNote =
    deliveredTo !== recipient
      ? `${recipient} (delivered via verified inbox ${deliveredTo})`
      : recipient;

  const text = [
    'New website inquiry for Ben-Dan Enterprises LLC',
    '',
    `Department: ${routingNote}`,
    `Topic:      ${topic}`,
    `Name:       ${name}`,
    `Email:      ${email}`,
    `Submitted:  ${submittedAt}`,
    `Reference:  ${requestId}`,
    '',
    'Message:',
    '------------------------------------------------------------',
    message,
    '------------------------------------------------------------',
  ].join('\n');

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:24px;background:#f3f5f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#0a1220;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #d7e0ec;border-radius:6px;overflow:hidden;">
    <tr>
      <td style="padding:20px 24px;background:#05070c;color:#f2f6fb;">
        <div style="font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#4bb8f2;">Ben-Dan Enterprises LLC</div>
        <h1 style="margin:6px 0 0;font-size:20px;font-weight:600;">New Website Inquiry</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:24px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="6" style="border-collapse:collapse;font-size:14px;">
          <tr><td style="color:#586a84;width:110px;">Department</td><td style="font-weight:600;">${escapeHtml(routingNote)}</td></tr>
          <tr><td style="color:#586a84;">Topic</td><td>${escapeHtml(topic)}</td></tr>
          <tr><td style="color:#586a84;">Name</td><td>${escapeHtml(name)}</td></tr>
          <tr><td style="color:#586a84;">Reply Email</td><td><a href="mailto:${escapeHtml(email)}" style="color:#1754b8;">${escapeHtml(email)}</a></td></tr>
          <tr><td style="color:#586a84;">Submitted</td><td>${escapeHtml(submittedAt)}</td></tr>
        </table>
        <div style="margin-top:20px;padding:16px;background:#f3f5f8;border-left:3px solid #2672e6;border-radius:3px;white-space:pre-wrap;font-size:14px;line-height:1.6;">${escapeHtml(message)}</div>
        <p style="margin:18px 0 0;font-size:12px;color:#586a84;">Reply directly to this email to respond to ${escapeHtml(name)}. Ref: ${escapeHtml(requestId)}</p>
      </td>
    </tr>
  </table>
</body>
</html>`;

  return { text, html };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';

    if (request.method === 'OPTIONS') {
      if (origin && !ALLOWED_ORIGINS.has(origin)) {
        return new Response(null, { status: 403, headers: { Vary: 'Origin' } });
      }
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (request.method === 'GET' && (url.pathname === '/health' || url.pathname === '/')) {
      return jsonResponse(
        {
          ok: true,
          service: 'bendan-contact-api',
          recipients: [...ALLOWED_RECIPIENTS],
        },
        200,
        origin
      );
    }

    if (request.method !== 'POST' || (url.pathname !== '/' && url.pathname !== '/contact')) {
      return jsonResponse({ ok: false, error: 'Method or route not allowed.' }, 405, origin);
    }

    if (origin && !ALLOWED_ORIGINS.has(origin)) {
      return jsonResponse({ ok: false, error: 'Origin not allowed.' }, 403, origin);
    }

    const requestId = crypto.randomUUID();
    const parsed = await readBoundedJson(request);
    if (parsed.error) {
      return jsonResponse({ ok: false, error: parsed.error }, parsed.status, origin);
    }

    const body = parsed.data;
    const honeypot = String(body.honeypot ?? body._honey ?? '').trim();
    if (honeypot.length > 0) {
      console.log(JSON.stringify({ event: 'contact_honeypot_dropped', requestId }));
      return jsonResponse({ ok: true, success: true }, 200, origin);
    }

    const name = sanitizeLine(body.name, 120);
    const email = sanitizeLine(body.email, 254);
    const topic = sanitizeLine(body.topic || 'General Inquiry', 120) || 'General Inquiry';
    const message = String(body.message ?? '').trim().slice(0, 5000);

    if (name.length < 2) {
      return jsonResponse({ ok: false, error: 'Please enter your name.' }, 400, origin);
    }
    if (!EMAIL_RE.test(email)) {
      return jsonResponse({ ok: false, error: 'Please enter a valid email address.' }, 400, origin);
    }
    if (message.length < 10) {
      return jsonResponse(
        { ok: false, error: 'Please include a short message so we know how to help.' },
        400,
        origin
      );
    }

    const requestedTarget = sanitizeLine(body.targetEmail, 254).toLowerCase();
    const recipient = ALLOWED_RECIPIENTS.has(requestedTarget)
      ? requestedTarget
      : TOPIC_TO_RECIPIENT[topic] || 'info@bendanenterprises.com';

    const submittedAt = new Date().toISOString();
    const subject = `[Ben-Dan Enterprises] ${topic} from ${name}`;

    const attemptSend = async (toAddress) => {
      const { text, html } = buildEmailBodies({
        recipient,
        deliveredTo: toAddress,
        topic,
        name,
        email,
        submittedAt,
        requestId,
        message,
      });
      return env.EMAIL.send({
        from: { email: SENDER_ADDRESS, name: SENDER_NAME },
        to: toAddress,
        replyTo: { email, name },
        subject,
        text,
        html,
      });
    };

    try {
      let deliveredTo = recipient;
      let result;

      try {
        result = await attemptSend(recipient);
      } catch (primaryErr) {
        const primaryCode = typeof primaryErr?.code === 'string' ? primaryErr.code : '';
        const primaryMsg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
        const isUnverifiedRecipient =
          primaryCode === 'E_RECIPIENT_PLAN_RESTRICTED' || /not a verified address/i.test(primaryMsg);

        if (isUnverifiedRecipient && recipient !== VERIFIED_FALLBACK_RECIPIENT) {
          console.log(
            JSON.stringify({
              event: 'contact_email_fallback_to_verified',
              requestId,
              requestedRecipient: recipient,
              fallbackRecipient: VERIFIED_FALLBACK_RECIPIENT,
            })
          );
          deliveredTo = VERIFIED_FALLBACK_RECIPIENT;
          result = await attemptSend(VERIFIED_FALLBACK_RECIPIENT);
        } else {
          throw primaryErr;
        }
      }

      console.log(
        JSON.stringify({
          event: 'contact_email_sent',
          requestId,
          recipient,
          deliveredTo,
          topic,
          messageId: result?.messageId ?? null,
        })
      );

      return jsonResponse(
        {
          ok: true,
          success: true,
          recipient,
          deliveredTo,
          messageId: result?.messageId ?? null,
        },
        200,
        origin
      );
    } catch (err) {
      const code = typeof err?.code === 'string' ? err.code : 'EMAIL_SEND_FAILED';
      const detail = err instanceof Error ? err.message : String(err);
      console.error(
        JSON.stringify({
          event: 'contact_email_failed',
          requestId,
          recipient,
          topic,
          code,
          detail,
        })
      );

      return jsonResponse(
        {
          ok: false,
          success: false,
          code,
          error: 'Unable to deliver your message right now. Please email us directly.',
        },
        502,
        origin
      );
    }
  },
};
