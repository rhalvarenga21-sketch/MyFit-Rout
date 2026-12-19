import { Resend } from 'resend';
import { timingSafeEqual } from 'crypto';

// Best-effort duplicate protection within one serverless instance. Durable
// idempotency requires a database table/unique event key before scale.
const processedEventIds = new Set<string>();

const secureEqual = (received: unknown, expected: string) => {
  if (typeof received !== 'string') return false;
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  return receivedBuffer.length === expectedBuffer.length &&
    timingSafeEqual(receivedBuffer, expectedBuffer);
};

const escapeHtml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

export default async function handler(req: any, res: any) {
  if (req.method === 'GET') {
    return res.status(200).json({ status: 'ok' });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Fail closed. Configure the same secret in the provider webhook headers:
  // x-lastlink-secret, x-webhook-secret, or Authorization: Bearer <secret>.
  const webhookSecret = process.env.LASTLINK_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(503).json({ error: 'Webhook unavailable' });
  }

  const authorization = req.headers?.authorization || req.headers?.Authorization || '';
  const receivedSecret =
    req.headers?.['x-lastlink-secret'] ||
    req.headers?.['x-webhook-secret'] ||
    (typeof authorization === 'string' && authorization.startsWith('Bearer ')
      ? authorization.slice('Bearer '.length)
      : '');
  if (!secureEqual(receivedSecret, webhookSecret)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL) {
    return res.status(503).json({ error: 'Webhook unavailable' });
  }

  try {
    const body = req.body || {};
    const eventType = String(
      body.Event || body.eventType || body.event_type || body.EventType || 'unknown',
    ).toLowerCase().replace(/_/g, ' ');
    const buyerEmail = body.Data?.Buyer?.Email || body.Data?.Member?.Email ||
      body.Buyer?.Email || body.buyer?.email;
    const buyerName = body.Data?.Buyer?.Name || body.Data?.Member?.Name ||
      body.Buyer?.Name || body.buyer?.name || 'Cliente';
    const eventId = String(
      body.Id || body.id || body.EventId || body.eventId ||
      body.Data?.Order?.Id || body.Data?.OrderId || body.orderId || '',
    );

    if (eventId && processedEventIds.has(eventId)) {
      return res.status(200).json({ success: true, duplicate: true });
    }

    const isOrderSuccess = [
      'order.success',
      'compra completa',
      'purchase order confirmed',
      'product access started',
    ].includes(eventType);
    if (!isOrderSuccess) {
      return res.status(200).json({ success: true, message: 'Event acknowledged' });
    }
    if (!buyerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
      return res.status(422).json({ success: false, error: 'Invalid buyer email' });
    }

    const safeName = escapeHtml(buyerName);
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <body style="font-family: Arial, sans-serif; background-color: #f5f5f5; margin: 0; padding: 20px;">
          <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 20px; text-align: center;">
              <h1 style="color: #ffffff; font-size: 32px; margin: 0;">Bem-vindo ao MyFitRout!</h1>
            </div>
            <div style="padding: 40px 30px;">
              <p style="font-size: 18px; color: #333; margin: 0 0 20px 0;">Olá <strong>${safeName}</strong>,</p>
              <p style="font-size: 16px; color: #666; line-height: 1.6; margin: 0 0 20px 0;">
                Obrigado por sua compra. Seu acesso ao MyFitRout está pronto.
              </p>
              <div style="text-align: center; padding: 20px 0;">
                <a href="https://myfitrout.com" style="background-color: #4CAF50; color: #ffffff; padding: 15px 40px; text-decoration: none; border-radius: 5px; font-size: 18px; font-weight: bold; display: inline-block;">
                  Acessar Meu Treino
                </a>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;

    const resend = new Resend(process.env.RESEND_API_KEY);
    const emailResult = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL,
      to: buyerEmail,
      subject: 'Bem-vindo ao MyFitRout - Seu Treino Está Pronto!',
      html: htmlContent,
    });
    if ((emailResult as any)?.error) {
      return res.status(502).json({ success: false, error: 'Email send failed' });
    }

    if (eventId) {
      processedEventIds.add(eventId);
      if (processedEventIds.size > 1000) {
        const oldest = processedEventIds.values().next().value;
        if (oldest) processedEventIds.delete(oldest);
      }
    }

    return res.status(200).json({ success: true, message: 'Email sent successfully' });
  } catch {
    console.error('Lastlink webhook operation failed');
    return res.status(500).json({ success: false, error: 'Internal error' });
  }
}
