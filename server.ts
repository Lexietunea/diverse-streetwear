import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import {
  calculateAuthoritativeQuote,
  DELIVERY_OPTIONS,
  PRODUCTS,
  type CartQuoteLine,
  type DesignFinish,
  type SizeCode,
} from './src/data/catalog.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const VALID_SIZES = new Set<SizeCode>(['XS', 'S', 'M', 'L', 'XL', 'XXL', 'S/M', 'L/XL', 'OS']);
const VALID_FINISHES = new Set<DesignFinish>(['logo', 'graphic', 'plain']);
const PAYSTACK_REF_PATTERN = /^[A-Za-z0-9_-]{6,80}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const newsletterSubscribers = new Set<string>();
const verifiedReferences = new Map<
  string,
  { reference: string; amountNgn: number; verifiedAt: string; mode: 'live' | 'preview' }
>();

function sanitizeCartLines(raw: unknown): CartQuoteLine[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 30) return null;

  const clean: CartQuoteLine[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') return null;
    const rec = entry as Record<string, unknown>;
    const productId = typeof rec.productId === 'string' ? rec.productId.trim() : '';
    const colorwayId = typeof rec.colorwayId === 'string' ? rec.colorwayId.trim() : '';
    const size = typeof rec.size === 'string' ? (rec.size.trim() as SizeCode) : ('' as SizeCode);
    const quantity = Number(rec.quantity);

    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return null;
    if (!VALID_SIZES.has(size) || !product.sizes.includes(size)) return null;
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) return null;

    const validColorway =
      product.colorways.find((c) => c.id === colorwayId)?.id ?? product.colorways[0].id;
    const rawFinish = typeof rec.finish === 'string' ? (rec.finish.trim() as DesignFinish) : undefined;
    const finish =
      rawFinish && VALID_FINISHES.has(rawFinish) && product.availableFinishes.includes(rawFinish)
        ? rawFinish
        : product.defaultFinish;
    clean.push({ productId: product.id, colorwayId: validColorway, finish, size, quantity });
  }
  return clean;
}

