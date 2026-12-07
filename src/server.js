import http from 'node:http';
import { verifyLineSignature } from './line.js';
import { BookingEngine } from './booking.js';

const PORT = Number(process.env.PORT || 3000);
const CHANNEL_SECRET = process.env.LINE_CHANNEL_SECRET || '';
const engine = new BookingEngine();

export function createServer() {
  return http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ status: 'ok', bookings: engine.bookings.length }));
      return;
    }

    if (req.method === 'POST' && req.url === '/webhook') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', () => {
        const rawBody = Buffer.concat(chunks);
        const signature = req.headers['x-line-signature'];

        if (CHANNEL_SECRET && !verifyLineSignature(rawBody, signature, CHANNEL_SECRET)) {
          res.writeHead(401, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Invalid X-Line-Signature' }));
          return;
        }

        try {
          const payload = JSON.parse(rawBody.toString('utf8'));
          const replies = (payload.events || [])
            .filter((e) => e.type === 'message' && e.message?.type === 'text')
            .map((e) => ({
              replyToken: e.replyToken,
              message: engine.handleTextCommand(e.message.text),
            }));

          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true, replies }));
        } catch {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: 'Malformed JSON body' }));
        }
      });
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createServer().listen(PORT, () => {
    console.log(`LINE Booking Bot server listening on port ${PORT}`);
  });
}