function sanitizeDeliveryId(raw: unknown): string {
  const id = typeof raw === 'string' ? raw.trim() : '';
  return DELIVERY_OPTIONS.some((d) => d.id === id) ? id : DELIVERY_OPTIONS[0].id;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  // Paystack webhook route MUST receive raw JSON bytes before express.json() for HMAC verification
  app.post(
    '/api/paystack/webhook',
    express.raw({ type: 'application/json', limit: '256kb' }),
    (req: Request, res: Response) => {
      const secret = process.env.PAYSTACK_SECRET_KEY?.trim();
      if (!secret) {
        res.status(503).json({ error: 'Paystack webhook secret is not configured.' });
        return;
      }

      const signature = req.header('x-paystack-signature')?.trim() ?? '';
      if (!signature || !Buffer.isBuffer(req.body)) {
        res.status(401).json({ error: 'Missing webhook signature.' });
        return;
      }

      const expected = crypto.createHmac('sha512', secret).update(req.body).digest('hex');
      const sigBuf = Buffer.from(signature, 'utf8');
      const expBuf = Buffer.from(expected, 'utf8');

      if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
        res.status(401).json({ error: 'Invalid webhook signature.' });
        return;
      }

      try {
        const event = JSON.parse(req.body.toString('utf8')) as {
          event?: string;
          data?: { reference?: string; amount?: number; currency?: string };
        };
        if (
          event.event === 'charge.success' &&
          typeof event.data?.reference === 'string' &&
          PAYSTACK_REF_PATTERN.test(event.data.reference) &&
          event.data.currency === 'NGN' &&
          typeof event.data.amount === 'number'
        ) {
          verifiedReferences.set(event.data.reference, {
            reference: event.data.reference,
            amountNgn: Math.round(event.data.amount / 100),
            verifiedAt: new Date().toISOString(),
            mode: 'live',
          });
        }
      } catch {
        res.status(400).json({ error: 'Malformed webhook payload.' });
        return;
      }

      res.status(200).json({ received: true });
    }
  );

  app.use(express.json({ limit: '128kb' }));

  // Public authoritative catalog & delivery schedule
  app.get('/api/catalog', (_req: Request, res: Response) => {
    res.json({
      products: PRODUCTS,
      deliveryOptions: DELIVERY_OPTIONS,
      paystackConfigured: Boolean(process.env.PAYSTACK_SECRET_KEY?.trim()),
    });
  });

  // Authoritative server-side order quote calculation (ignores any client-submitted prices)
  app.post('/api/orders/quote', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const lines = sanitizeCartLines(body?.items);
    if (!lines) {
      res.status(400).json({ error: 'Invalid cart items.' });
      return;
    }

    const deliveryId = sanitizeDeliveryId(body?.deliveryId);
    const promoCode =
      typeof body?.promoCode === 'string' ? body.promoCode.slice(0, 32) : undefined;
    const quote = calculateAuthoritativeQuote(lines, deliveryId, promoCode);

    res.json({ quote });
  });

  // Paystack transaction verification against Paystack REST API with server-side amount check
  app.post('/api/paystack/verify', async (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const reference = typeof body?.reference === 'string' ? body.reference.trim() : '';

    if (!PAYSTACK_REF_PATTERN.test(reference)) {
      res.status(400).json({ verified: false, error: 'Invalid payment reference format.' });
      return;
    }

    const lines = sanitizeCartLines(body?.items);
    if (!lines) {
      res.status(400).json({ verified: false, error: 'Invalid order items.' });
      return;
    }

    const deliveryId = sanitizeDeliveryId(body?.deliveryId);
    const promoCode =
      typeof body?.promoCode === 'string' ? body.promoCode.slice(0, 32) : undefined;
    const quote = calculateAuthoritativeQuote(lines, deliveryId, promoCode);
    const expectedKobo = quote.totalNgn * 100;

    const secret = process.env.PAYSTACK_SECRET_KEY?.trim();

    if (!secret) {
      // Explicit preview mode when PAYSTACK_SECRET_KEY has not been configured yet
      verifiedReferences.set(reference, {
        reference,
        amountNgn: quote.totalNgn,
        verifiedAt: new Date().toISOString(),
        mode: 'preview',
      });
      res.json({
        verified: true,
        mode: 'preview',
        reference,
        quote,
      });
      return;
    }

    try {
      const verifyUrl = `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`;
      const upstream = await fetch(verifyUrl, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${secret}`,
          Accept: 'application/json',
        },
      });

      const payload = (await upstream.json()) as {
        status?: boolean;
        message?: string;
        data?: { status?: string; amount?: number; currency?: string; reference?: string };
      };

      if (
        !upstream.ok ||
        !payload.status ||
        payload.data?.status !== 'success' ||
        payload.data?.currency !== 'NGN' ||
        payload.data?.amount !== expectedKobo
      ) {
        res.status(402).json({
          verified: false,
          error: 'Transaction amount or status did not match our catalog total.',
        });
        return;
      }

      verifiedReferences.set(reference, {
        reference,
        amountNgn: quote.totalNgn,
        verifiedAt: new Date().toISOString(),
        mode: 'live',
      });

      res.json({
        verified: true,
        mode: 'live',
        reference,
        quote,
      });
    } catch {
      res.status(502).json({
        verified: false,
        error: 'Unable to reach Paystack verification service. Please retry shortly.',
      });
    }
  });

  // Newsletter subscription endpoint
  app.post('/api/newsletter', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown> | undefined;
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email || email.length > 200 || !EMAIL_PATTERN.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    newsletterSubscribers.add(email);
    res.status(200).json({ subscribed: true });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`diverse storefront running on http://localhost:${PORT}`);
  });
}

void startServer();
